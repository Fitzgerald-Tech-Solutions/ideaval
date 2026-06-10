import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { BuildSession } from '@/types';
import StatusBadge from './StatusBadge';

interface Props {
    session: BuildSession;
    projectSlug: string;
    onViewContext: (session: BuildSession) => void;
}

export default function BuildSessionCard({ session, projectSlug, onViewContext }: Props) {
    const { post, processing } = useForm({});

    const handleComplete = () => {
        post(`/projects/${projectSlug}/sessions/${session.id}/complete`);
    };

    const scheduledDate = new Date(session.scheduled_at).toLocaleString();

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-start justify-between mb-3">
                <div>
                    <h3 className="font-semibold text-gray-900">{session.title}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">{scheduledDate}</p>
                </div>
                <StatusBadge status={session.status} size="sm" />
            </div>

            {session.session_notes && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{session.session_notes}</p>
            )}

            <div className="flex items-center gap-2 flex-wrap">
                {session.status === 'scheduled' && (
                    <>
                        <button onClick={() => onViewContext(session)}
                            className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                            Start Session
                        </button>
                        <button onClick={handleComplete} disabled={processing}
                            className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                            Mark Complete
                        </button>
                    </>
                )}
                {session.status === 'completed' && session.claude_context_snapshot && (
                    <button onClick={() => onViewContext(session)}
                        className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                        View Context
                    </button>
                )}
            </div>
        </div>
    );
}
