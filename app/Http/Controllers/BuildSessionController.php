<?php
namespace App\Http\Controllers;

use App\Models\BuildSession;
use App\Models\Project;
use App\Services\BuildSessionContextService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BuildSessionController extends Controller
{
    public function index(string $slug)
    {
        $project  = Project::where('slug', $slug)->firstOrFail();
        $sessions = BuildSession::where('project_id', $project->id)
            ->orderByDesc('scheduled_at')
            ->get();

        return Inertia::render('BuildSessions/Index', [
            'project'  => $project,
            'sessions' => $sessions,
        ]);
    }

    public function store(Request $request, string $slug, BuildSessionContextService $ctx)
    {
        $project   = Project::where('slug', $slug)->firstOrFail();
        $validated = $request->validate([
            'title'         => 'required|string|max:255',
            'scheduled_at'  => 'required|date',
            'use_case_ids'  => 'required|array',
            'use_case_ids.*'=> 'integer',
            'session_notes' => 'nullable|string',
        ]);

        $session = BuildSession::create(array_merge($validated, [
            'project_id' => $project->id,
            'created_by' => auth()->id(),
            'status'     => 'scheduled',
        ]));

        $snapshot = $ctx->generate($session);
        $session->update(['claude_context_snapshot' => $snapshot]);

        return back()->with('success', 'Build session scheduled.');
    }

    public function show(string $slug, int $id)
    {
        $project = Project::where('slug', $slug)->firstOrFail();
        $session = BuildSession::where('id', $id)->where('project_id', $project->id)->firstOrFail();

        return Inertia::render('BuildSessions/Show', [
            'project' => $project,
            'session' => $session,
        ]);
    }

    public function update(Request $request, string $slug, int $id)
    {
        $project   = Project::where('slug', $slug)->firstOrFail();
        $session   = BuildSession::where('id', $id)->where('project_id', $project->id)->firstOrFail();
        $validated = $request->validate([
            'title'         => 'sometimes|string|max:255',
            'scheduled_at'  => 'sometimes|date',
            'session_notes' => 'nullable|string',
            'status'        => 'sometimes|in:scheduled,in_progress,completed,cancelled',
        ]);

        $session->update($validated);
        return back()->with('success', 'Session updated.');
    }

    public function complete(string $slug, int $id)
    {
        $project = Project::where('slug', $slug)->firstOrFail();
        $session = BuildSession::where('id', $id)->where('project_id', $project->id)->firstOrFail();
        $session->update(['status' => 'completed', 'completed_at' => now()]);
        return back()->with('success', 'Session marked complete.');
    }
}
