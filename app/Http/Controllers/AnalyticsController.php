<?php
namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\TimeSavingsSnapshot;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AnalyticsController extends Controller
{
    public function show(string $slug)
    {
        $project   = Project::where('slug', $slug)->firstOrFail();
        $snapshots = TimeSavingsSnapshot::where('project_id', $project->id)
            ->orderBy('snapshot_date')
            ->get();

        $useCases  = $project->useCases()->withoutTrashed()->get();
        $done      = $useCases->where('status', 'done');
        $totalHrs  = (float) $useCases->sum('time_savings_hrs_week');
        $doneHrs   = (float) $done->sum('time_savings_hrs_week');

        return Inertia::render('Projects/Analytics', [
            'project'   => $project,
            'snapshots' => $snapshots,
            'stats'     => [
                'total_hrs_week'         => $totalHrs,
                'captured_hrs_week'      => $doneHrs,
                'completion_rate'        => $totalHrs > 0 ? round(($doneHrs / $totalHrs) * 100) : 0,
                'estimated_annual_value' => round($doneHrs * 52 * 40, 2),
                'total_use_cases'        => $useCases->count(),
                'done_use_cases'         => $done->count(),
                'complexity_dist'        => $useCases->groupBy('complexity_score')
                    ->map(fn($g) => $g->count())->toArray(),
            ],
        ]);
    }
}
