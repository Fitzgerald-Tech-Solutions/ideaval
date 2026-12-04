<?php
namespace App\Http\Controllers;

use App\Jobs\EnrichIngestionJob;
use App\Models\IngestionQueue;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IngestionController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Ingestion/Form');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'idea_name'    => 'required|string|max:100',
            'problem_dump' => 'required|string|min:20',
            'extra_notes'  => 'nullable|string',
            'hp_field'     => 'size:0', // honeypot
        ]);

        $ingestion = IngestionQueue::create([
            'tenant_id'        => auth()->user()->tenant_id,
            'submitted_by'     => auth()->id(),
            'raw_name'         => $validated['idea_name'],
            'raw_problem_dump' => $validated['problem_dump'],
            'raw_notes'        => $validated['extra_notes'] ?? null,
            'status'           => 'pending',
        ]);

        EnrichIngestionJob::dispatch($ingestion->id);

        return back()->with('success', 'Got it. Your idea is being analyzed — you\'ll see it in your project list shortly.');
    }
}
