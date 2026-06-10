<?php
namespace App\Http\Controllers;

use App\Jobs\ExpandUseCaseJob;
use App\Models\Project;
use App\Models\UseCase;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UseCaseController extends Controller
{
    public function index(string $slug)
    {
        $project  = Project::where('slug', $slug)->firstOrFail();
        $useCases = UseCase::where('project_id', $project->id)
            ->withoutTrashed()
            ->with('detail')
            ->orderBy('sort_order')
            ->orderByDesc('roi_score')
            ->get();

        return Inertia::render('UseCases/Board', [
            'project'  => $project,
            'useCases' => $useCases,
        ]);
    }

    public function store(Request $request, string $slug)
    {
        $project   = Project::where('slug', $slug)->firstOrFail();
        $validated = $request->validate([
            'title'                 => 'required|string|max:255',
            'actor'                 => 'required|string|max:255',
            'trigger'               => 'required|string',
            'outcome'               => 'required|string',
            'status'                => 'in:idea,defined,in_progress,done,deferred,dropped',
            'priority'              => 'in:critical,high,medium,low',
            'time_savings_hrs_week' => 'numeric|min:0',
            'complexity_score'      => 'integer|min:1|max:5',
        ]);

        $useCase = UseCase::create(array_merge($validated, [
            'project_id' => $project->id,
            'created_by' => auth()->id(),
            'status'     => $validated['status'] ?? 'idea',
        ]));

        $project->recalculateMetrics();

        return back()->with('success', 'Use case created.');
    }

    public function update(Request $request, string $slug, int $id)
    {
        $project = Project::where('slug', $slug)->firstOrFail();
        $useCase = UseCase::where('id', $id)->where('project_id', $project->id)->firstOrFail();

        $validated = $request->validate([
            'title'                 => 'sometimes|string|max:255',
            'actor'                 => 'sometimes|string|max:255',
            'trigger'               => 'sometimes|string',
            'outcome'               => 'sometimes|string',
            'status'                => 'sometimes|in:idea,defined,in_progress,done,deferred,dropped',
            'priority'              => 'sometimes|in:critical,high,medium,low',
            'time_savings_hrs_week' => 'sometimes|numeric|min:0',
            'complexity_score'      => 'sometimes|integer|min:1|max:5',
            'sort_order'            => 'sometimes|integer',
            'tags'                  => 'sometimes|array',
        ]);

        $useCase->update($validated);
        $project->recalculateMetrics();

        return back()->with('success', 'Use case updated.');
    }

    public function destroy(string $slug, int $id)
    {
        $project = Project::where('slug', $slug)->firstOrFail();
        UseCase::where('id', $id)->where('project_id', $project->id)->firstOrFail()->delete();
        $project->recalculateMetrics();
        return back()->with('success', 'Use case deleted.');
    }

    public function expandAi(string $slug, int $id)
    {
        $project = Project::where('slug', $slug)->firstOrFail();
        $useCase = UseCase::where('id', $id)->where('project_id', $project->id)->firstOrFail();
        ExpandUseCaseJob::dispatch($useCase->id);
        return back()->with('success', 'AI expansion queued. Details will appear shortly.');
    }

    public function updateSortOrder(Request $request)
    {
        $validated = $request->validate([
            'updates'           => 'required|array',
            'updates.*.id'      => 'required|integer',
            'updates.*.sort_order' => 'required|integer',
            'updates.*.status'  => 'sometimes|string',
        ]);

        foreach ($validated['updates'] as $update) {
            UseCase::withoutGlobalScopes()->where('id', $update['id'])->update(
                array_filter(['sort_order' => $update['sort_order'], 'status' => $update['status'] ?? null])
            );
        }

        return response()->json(['ok' => true]);
    }
}
