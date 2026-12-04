<?php
namespace App\Jobs;

use App\Models\Project;
use App\Models\TimeSavingsSnapshot;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class SnapshotTimeSavingsJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function handle(): void
    {
        Project::withoutGlobalScopes()->whereIn('status', ['active', 'draft'])->each(function (Project $project) {
            $cases     = $project->useCases()->withoutGlobalScopes()->withoutTrashed()->get();
            $done      = $cases->where('status', 'done');

            TimeSavingsSnapshot::create([
                'project_id'                     => $project->id,
                'tenant_id'                      => $project->tenant_id,
                'snapshot_date'                  => today(),
                'total_use_cases'                => $cases->count(),
                'completed_use_cases'            => $done->count(),
                'total_time_savings_hrs_week'    => $cases->sum('time_savings_hrs_week'),
                'completed_time_savings_hrs_week'=> $done->sum('time_savings_hrs_week'),
                'total_roi_score'                => $cases->sum('roi_score'),
                'created_at'                     => now(),
            ]);
        });
    }
}
