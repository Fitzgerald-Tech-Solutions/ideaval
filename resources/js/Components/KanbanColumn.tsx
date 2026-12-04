import { UseCase } from '@/types';
import UseCaseCard from './UseCaseCard';

interface Props {
    title: string;
    status: string;
    useCases: UseCase[];
    onEdit: (uc: UseCase) => void;
    onDrop: (ucId: number, status: string) => void;
    onAddNew?: () => void;
}

export default function KanbanColumn({ title, status, useCases, onEdit, onDrop, onAddNew }: Props) {
    const handleDragOver = (e: React.DragEvent) => e.preventDefault();
    const handleDrop = (e: React.DragEvent) => {
        const id = parseInt(e.dataTransfer.getData('ucId'));
        if (id) onDrop(id, status);
    };

    return (
        <div
            className="flex flex-col gap-2 min-h-[200px] bg-gray-50 rounded-xl p-3 min-w-[220px]"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</h3>
                <span className="text-xs bg-gray-200 text-gray-600 rounded-full px-2 py-0.5">{useCases.length}</span>
            </div>

            {useCases.map(uc => (
                <div
                    key={uc.id}
                    draggable
                    onDragStart={e => e.dataTransfer.setData('ucId', String(uc.id))}
                >
                    <UseCaseCard useCase={uc} onEdit={onEdit} />
                </div>
            ))}

            {onAddNew && (
                <button
                    onClick={onAddNew}
                    className="mt-1 text-xs text-gray-400 hover:text-indigo-600 text-left py-1 px-2 rounded hover:bg-indigo-50 transition-colors"
                >
                    + Add use case
                </button>
            )}
        </div>
    );
}
