<?php
namespace App\Http\Controllers;

use App\Models\BuildSession;
use App\Models\IngestionQueue;
use App\Models\Project;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $topProjects = Project::with('useCases')
            ->whereIn('status', ['active', 'draft'])
            ->orderByDesc('roi_score')
            ->limit(3)
            ->get();

        $nextSession = BuildSession::where('status', 'scheduled')
            ->where('scheduled_at', '>=', now())
            ->with('project')
            ->orderBy('scheduled_at')
            ->first();

        $recentIngestions = IngestionQueue::orderByDesc('created_at')
            ->limit(5)
            ->get();

        $totalHrsWeek = Project::whereIn('status', ['active', 'draft'])
            ->sum('total_time_savings_hrs');

        return Inertia::render('Dashboard', [
            'topProjects'      => $topProjects,
            'nextSession'      => $nextSession,
            'recentIngestions' => $recentIngestions,
            'totalHrsWeek'     => $totalHrsWeek,
        ]);
    }
}
