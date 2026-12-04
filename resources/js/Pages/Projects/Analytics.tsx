import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Project } from '@/types';

interface Snapshot {
    snapshot_date: string;
    total_time_savings_hrs_week: number;
    completed_time_savings_hrs_week: number;
    total_roi_score: number;
    total_use_cases: number;
    completed_use_cases: number;
}

interface Stats {
    total_hrs_week: number;
    captured_hrs_week: number;
    completion_rate: number;
    estimated_annual_value: number;
    total_use_cases: number;
    done_use_cases: number;
    complexity_dist: Record<string, number>;
}

interface Props { project: Project; snapshots: Snapshot[]; stats: Stats }

export default function Analytics({ project, snapshots, stats }: Props) {
    const tabs = [
        { label: 'Overview', href: `/projects/${project.slug}` },
        { label: 'Use Cases', href: `/projects/${project.slug}/use-cases` },
        { label: 'Build Sessions', href: `/projects/${project.slug}/sessions` },
        { label: 'Analytics', href: `/projects/${project.slug}/analytics`, active: true },
    ];

    const complexityLabels: Record<string, string> = { '1': 'Hours', '2': '1 Day', '3': 'Few Days', '4': '1 Week', '5': 'Sprint' };

    return (
        <AuthenticatedLayout header={
            <div className="flex items-center gap-3">
                <Link href={`/projects/${project.slug}`} className="text-gray-400 hover:text-gray-600 text-sm">← {project.name}</Link>
                <h2 className="text-xl font-semibold text-gray-900">Analytics</h2>
            </div>
        }>
            <Head title={`${project.name} — Analytics`} />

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
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <p className="text-sm text-gray-500">Captured hrs/wk</p>
                        <p className="text-3xl font-bold text-green-700 mt-1">{stats.captured_hrs_week.toFixed(1)}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <p className="text-sm text-gray-500">Est. annual value</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">${stats.estimated_annual_value.toLocaleString()}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <p className="text-sm text-gray-500">Completion rate</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.completion_rate}%</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <p className="text-sm text-gray-500">Done / Total</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.done_use_cases}/{stats.total_use_cases}</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Time Savings Trend</h3>
                    {snapshots.length === 0 ? (
                        <p className="text-gray-400 text-sm">Snapshots are taken daily. Check back tomorrow.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left border-b">
                                        <th className="pb-2 text-gray-500 font-medium">Date</th>
                                        <th className="pb-2 text-gray-500 font-medium">Total Potential</th>
                                        <th className="pb-2 text-gray-500 font-medium">Captured</th>
                                        <th className="pb-2 text-gray-500 font-medium">Use Cases</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {snapshots.slice(-14).map((s, i) => (
                                        <tr key={i}>
                                            <td className="py-2 text-gray-600">{s.snapshot_date}</td>
                                            <td className="py-2 font-medium">{Number(s.total_time_savings_hrs_week).toFixed(1)} hrs/wk</td>
                                            <td className="py-2 text-green-700 font-medium">{Number(s.completed_time_savings_hrs_week).toFixed(1)} hrs/wk</td>
                                            <td className="py-2 text-gray-600">{s.completed_use_cases}/{s.total_use_cases}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Complexity Distribution</h3>
                    <div className="space-y-2">
                        {Object.entries(stats.complexity_dist).map(([score, count]) => {
                            const total = Object.values(stats.complexity_dist).reduce((a, b) => a + b, 0);
                            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                            return (
                                <div key={score} className="flex items-center gap-3">
                                    <span className="text-xs text-gray-500 w-20">{complexityLabels[score] ?? score}</span>
                                    <div className="flex-1 bg-gray-100 rounded-full h-3">
                                        <div className="bg-indigo-500 h-3 rounded-full" style={{ width: `${pct}%` }} />
                                    </div>
                                    <span className="text-xs text-gray-600 w-8 text-right">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
