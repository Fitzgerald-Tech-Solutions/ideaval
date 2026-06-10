import { useState } from 'react';
import { BuildSession } from '@/types';

interface Props {
    session: BuildSession;
    onClose: () => void;
}

export default function ContextSnapshot({ session, onClose }: Props) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(session.claude_context_snapshot ?? '');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                <div className="flex items-center justify-between p-5 border-b">
                    <h2 className="text-lg font-semibold text-gray-900">Claude Code Context</h2>
                    <div className="flex gap-2">
                        <button onClick={handleCopy}
                            className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                            {copied ? 'Copied!' : 'Copy All'}
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none px-2">&times;</button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-5">
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono bg-gray-50 rounded-lg p-4">
                        {session.claude_context_snapshot}
                    </pre>
                </div>
            </div>
        </div>
    );
}
