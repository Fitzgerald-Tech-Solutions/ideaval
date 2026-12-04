<?php
namespace App\Services;

use Anthropic\Client;
use App\Models\AiAuditLog;
use App\Models\Tenant;

class ClaudeEnrichmentService
{
    private Client $client;
    private string $model;
    private int $maxTokens;

    public function __construct()
    {
        $this->client    = \Anthropic::client(config('services.anthropic.key'));
        $this->model     = config('services.anthropic.model', 'claude-sonnet-4-20250514');
        $this->maxTokens = (int) config('services.anthropic.max_tokens', 2000);
    }

    public function enrichIngestion(string $rawName, string $problemDump, ?string $rawNotes, Tenant $tenant, ?int $userId = null): array
    {
        $prompt = $this->buildIngestionPrompt($rawName, $problemDump, $rawNotes);
        $response = $this->client->messages()->create([
            'model'      => $this->model,
            'max_tokens' => $this->maxTokens,
            'messages'   => [['role' => 'user', 'content' => $prompt]],
        ]);

        $text = $response->content[0]->text ?? '';
        $json = $this->extractJson($text);

        AiAuditLog::create([
            'tenant_id'         => $tenant->id,
            'user_id'           => $userId,
            'entity_type'       => 'ingestion',
            'entity_id'         => 0,
            'prompt_tokens'     => $response->usage->inputTokens ?? 0,
            'completion_tokens' => $response->usage->outputTokens ?? 0,
            'model'             => $this->model,
            'action'            => 'enrich_ingestion',
            'created_at'        => now(),
        ]);

        return $json;
    }

    public function expandUseCase(array $projectContext, array $useCase, Tenant $tenant, ?int $userId = null): array
    {
        $prompt = $this->buildExpansionPrompt($projectContext, $useCase);
        $response = $this->client->messages()->create([
            'model'      => $this->model,
            'max_tokens' => $this->maxTokens,
            'messages'   => [['role' => 'user', 'content' => $prompt]],
        ]);

        $text = $response->content[0]->text ?? '';
        $json = $this->extractJson($text);

        AiAuditLog::create([
            'tenant_id'         => $tenant->id,
            'user_id'           => $userId,
            'entity_type'       => 'use_case',
            'entity_id'         => $useCase['id'] ?? 0,
            'prompt_tokens'     => $response->usage->inputTokens ?? 0,
            'completion_tokens' => $response->usage->outputTokens ?? 0,
            'model'             => $this->model,
            'action'            => 'expand_use_case',
            'created_at'        => now(),
        ]);

        return $json;
    }

    private function buildIngestionPrompt(string $rawName, string $problemDump, ?string $rawNotes): string
    {
        return <<<PROMPT
You are a product architect. A user has submitted a raw idea. Analyze it and return ONLY valid JSON with no preamble.

Raw Idea Name: {$rawName}
Problem Dump: {$problemDump}
Extra Notes: {$rawNotes}

Return this exact JSON structure:
{
  "project": {
    "name": "string (clean product name)",
    "tagline": "string (one-line value proposition, max 80 chars)",
    "domain": "string (industry/domain, e.g. MSP, Healthcare, E-commerce)",
    "target_user_persona": "string (2-3 sentence persona description)",
    "problem_statement": "string (concise articulation of the problem being solved)",
    "ai_summary": "string (3-4 sentence product summary)"
  },
  "use_cases": [
    {
      "title": "string",
      "actor": "string",
      "trigger": "string",
      "outcome": "string",
      "time_savings_hrs_week": number,
      "complexity_score": number (1-5),
      "priority": "critical|high|medium|low"
    }
  ]
}

Generate 5-10 use cases. Estimate time savings honestly. Complexity: 1=hours, 2=1 day, 3=few days, 4=1 week, 5=sprint.
PROMPT;
    }

    private function buildExpansionPrompt(array $ctx, array $uc): string
    {
        return <<<PROMPT
You are a product architect using Use Case Driven Development.

Project Context:
- Name: {$ctx['name']}
- Problem: {$ctx['problem_statement']}
- Persona: {$ctx['target_user_persona']}

Use Case to Expand:
- Title: {$uc['title']}
- Actor: {$uc['actor']}
- Trigger: {$uc['trigger']}
- Outcome: {$uc['outcome']}

Return ONLY valid JSON:
{
  "preconditions": "string",
  "main_flow": "string (numbered steps)",
  "alternate_flows": "string (edge cases and alternates)",
  "postconditions": "string",
  "acceptance_criteria": ["string", "string"],
  "tech_notes": "string (implementation hints)"
}
PROMPT;
    }

    private function extractJson(string $text): array
    {
        // Strip markdown code fences if present
        $text = preg_replace('/^```(?:json)?\s*/m', '', $text);
        $text = preg_replace('/```\s*$/m', '', $text);
        $text = trim($text);
        $decoded = json_decode($text, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new \RuntimeException('Claude returned invalid JSON: ' . $text);
        }
        return $decoded;
    }
}
