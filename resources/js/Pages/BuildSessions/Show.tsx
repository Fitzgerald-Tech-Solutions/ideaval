import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Project, BuildSession } from '@/types';
import ContextSnapshot from '@/Components/ContextSnapshot';
import StatusBadge from '@/Components/StatusBadge';

interface Props { project: Project; session: BuildSession }

export default function BuildSessionShow({ project, session }: Props) {
    const [showContext, setShowContext] = useState(false);
    const { post, processing } = useForm({});

    const handleComplete = () => {
        post(`/projects/${project.slug}/sessions/${session.id}/complete`);
    };

    return (
        <AuthenticatedLayout header={
            <div className="flex items-center gap-3">
                <Link href={`/projects/${project.slug}/sessions`} className="text-gray-400 hover:text-gray-600 text-sm">← Sessions</Link>
                <h2 className="text-xl font-semibold text-gray-900">{session.title}</h2>
                <StatusBadge status={session.status} size="sm" />
            </div>
        }>
            <Head title={session.title} />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-gray-500">Scheduled</span>
                            <p className="font-medium mt-0.5">{new Date(session.scheduled_at).toLocaleString()}</p>
                        </div>
                        {session.completed_at && (
                            <div>
                                <span className="text-gray-500">Completed</span>
                                <p className="font-medium mt-0.5">{new Date(session.completed_at).toLocaleString()}</p>
                            </div>
                        )}
                    </div>

                    {session.session_notes && (
                        <div>
                            <h3 className="text-sm font-medium text-gray-700 mb-1">Session Goal</h3>
                            <p className="text-gray-600 text-sm">{session.session_notes}</p>
                        </div>
                    )}

                    <div className="flex gap-3">
                        {session.claude_context_snapshot && (
                            <button onClick={() => setShowContext(true)}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                                View Claude Context
                            </button>
                        )}
                        {session.status === 'scheduled' && (
                            <button onClick={handleComplete} disabled={processing}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50">
                                Mark Complete
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {showContext && session.claude_context_snapshot && (
                <ContextSnapshot session={session} onClose={() => setShowContext(false)} />
            )}
        </AuthenticatedLayout>
    );
}
