import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Project, BuildSession, IngestionItem } from '@/types';
import ProjectCard from '@/Components/ProjectCard';
import StatusBadge from '@/Components/StatusBadge';

interface Props {
    topProjects: Project[];
    nextSession: BuildSession | null;
    recentIngestions: IngestionItem[];
    totalHrsWeek: number;
}

export default function Dashboard({ topProjects, nextSession, recentIngestions, totalHrsWeek }: Props) {
    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold text-gray-900">Dashboard</h2>}>
            <Head title="Dashboard" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <p className="text-sm text-gray-500">Total hrs/wk saved</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{Number(totalHrsWeek).toFixed(1)}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <p className="text-sm text-gray-500">Active projects</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{topProjects.length}</p>
                    </div>
                    {nextSession ? (
                        <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-5">
                            <p className="text-sm text-indigo-600">Next build session</p>
                            <p className="font-semibold text-indigo-900 mt-1 truncate">{nextSession.title}</p>
                            <p className="text-xs text-indigo-600 mt-1">{new Date(nextSession.scheduled_at).toLocaleString()}</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <p className="text-sm text-gray-500">Next build session</p>
                            <p className="text-gray-400 text-sm mt-1">None scheduled</p>
                        </div>
                    )}
                </div>

                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Top Projects by ROI</h3>
                        <Link href="/projects" className="text-sm text-indigo-600 hover:text-indigo-800">View all →</Link>
                    </div>
                    {topProjects.length === 0 ? (
                        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center">
                            <p className="text-gray-500 mb-3">No projects yet. Capture your first idea.</p>
                            <Link href="/ingest" className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
                                Capture an Idea →
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {topProjects.map(p => <ProjectCard key={p.id} project={p} />)}
                        </div>
                    )}
                </section>

                {recentIngestions.length > 0 && (
                    <section>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Idea Captures</h3>
                        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
                            {recentIngestions.map(item => (
                                <div key={item.id} className="flex items-center justify-between px-5 py-3">
                                    <span className="text-sm font-medium text-gray-900">{item.raw_name}</span>
                                    <StatusBadge status={item.status} size="sm" />
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
