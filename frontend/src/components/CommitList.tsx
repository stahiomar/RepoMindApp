import { useQuery } from '@tanstack/react-query';
import { digestService } from '../services/api';
import { GitCommit, FileCode, Plus, Minus, Brain } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

interface CommitListProps {
    digestId: string;
}

export default function CommitList({ digestId }: CommitListProps) {
    const [expandedCommit, setExpandedCommit] = useState<string | null>(null);
    const [explanations, setExplanations] = useState<Record<string, string>>({});
    const [loadingExplanation, setLoadingExplanation] = useState<string | null>(null);

    const { data: digest, isLoading } = useQuery({
        queryKey: ['digest-detail', digestId],
        queryFn: () => digestService.getById(digestId),
    });

    const handleExplain = async (commitId: string, sha: string) => {
        if (explanations[commitId]) {
            return; // Already have explanation
        }

        setLoadingExplanation(commitId);
        try {
            if (!digest?.repositoryId) return;
            const result = await digestService.explainCommit(digest.repositoryId, sha);
            setExplanations((prev) => ({
                ...prev,
                [commitId]: result.explanation,
            }));
        } catch (error) {
            console.error('Failed to explain commit:', error);
        } finally {
            setLoadingExplanation(null);
        }
    };

    if (isLoading) {
        return <div className="text-center text-slate-400">Loading commits...</div>;
    }

    if (!digest?.commits || digest.commits.length === 0) {
        return <div className="text-center text-slate-400">No commits in this digest</div>;
    }

    return (
        <div className="space-y-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <GitCommit className="w-5 h-5 text-green-400" />
                Commits ({digest.commits.length})
            </h3>

            {digest.commits.map((commit: any) => (
                <div
                    key={commit.id}
                    className="p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all"
                >
                    {/* Commit Header */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <p className="font-medium mb-1">{commit.message}</p>
                            <div className="flex items-center gap-4 text-sm text-slate-400">
                                <span>{commit.author}</span>
                                <span>•</span>
                                <span>{format(new Date(commit.date), 'MMM d, h:mm a')}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <FileCode className="w-3 h-3" />
                                    {commit.filesChanged} files
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={() => handleExplain(commit.id, commit.sha)}
                            disabled={loadingExplanation === commit.id}
                            className="px-3 py-1 bg-primary-500/20 text-primary-400 rounded-lg text-sm hover:bg-primary-500/30 transition-colors flex items-center gap-1 disabled:opacity-50"
                        >
                            <Brain className="w-3 h-3" />
                            {loadingExplanation === commit.id ? 'Explaining...' : 'Explain'}
                        </button>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 mt-2 text-sm">
                        <span className="text-green-400 flex items-center gap-1">
                            <Plus className="w-3 h-3" />
                            {commit.additions}
                        </span>
                        <span className="text-red-400 flex items-center gap-1">
                            <Minus className="w-3 h-3" />
                            {commit.deletions}
                        </span>
                    </div>

                    {/* Explanation */}
                    {(explanations[commit.id] || commit.explanation) && (
                        <div className="mt-4 p-3 bg-primary-500/10 border border-primary-500/20 rounded-lg">
                            <p className="text-sm font-semibold text-primary-400 mb-2 flex items-center gap-2">
                                <Brain className="w-4 h-4" />
                                AI Explanation
                            </p>
                            <p className="text-sm text-slate-300">
                                {explanations[commit.id] || commit.explanation}
                            </p>
                        </div>
                    )}

                    {/* Diff Toggle */}
                    {commit.diff && (
                        <>
                            <button
                                onClick={() =>
                                    setExpandedCommit(expandedCommit === commit.id ? null : commit.id)
                                }
                                className="mt-3 text-sm text-primary-400 hover:text-primary-300 transition-colors"
                            >
                                {expandedCommit === commit.id ? 'Hide' : 'Show'} diff
                            </button>

                            {expandedCommit === commit.id && (
                                <pre className="mt-3 p-3 bg-black/50 rounded-lg text-xs overflow-x-auto">
                                    <code className="text-slate-300">{commit.diff.substring(0, 2000)}</code>
                                </pre>
                            )}
                        </>
                    )}
                </div>
            ))}
        </div>
    );
}
