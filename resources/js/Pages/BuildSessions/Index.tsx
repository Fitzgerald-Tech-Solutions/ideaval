import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Project, BuildSession } from '@/types';
import BuildSessionCard from '@/Components/BuildSessionCard';
import ContextSnapshot from '@/Components/ContextSnapshot';

interface Props { project: Project; sessions: BuildSession[] }

export default function BuildSessionsIndex({ project, sessions }: Props) {
    const [showForm, setShowForm] = useState(false);
    const [activeSession, setActiveSession] = useState<BuildSession | null>(null);

    const upcoming = sessions.filter(s => s.status === 'scheduled');
    const past = sessions.filter(s => s.status !== 'scheduled');
    const useCases = project.use_cases?.filter(u => ['idea','defined'].includes(u.status)) ?? [];

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        scheduled_at: '',
        use_case_ids: [] as number[],
        session_notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/projects/${project.slug}/sessions`, { onSuccess: () => { reset(); setShowForm(false); } });
    };

    const tabs = [
        { label: 'Overview', href: `/projects/${project.slug}` },
        { label: 'Use Cases', href: `/projects/${project.slug}/use-cases` },
        { label: 'Build Sessions', href: `/projects/${project.slug}/sessions`, active: true },
        { label: 'Analytics', href: `/projects/${project.slug}/analytics` },
    ];

    return (
        <AuthenticatedLayout header={
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link href={`/projects/${project.slug}`} className="text-gray-400 hover:text-gray-600 text-sm">← {project.name}</Link>
                    <h2 className="text-xl font-semibold text-gray-900">Build Sessions</h2>
                </div>
                <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
                    + Schedule Session
                </button>
            </div>
        }>
            <Head title={`${project.name} — Build Sessions`} />

            <div className="border-b border-gray-200 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex gap-6">
                        {tabs.map(t => (
                            <Link key={t.label} href={t.href}
                                className={`py-4 text-sm font-medium border-b-2 transition-colors ${(t as any).active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                                {t.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {showForm && (
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                        <h3 className="font-semibold text-gray-900 mb-4">Schedule Build Session</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Session Title</label>
                                    <input value={data.title} onChange={e => setData('title', e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required placeholder="e.g. Sprint 1 - Core CRUD" />
                                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled Date/Time</label>
                                    <input type="datetime-local" value={data.scheduled_at} onChange={e => setData('scheduled_at', e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Use Cases to Tackle</label>
                                <div className="space-y-1 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-2">
                                    {useCases.length === 0 && <p className="text-sm text-gray-400 p-2">No defined use cases yet.</p>}
                                    {useCases.map(uc => (
                                        <label key={uc.id} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-gray-50 cursor-pointer">
                                            <input type="checkbox" checked={data.use_case_ids.includes(uc.id)}
                                                onChange={e => {
                                                    const ids = e.target.checked ? [...data.use_case_ids, uc.id] : data.use_case_ids.filter(i => i !== uc.id);
                                                    setData('use_case_ids', ids);
                                                }}
                                                className="rounded border-gray-300 text-indigo-600" />
                                            <span className="text-sm text-gray-700 flex-1">{uc.title}</span>
                                            <span className="text-xs text-indigo-600 font-medium">ROI {Number(uc.roi_score).toFixed(1)}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Session Notes / Goal</label>
                                <textarea value={data.session_notes} onChange={e => setData('session_notes', e.target.value)}
                                    rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none"
                                    placeholder="What do you want to accomplish?" />
                            </div>

                            <div className="flex gap-3">
                                <button type="submit" disabled={processing}
                                    className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
                                    {processing ? 'Scheduling…' : 'Schedule Session'}
                                </button>
                                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {upcoming.length > 0 && (
                    <section>
                        <h3 className="font-semibold text-gray-900 mb-3">Upcoming</h3>
                        <div className="grid gap-4">
                            {upcoming.map(s => <BuildSessionCard key={s.id} session={s} projectSlug={project.slug} onViewContext={setActiveSession} />)}
                        </div>
                    </section>
                )}

                {past.length > 0 && (
                    <section>
                        <h3 className="font-semibold text-gray-900 mb-3">Past Sessions</h3>
                        <div className="grid gap-4">
                            {past.map(s => <BuildSessionCard key={s.id} session={s} projectSlug={project.slug} onViewContext={setActiveSession} />)}
                        </div>
                    </section>
                )}

                {sessions.length === 0 && !showForm && (
                    <div className="text-center py-12 text-gray-400">
                        <p className="mb-3">No sessions scheduled yet.</p>
                        <button onClick={() => setShowForm(true)} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
                            Schedule your first session →
                        </button>
                    </div>
                )}
            </div>

            {activeSession && <ContextSnapshot session={activeSession} onClose={() => setActiveSession(null)} />}
        </AuthenticatedLayout>
    );
}
