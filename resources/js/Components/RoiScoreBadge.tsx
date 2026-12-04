interface Props { score: number; size?: 'sm' | 'md' }

export default function RoiScoreBadge({ score, size = 'md' }: Props) {
    const s = Number(score);
    const color = s >= 50 ? 'bg-green-100 text-green-800' : s >= 20 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800';
    const px = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm';
    return <span className={`inline-flex items-center rounded-full font-medium ${color} ${px}`}>ROI {s.toFixed(1)}</span>;
}
