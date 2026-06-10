<?php
namespace App\Services;

use App\Models\Project;

class TimeSavingsCalculatorService
{
    public function summary(Project $project): array
    {
        $cases       = $project->useCases()->withoutTrashed()->get();
        $done        = $cases->where('status', 'done');
        $totalHrsWk  = (float) $cases->sum('time_savings_hrs_week');
        $doneHrsWk   = (float) $done->sum('time_savings_hrs_week');
        $pct         = $totalHrsWk > 0 ? round(($doneHrsWk / $totalHrsWk) * 100) : 0;

        return [
            'total_use_cases'           => $cases->count(),
            'completed_use_cases'       => $done->count(),
            'total_hrs_week'            => $totalHrsWk,
            'captured_hrs_week'         => $doneHrsWk,
            'completion_pct'            => $pct,
            'estimated_annual_value'    => round($doneHrsWk * 52 * 40, 2),
        ];
    }
}
