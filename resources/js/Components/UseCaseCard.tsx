import { UseCase } from '@/types';
import RoiScoreBadge from './RoiScoreBadge';
import StatusBadge from './StatusBadge';

interface Props {
    useCase: UseCase;
    onEdit?: (uc: UseCase) => void;
    onStatusChange?: (id: number, status: string) => void;
    draggable?: boolean;
}

const priorityDot: Record<string, string> = {
    critical: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-yellow-400',
    low: 'bg-gray-300',
};

export default function UseCaseCard({ useCase, onEdit, onStatusChange, draggable }: Props) {
    return (
        <div
            className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm hover:shadow-md cursor-pointer transition-shadow"
            onClick={() => onEdit?.(useCase)}
            draggable={draggable}
        >
            <div className="flex items-start gap-2 mb-2">
                <span className={`mt-1.5 h-2 w-2 rounded-full flex-shrink-0 ${priorityDot[useCase.priority]}`} />
                <p className="text-sm font-medium text-gray-900 leading-tight">{useCase.title}</p>
            </div>
            <p className="text-xs text-gray-500 mb-2 line-clamp-2">{useCase.actor} → {useCase.outcome}</p>
            <div className="flex items-center justify-between">
                <RoiScoreBadge score={useCase.roi_score} size="sm" />
                <span className="text-xs text-green-600 font-medium">{Number(useCase.time_savings_hrs_week).toFixed(1)}h/wk</span>
            </div>
            {useCase.ai_generated && !useCase.accepted_at && (
                <div className="mt-2 text-xs text-indigo-600 bg-indigo-50 rounded px-2 py-0.5 inline-block">AI suggested</div>
            )}
        </div>
    );
}
