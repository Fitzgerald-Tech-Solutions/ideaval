import { useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function IngestionForm() {
    const { flash } = usePage().props as any;
    const [showNotes, setShowNotes] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        idea_name: '',
        problem_dump: '',
        extra_notes: '',
        hp_field: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/ingest');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center p-6">
            <div className="w-full max-w-xl">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-gray-900">Capture Your Idea</h1>
                    <p className="text-gray-500 mt-2">Drop in the raw idea. AI will structure it into use cases.</p>
                </div>

                {flash?.success && (
                    <div className="mb-6 bg-green-50 border border-green-200 text-green-800 rounded-xl p-4 text-sm">
                        {flash.success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-7 space-y-5">
                    <input name="hp_field" value={data.hp_field} onChange={e => setData('hp_field', e.target.value)} className="hidden" tabIndex={-1} />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">What's the idea called?</label>
                        <input
                            value={data.idea_name}
                            onChange={e => setData('idea_name', e.target.value)}
                            maxLength={100}
                            placeholder="e.g. Ticket auto-responder for MSPs"
                            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            required
                        />
                        {errors.idea_name && <p className="text-red-500 text-xs mt-1">{errors.idea_name}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">What's the problem?</label>
                        <textarea
                            value={data.problem_dump}
                            onChange={e => setData('problem_dump', e.target.value)}
                            rows={5}
                            placeholder="Who has this problem? What's painful about it? Any ideas how to solve it? Dump everything here."
                            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            required
                        />
                        {errors.problem_dump && <p className="text-red-500 text-xs mt-1">{errors.problem_dump}</p>}
                    </div>

                    {!showNotes ? (
                        <button type="button" onClick={() => setShowNotes(true)} className="text-sm text-indigo-600 hover:text-indigo-800">
                            + Add notes
                        </button>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Extra notes</label>
                            <textarea
                                value={data.extra_notes}
                                onChange={e => setData('extra_notes', e.target.value)}
                                rows={3}
                                placeholder="Competitors, prior art, constraints, inspiration..."
                                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            />
                        </div>
                    )}

                    <button type="submit" disabled={processing}
                        className="w-full bg-indigo-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                        {processing ? 'Capturing…' : 'Capture Idea →'}
                    </button>
                </form>
            </div>
        </div>
    );
}
