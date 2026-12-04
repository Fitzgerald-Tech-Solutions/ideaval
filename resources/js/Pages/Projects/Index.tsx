import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Project, PaginatedData } from '@/types';
import ProjectCard from '@/Components/ProjectCard';

interface Props {
    projects: PaginatedData<Project>;
    filters: { status?: string; sort?: string };
}

export default function ProjectsIndex({ projects, filters }: Props) {
    const setFilter = (key: string, val: string) => {
        router.get('/projects', { ...filters, [key]: val }, { preserveState: true });
    };

    return (
        <AuthenticatedLayout header={
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Projects</h2>
                <Link href="/ingest" className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
                    + Capture Idea
                </Link>
            </div>
        }>
            <Head title="Projects" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-wrap gap-3 mb-6">
                    <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                        {['all','active','draft','paused','shipped'].map(s => (
                            <button key={s} onClick={() => setFilter('status', s)}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${(filters.status ?? 'all') === s ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
                                {s}
                            </button>
                        ))}
                    </div>
                    <select value={filters.sort ?? 'roi_score'} onChange={e => setFilter('sort', e.target.value)}
                        className="border border-gray-300 rounded-lg px-3 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <option value="roi_score">Sort: ROI Score</option>
                        <option value="time_savings">Sort: Time Savings</option>
                        <option value="created">Sort: Date Created</option>
                        <option value="name">Sort: Name</option>
                    </select>
                </div>

                {projects.data.length === 0 ? (
                    <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
                        <h3 className="text-lg font-medium text-gray-900 mb-2">What's the first idea you want to build?</h3>
                        <p className="text-gray-500 mb-4">Capture a raw idea and AI will structure it into actionable use cases.</p>
                        <Link href="/ingest" className="inline-flex items-center px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700">
                            Capture Your First Idea →
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {projects.data.map(p => <ProjectCard key={p.id} project={p} />)}
                    </div>
                )}

                {projects.last_page > 1 && (
                    <div className="mt-6 flex gap-2 justify-center">
                        {projects.links.map((link, i) => (
                            link.url ? (
                                <Link key={i} href={link.url}
                                    className={`px-3 py-1 rounded-lg text-sm ${link.active ? 'bg-indigo-600 text-white' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }} />
                            ) : (
                                <span key={i} className="px-3 py-1 text-sm text-gray-400" dangerouslySetInnerHTML={{ __html: link.label }} />
                            )
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
