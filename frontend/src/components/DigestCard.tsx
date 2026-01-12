import { format } from 'date-fns';
import { Calendar, GitCommit, GitPullRequest, AlertCircle, Sparkles } from 'lucide-react';
import { useState } from 'react';
import CommitList from './CommitList';

interface DigestCardProps {
    digest: {
        id: string;
        date: string;
        summary: string;
        commitCount: number;
        prCount: number;
        issueCount: number;
        highlights: string[];
    };
}

export default function DigestCard({ digest }: DigestCardProps) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="card hover:scale-[1.01] transition-transform cursor-pointer">
            <div onClick={() => setExpanded(!expanded)}>
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary-500/20 rounded-lg">
                            <Calendar className="w-5 h-5 text-primary-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">
                                {format(new Date(digest.date), 'EEEE, MMMM d, yyyy')}
                            </h3>
                            <p className="text-sm text-slate-400">
                                {digest.commitCount} commits • {digest.prCount} PRs • {digest.issueCount} issues
                            </p>
                        </div>
                    </div>

                    <button className="text-primary-400 hover:text-primary-300 transition-colors">
                        {expanded ? '−' : '+'}
                    </button>
                </div>

                {/* Summary */}
                <div className="mb-4">
                    <div className="flex items-start gap-2 mb-2">
                        <Sparkles className="w-4 h-4 text-yellow-400 mt-1 flex-shrink-0" />
                        <p className="text-slate-300">{digest.summary}</p>
                    </div>
                </div>

                {/* Activity Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {digest.commitCount > 0 && (
                        <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm flex items-center gap-1">
                            <GitCommit className="w-3 h-3" />
                            {digest.commitCount} commits
                        </span>
                    )}
                    {digest.prCount > 0 && (
                        <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm flex items-center gap-1">
                            <GitPullRequest className="w-3 h-3" />
                            {digest.prCount} PRs
                        </span>
                    )}
                    {digest.issueCount > 0 && (
                        <span className="px-3 py-1 bg-pink-500/20 text-pink-400 rounded-full text-sm flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {digest.issueCount} issues
                        </span>
                    )}
                </div>

                {/* Highlights */}
                {digest.highlights && digest.highlights.length > 0 && (
                    <div className="space-y-2">
                        <p className="text-sm font-semibold text-slate-400">Key Highlights:</p>
                        <ul className="space-y-1">
                            {digest.highlights.map((highlight, index) => (
                                <li key={index} className="text-sm text-slate-300 flex items-start gap-2">
                                    <span className="text-primary-400 mt-1">•</span>
                                    <span>{highlight}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {/* Expanded Content */}
            {expanded && (
                <div className="mt-6 pt-6 border-t border-white/10 animate-slide-up">
                    <CommitList digestId={digest.id} />
                </div>
            )}
        </div>
    );
}
