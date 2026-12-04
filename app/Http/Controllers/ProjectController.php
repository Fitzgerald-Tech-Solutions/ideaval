<?php
namespace App\Http\Controllers;

use App\Models\Project;
use App\Services\TimeSavingsCalculatorService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Project::with(['useCases' => fn($q) => $q->withoutTrashed()])
            ->withCount('useCases');

        if ($request->status && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $sortMap = [
            'roi_score'    => 'roi_score',
            'time_savings' => 'total_time_savings_hrs',
            'created'      => 'created_at',
            'name'         => 'name',
        ];
        $sort = $sortMap[$request->sort ?? 'roi_score'] ?? 'roi_score';
        $query->orderByDesc($sort);

        $projects = $query->paginate(12)->withQueryString();

        return Inertia::render('Projects/Index', [
            'projects' => $projects,
            'filters'  => $request->only(['status', 'sort']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'              => 'required|string|max:255',
            'problem_statement' => 'required|string',
            'tagline'           => 'nullable|string|max:255',
            'domain'            => 'nullable|string|max:255',
            'target_user_persona' => 'nullable|string',
        ]);

        $project = Project::create(array_merge($validated, [
            'created_by' => auth()->id(),
            'status'     => 'draft',
        ]));

        return redirect()->route('projects.show', $project->slug)->with('success', 'Project created.');
    }

    public function show(string $slug): Response
    {
        $project = Project::where('slug', $slug)->with(['useCases' => fn($q) => $q->withoutTrashed()->with('detail')])->firstOrFail();

        return Inertia::render('Projects/Show', [
            'project'  => $project,
        ]);
    }

    public function update(Request $request, string $slug)
    {
        $project   = Project::where('slug', $slug)->firstOrFail();
        $validated = $request->validate([
            'name'                => 'sometimes|string|max:255',
            'tagline'             => 'nullable|string|max:255',
            'status'              => 'sometimes|in:draft,active,paused,shipped,archived',
            'domain'              => 'nullable|string|max:255',
            'target_user_persona' => 'nullable|string',
            'problem_statement'   => 'sometimes|string',
        ]);

        $project->update($validated);

        return back()->with('success', 'Project updated.');
    }

    public function destroy(string $slug)
    {
        Project::where('slug', $slug)->firstOrFail()->delete();
        return redirect()->route('projects.index')->with('success', 'Project archived.');
    }

    public function timeSavingsSummary(string $slug, TimeSavingsCalculatorService $calc)
    {
        $project = Project::where('slug', $slug)->firstOrFail();
        return response()->json($calc->summary($project));
    }
}
