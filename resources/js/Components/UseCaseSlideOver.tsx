import { useState, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { UseCase, Project } from '@/types';

interface Props {
    open: boolean;
    onClose: () => void;
    project: Project;
    useCase?: UseCase | null;
    defaultStatus?: string;
}

export default function UseCaseSlideOver({ open, onClose, project, useCase, defaultStatus = 'idea' }: Props) {
    const isEditing = !!useCase;

    const { data, setData, post, put, processing, errors, reset } = useForm({
        title: useCase?.title ?? '',
        actor: useCase?.actor ?? '',
        trigger: useCase?.trigger ?? '',
        outcome: useCase?.outcome ?? '',
        status: useCase?.status ?? defaultStatus,
        priority: useCase?.priority ?? 'medium',
        time_savings_hrs_week: useCase?.time_savings_hrs_week ?? 0,
        complexity_score: useCase?.complexity_score ?? 3,
    });

    useEffect(() => {
        if (useCase) {
            setData({
                title: useCase.title,
                actor: useCase.actor,
                trigger: useCase.trigger,
                outcome: useCase.outcome,
                status: useCase.status,
                priority: useCase.priority,
                time_savings_hrs_week: useCase.time_savings_hrs_week,
                complexity_score: useCase.complexity_score,
            });
        } else {
            reset();
            setData('status', defaultStatus as any);
        }
    }, [useCase, open]);

    const liveRoi = ((Number(data.time_savings_hrs_week) * 40) / Math.max(1, data.complexity_score)).toFixed(1);

    const complexityLabel = ['', 'Hours', '1 Day', 'Few Days', '1 Week', 'Sprint'];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            put(`/projects/${project.slug}/use-cases/${useCase!.id}`, { onSuccess: onClose });
        } else {
            post(`/projects/${project.slug}/use-cases`, { onSuccess: onClose });
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex">
            <div className="flex-1 bg-black/30" onClick={onClose} />
            <div className="w-full max-w-lg bg-white shadow-xl flex flex-col h-full overflow-y-auto">
                <div className="flex items-center justify-between p-5 border-b">
                    <h2 className="text-lg font-semibold text-gray-900">{isEditing ? 'Edit Use Case' : 'New Use Case'}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 p-5 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                        <input value={data.title} onChange={e => setData('title', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="As a user, I can..." required />
                        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Actor *</label>
                        <input value={data.actor} onChange={e => setData('actor', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="e.g. Admin User, Customer" required />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Trigger *</label>
                        <textarea value={data.trigger} onChange={e => setData('trigger', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            rows={2} placeholder="What event initiates this use case?" required />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Outcome *</label>
                        <textarea value={data.outcome} onChange={e => setData('outcome', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            rows={2} placeholder="What changes as a result?" required />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                            <select value={data.status} onChange={e => setData('status', e.target.value as any)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                {['idea','defined','in_progress','done','deferred','dropped'].map(s => (
                                    <option key={s} value={s}>{s.replace('_',' ')}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                            <select value={data.priority} onChange={e => setData('priority', e.target.value as any)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                {['critical','high','medium','low'].map(p => (
                                    <option key={p} value={p}>{p}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Time Savings (hrs/week)
                            <span className="ml-2 text-xs text-gray-400 font-normal">How many hours per week does this save?</span>
                        </label>
                        <input type="number" step="0.5" min="0" value={data.time_savings_hrs_week}
                            onChange={e => setData('time_savings_hrs_week', parseFloat(e.target.value) || 0)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Complexity: {complexityLabel[data.complexity_score]} ({data.complexity_score}/5)
                        </label>
                        <input type="range" min={1} max={5} step={1} value={data.complexity_score}
                            onChange={e => setData('complexity_score', parseInt(e.target.value))}
                            className="w-full accent-indigo-600" />
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                            <span>Hours</span><span>Day</span><span>Few Days</span><span>Week</span><span>Sprint</span>
                        </div>
                    </div>

                    <div className="bg-indigo-50 rounded-lg p-3 flex items-center justify-between">
                        <span className="text-sm text-indigo-700 font-medium">Live ROI Score</span>
                        <span className="text-xl font-bold text-indigo-700">{liveRoi}</span>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="submit" disabled={processing}
                            className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                            {processing ? 'Saving…' : isEditing ? 'Update Use Case' : 'Create Use Case'}
                        </button>
                        <button type="button" onClick={onClose}
                            className="px-4 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
