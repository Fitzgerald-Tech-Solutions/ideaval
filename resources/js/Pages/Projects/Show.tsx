import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Project } from '@/types';
import RoiScoreBadge from '@/Components/RoiScoreBadge';
import StatusBadge from '@/Components/StatusBadge';

interface Props { project: Project }

export default function ProjectShow({ project }: Props) {
    const done = project.use_cases?.filter(u => u.status === 'done').length ?? 0;
    const total = project.use_cases?.length ?? 0;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    const tabs = [
        { label: 'Overview', href: `/projects/${project.slug}`, active: true },
        { label: 'Use Cases', href: `/projects/${project.slug}/use-cases` },
        { label: 'Build Sessions', href: `/projects/${project.slug}/sessions` },
        { label: 'Analytics', href: `/projects/${project.slug}/analytics` },
    ];

    return (
        <AuthenticatedLayout header={
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link href="/projects" className="text-gray-400 hover:text-gray-600 text-sm">← Projects</Link>
                    <h2 className="text-xl font-semibold text-gray-900">{project.name}</h2>
                    <StatusBadge status={project.status} size="sm" />
                </div>
                <RoiScoreBadge score={project.roi_score} />
            </div>
        }>
            <Head title={project.name} />

            <div className="border-b border-gray-200 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex gap-6">
                        {tabs.map(t => (
                            <Link key={t.label} href={t.href}
                                className={`py-4 text-sm font-medium border-b-2 transition-colors ${t.active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                                {t.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        {project.ai_summary && (
                            <div className="bg-white rounded-xl border border-gray-200 p-6">
                                <h3 className="font-semibold text-gray-900 mb-2">AI Summary</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">{project.ai_summary}</p>
                            </div>
                        )}
                        <div className="bg-white rounded-xl border border-gray-200 p-6">
                            <h3 className="font-semibold text-gray-900 mb-2">Problem Statement</h3>
                            <p className="text-gray-600 text-sm leading-relaxed">{project.problem_statement}</p>
                        </div>
                        {project.target_user_persona && (
                            <div className="bg-white rounded-xl border border-gray-200 p-6">
                                <h3 className="font-semibold text-gray-900 mb-2">Target User</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">{project.target_user_persona}</p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Use Cases</span>
                                <span className="font-medium">{done}/{total}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Time Savings</span>
                                <span className="font-medium text-green-700">{Number(project.total_time_savings_hrs).toFixed(1)} hrs/wk</span>
                            </div>
                            {project.domain && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Domain</span>
                                    <span className="font-medium">{project.domain}</span>
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Link href={`/projects/${project.slug}/use-cases`}
                                className="w-full text-center py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                                View Use Cases →
                            </Link>
                            <Link href={`/projects/${project.slug}/sessions`}
                                className="w-full text-center py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50">
                                Schedule Build Session
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
