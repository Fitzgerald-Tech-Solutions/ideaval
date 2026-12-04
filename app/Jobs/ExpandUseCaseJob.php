<?php
namespace App\Jobs;

use App\Models\UseCase;
use App\Models\UseCaseDetail;
use App\Services\ClaudeEnrichmentService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class ExpandUseCaseJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 30;

    public function __construct(public readonly int $useCaseId) {}

    public function handle(ClaudeEnrichmentService $claude): void
    {
        $useCase = UseCase::withoutGlobalScopes()->with('project')->findOrFail($this->useCaseId);
        $project = $useCase->project;

        $result = $claude->expandUseCase(
            [
                'name'                => $project->name,
                'problem_statement'   => $project->problem_statement,
                'target_user_persona' => $project->target_user_persona,
            ],
            [
                'id'      => $useCase->id,
                'title'   => $useCase->title,
                'actor'   => $useCase->actor,
                'trigger' => $useCase->trigger,
                'outcome' => $useCase->outcome,
            ],
            $useCase->tenant,
        );

        UseCaseDetail::updateOrCreate(
            ['use_case_id' => $useCase->id],
            [
                'tenant_id'           => $useCase->tenant_id,
                'preconditions'       => $result['preconditions'] ?? null,
                'main_flow'           => $result['main_flow'] ?? null,
                'alternate_flows'     => $result['alternate_flows'] ?? null,
                'postconditions'      => $result['postconditions'] ?? null,
                'acceptance_criteria' => $result['acceptance_criteria'] ?? null,
                'tech_notes'          => $result['tech_notes'] ?? null,
            ]
        );

        $useCase->update(['status' => 'defined']);
    }
}
