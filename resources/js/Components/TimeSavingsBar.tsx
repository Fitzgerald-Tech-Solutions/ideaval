interface Props {
    totalUseCases: number;
    completedUseCases: number;
    totalHrsWeek: number;
    capturedHrsWeek: number;
    completionPct: number;
}

export default function TimeSavingsBar({ totalUseCases, completedUseCases, totalHrsWeek, capturedHrsWeek, completionPct }: Props) {
    return (
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center gap-4 text-sm">
            <span className="font-medium text-gray-700">{totalUseCases} use cases</span>
            <span className="text-gray-400">·</span>
            <span className="font-medium text-gray-700">{totalHrsWeek.toFixed(1)} hrs/wk potential</span>
            <span className="text-gray-400">·</span>
            <span className="font-medium text-green-700">{capturedHrsWeek.toFixed(1)} hrs/wk captured</span>
            <span className="text-gray-400">·</span>
            <div className="flex items-center gap-2">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${completionPct}%` }} />
                </div>
                <span className="text-gray-600">{completionPct}% done</span>
            </div>
            <span className="ml-auto text-xs text-gray-500">({completedUseCases}/{totalUseCases} complete)</span>
        </div>
    );
}
