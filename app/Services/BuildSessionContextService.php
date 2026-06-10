<?php
namespace App\Services;

use App\Models\BuildSession;
use App\Models\UseCase;

class BuildSessionContextService
{
    public function generate(BuildSession $session): string
    {
        $project  = $session->project;
        $ucIds    = $session->use_case_ids ?? [];
        $useCases = UseCase::withoutGlobalScopes()
            ->with('detail')
            ->whereIn('id', $ucIds)
            ->orderByRaw('FIELD(id, ' . implode(',', array_map('intval', $ucIds)) . ')')
            ->get();

        $lines   = [];
        $lines[] = '## Ideaval Build Session';
        $lines[] = 'Project: ' . $project->name;
        $lines[] = 'Goal: ' . ($session->session_notes ?? 'No specific goal set');
        $lines[] = 'Target User: ' . ($project->target_user_persona ?? 'Not defined');
        $lines[] = 'Problem: ' . $project->problem_statement;
        $lines[] = '';
        $lines[] = '### Use Cases to Build Today';

        foreach ($useCases as $i => $uc) {
            $n        = $i + 1;
            $lines[]  = "{$n}. {$uc->title} (Actor: {$uc->actor} | ROI: {$uc->roi_score})";
            $lines[]  = "   Trigger: {$uc->trigger}";
            $lines[]  = "   Outcome: {$uc->outcome}";
            if ($uc->detail) {
                if ($uc->detail->main_flow) {
                    $lines[] = "   Main Flow:\n" . $this->indent($uc->detail->main_flow, 3);
                }
                if ($uc->detail->acceptance_criteria) {
                    $criteria = implode("\n", array_map(fn($c) => "   - {$c}", $uc->detail->acceptance_criteria));
                    $lines[]  = "   Acceptance Criteria:\n{$criteria}";
                }
            }
            $lines[] = '';
        }

        return implode("\n", $lines);
    }

    private function indent(string $text, int $spaces): string
    {
        $pad = str_repeat(' ', $spaces);
        return implode("\n", array_map(fn($l) => $pad . $l, explode("\n", $text)));
    }
}
