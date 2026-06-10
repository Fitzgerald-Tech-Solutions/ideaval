import { Link } from '@inertiajs/react';
import { Project } from '@/types';
import RoiScoreBadge from './RoiScoreBadge';
import StatusBadge from './StatusBadge';

interface Props { project: Project }

export default function ProjectCard({ project }: Props) {
    const done = project.use_cases?.filter(u => u.status === 'done').length ?? 0;
    const total = project.use_cases_count ?? project.use_cases?.length ?? 0;

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <Link href={`/projects/${project.slug}`} className="font-semibold text-gray-900 hover:text-indigo-600 text-base leading-tight">
                        {project.name}
                    </Link>
                    {project.tagline && <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{project.tagline}</p>}
                </div>
                <StatusBadge status={project.status} size="sm" />
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600">
                <span>{done}/{total} use cases</span>
                <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded-full text-xs font-medium">
                    {Number(project.total_time_savings_hrs).toFixed(1)} hrs/wk
                </span>
            </div>

            <div className="flex items-center justify-between">
                <RoiScoreBadge score={project.roi_score} size="sm" />
                <div className="flex gap-2">
                    <Link href={`/projects/${project.slug}`} className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">View →</Link>
                </div>
            </div>
        </div>
    );
}
