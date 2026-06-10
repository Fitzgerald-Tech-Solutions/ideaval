import { useState, useCallback } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Project, UseCase } from '@/types';
import KanbanColumn from '@/Components/KanbanColumn';
import UseCaseSlideOver from '@/Components/UseCaseSlideOver';
import TimeSavingsBar from '@/Components/TimeSavingsBar';
import StatusBadge from '@/Components/StatusBadge';

interface Props { project: Project; useCases: UseCase[] }

const COLUMNS = [
    { key: 'idea', label: 'Idea' },
    { key: 'defined', label: 'Defined' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'done', label: 'Done' },
    { key: 'deferred', label: 'Deferred' },
];

export default function UseCaseBoard({ project, useCases }: Props) {
    const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
    const [slideOverOpen, setSlideOverOpen] = useState(false);
    const [editingUc, setEditingUc] = useState<UseCase | null>(null);
    const [defaultStatus, setDefaultStatus] = useState('idea');

    const openNew = (status = 'idea') => { setEditingUc(null); setDefaultStatus(status); setSlideOverOpen(true); };
    const openEdit = (uc: UseCase) => { setEditingUc(uc); setSlideOverOpen(true); };

    const handleDrop = useCallback((ucId: number, status: string) => {
        router.put(`/projects/${project.slug}/use-cases/${ucId}`, { status }, { preserveScroll: true });
    }, [project.slug]);

    const handleExpandAi = (uc: UseCase) => {
        router.post(`/projects/${project.slug}/use-cases/${uc.id}/expand-ai`, {}, { preserveScroll: true });
    };

    const done = useCases.filter(u => u.status === 'done');
    const totalHrs = useCases.reduce((s, u) => s + Number(u.time_savings_hrs_week), 0);
    const doneHrs = done.reduce((s, u) => s + Number(u.time_savings_hrs_week), 0);
    const pct = totalHrs > 0 ? Math.round((doneHrs / totalHrs) * 100) : 0;

    const tabs = [
        { label: 'Overview', href: `/projects/${project.slug}` },
        { label: 'Use Cases', href: `/projects/${project.slug}/use-cases`, active: true },
        { label: 'Build Sessions', href: `/projects/${project.slug}/sessions` },
        { label: 'Analytics', href: `/projects/${project.slug}/analytics` },
    ];

    return (
        <AuthenticatedLayout header={
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link href={`/projects/${project.slug}`} className="text-gray-400 hover:text-gray-600 text-sm">← {project.name}</Link>
                    <h2 className="text-xl font-semibold text-gray-900">Use Cases</h2>
                </div>
                <button onClick={() => openNew()} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
                    + Add Use Case
                </button>
            </div>
        }>
            <Head title={`${project.name} — Use Cases`} />

            <div className="border-b border-gray-200 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex gap-6">
                        {tabs.map(t => (
                            <Link key={t.label} href={t.href}
                                className={`py-4 text-sm font-medium border-b-2 transition-colors ${(t as any).active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                                {t.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
                <TimeSavingsBar
                    totalUseCases={useCases.length}
                    completedUseCases={done.length}
                    totalHrsWeek={totalHrs}
                    capturedHrsWeek={doneHrs}
                    completionPct={pct}
                />

                <div className="flex items-center gap-2">
                    <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                        <button onClick={() => setViewMode('kanban')}
                            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${viewMode === 'kanban' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
                            Kanban
                        </button>
                        <button onClick={() => setViewMode('table')}
                            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${viewMode === 'table' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
                            Table
                        </button>
                    </div>
                </div>

                {viewMode === 'kanban' ? (
                    <div className="flex gap-4 overflow-x-auto pb-4">
                        {COLUMNS.map(col => (
                            <KanbanColumn
                                key={col.key}
                                title={col.label}
                                status={col.key}
                                useCases={useCases.filter(u => u.status === col.key)}
                                onEdit={openEdit}
                                onDrop={handleDrop}
                                onAddNew={col.key === 'idea' ? () => openNew(col.key) : undefined}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    {['Title','Actor','Priority','Savings/wk','Complexity','ROI','Status',''].map(h => (
                                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {useCases.map(uc => (
                                    <tr key={uc.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3 font-medium text-gray-900 max-w-xs">
                                            <button onClick={() => openEdit(uc)} className="text-left hover:text-indigo-600 truncate w-full">{uc.title}</button>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">{uc.actor}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${uc.priority === 'critical' ? 'bg-red-100 text-red-700' : uc.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                                                {uc.priority}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-green-700 font-medium">{Number(uc.time_savings_hrs_week).toFixed(1)}h</td>
                                        <td className="px-4 py-3 text-gray-600">{uc.complexity_score}/5</td>
                                        <td className="px-4 py-3 font-semibold text-indigo-700">{Number(uc.roi_score).toFixed(1)}</td>
                                        <td className="px-4 py-3"><StatusBadge status={uc.status} size="sm" /></td>
                                        <td className="px-4 py-3">
                                            {uc.ai_generated && !uc.accepted_at && (
                                                <button onClick={() => handleExpandAi(uc)} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">
                                                    Expand AI
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {useCases.length === 0 && (
                            <div className="text-center py-10 text-gray-400">No use cases yet. Add one above.</div>
                        )}
                    </div>
                )}
            </div>

            <UseCaseSlideOver
                open={slideOverOpen}
                onClose={() => setSlideOverOpen(false)}
                project={project}
                useCase={editingUc}
                defaultStatus={defaultStatus}
            />
        </AuthenticatedLayout>
    );
}
