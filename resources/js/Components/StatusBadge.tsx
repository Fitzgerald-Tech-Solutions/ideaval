interface Props { status: string; size?: 'sm' | 'md' }

const colors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    active: 'bg-blue-100 text-blue-700',
    paused: 'bg-yellow-100 text-yellow-700',
    shipped: 'bg-green-100 text-green-700',
    archived: 'bg-gray-200 text-gray-500',
    idea: 'bg-purple-100 text-purple-700',
    defined: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-orange-100 text-orange-700',
    done: 'bg-green-100 text-green-700',
    deferred: 'bg-gray-100 text-gray-600',
    dropped: 'bg-red-100 text-red-600',
    scheduled: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-600',
};

export default function StatusBadge({ status, size = 'md' }: Props) {
    const cls = colors[status] ?? 'bg-gray-100 text-gray-700';
    const px = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm';
    return <span className={`inline-flex items-center rounded-full font-medium capitalize ${cls} ${px}`}>{status.replace('_', ' ')}</span>;
}
