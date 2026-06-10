<?php
namespace App\Jobs;

use App\Models\IngestionQueue;
use App\Models\Project;
use App\Models\UseCase;
use App\Services\ClaudeEnrichmentService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Str;

class EnrichIngestionJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 30;

    public function __construct(public readonly int $ingestionId) {}

    public function handle(ClaudeEnrichmentService $claude): void
    {
        $ingestion = IngestionQueue::withoutGlobalScopes()->findOrFail($this->ingestionId);
        $ingestion->update(['status' => 'processing']);

        try {
            $result = $claude->enrichIngestion(
                $ingestion->raw_name,
                $ingestion->raw_problem_dump,
                $ingestion->raw_notes,
                $ingestion->tenant,
                $ingestion->submitted_by,
            );

            $projectData = $result['project'];
            $slug = Str::slug($projectData['name']) . '-' . Str::random(4);

            $project = Project::withoutGlobalScopes()->create([
                'tenant_id'           => $ingestion->tenant_id,
                'created_by'          => $ingestion->submitted_by,
                'name'                => $projectData['name'],
                'slug'                => $slug,
                'tagline'             => $projectData['tagline'] ?? null,
                'status'              => 'draft',
                'domain'              => $projectData['domain'] ?? null,
                'target_user_persona' => $projectData['target_user_persona'] ?? null,
                'problem_statement'   => $projectData['problem_statement'] ?? $ingestion->raw_problem_dump,
                'ai_summary'          => $projectData['ai_summary'] ?? null,
                'ai_enriched_at'      => now(),
            ]);

            $sortOrder = 0;
            foreach ($result['use_cases'] ?? [] as $ucData) {
                $complexity = max(1, min(5, (int) ($ucData['complexity_score'] ?? 3)));
                $savings    = (float) ($ucData['time_savings_hrs_week'] ?? 0);
                UseCase::withoutGlobalScopes()->create([
                    'project_id'            => $project->id,
                    'tenant_id'             => $ingestion->tenant_id,
                    'created_by'            => $ingestion->submitted_by,
                    'title'                 => $ucData['title'],
                    'actor'                 => $ucData['actor'] ?? 'User',
                    'trigger'               => $ucData['trigger'] ?? '',
                    'outcome'               => $ucData['outcome'] ?? '',
                    'status'                => 'idea',
                    'priority'              => $ucData['priority'] ?? 'medium',
                    'time_savings_hrs_week' => $savings,
                    'complexity_score'      => $complexity,
                    'roi_score'             => ($savings * 40) / $complexity,
                    'ai_generated'          => true,
                    'sort_order'            => $sortOrder++,
                ]);
            }

            $ingestion->update([
                'status'               => 'converted',
                'enrichment_result'    => $result,
                'converted_project_id' => $project->id,
            ]);

            $project->recalculateMetrics();

        } catch (\Throwable $e) {
            $ingestion->update(['status' => 'failed', 'error_message' => $e->getMessage()]);
            throw $e;
        }
    }
}
