import { useQuery } from '@tanstack/react-query';
import { repositoryService } from '../services/api';
import { Brain } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface RepoExplanationProps {
    repoId: string;
}

export default function RepoExplanation({ repoId }: RepoExplanationProps) {
    const { data: explanation, isLoading, error } = useQuery({
        queryKey: ['explanation', repoId],
        queryFn: () => repositoryService.explain(repoId),
        refetchOnWindowFocus: false,
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <Brain className="w-12 h-12 text-purple-400 animate-pulse mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">Analyzing Repository...</h3>
                <p className="text-slate-400 max-w-md text-center">
                    Reading README, scanning file structure, and generating your custom onboarding guide. This may take a few seconds.
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-center">
                Failed to generate explanation. Please try again.
            </div>
        );
    }

    return (
        <div className="prose prose-invert max-w-none">
            {/* Using ReactMarkdown to safely render the Markdown content */}
            <ReactMarkdown
                components={{
                    h1: ({ node, ...props }) => <h1 className="text-3xl font-bold text-white mb-6 border-b border-white/10 pb-4" {...props} />,
                    h2: ({ node, ...props }) => <h2 className="text-2xl font-semibold text-purple-300 mt-8 mb-4 flex items-center gap-2" {...props} />,
                    ul: ({ node, ...props }) => <ul className="space-y-2 my-4 list-disc pl-6 text-slate-300" {...props} />,
                    li: ({ node, ...props }) => <li className="leading-relaxed" {...props} />,
                    strong: ({ node, ...props }) => <strong className="text-white font-semibold" {...props} />,
                    p: ({ node, ...props }) => <p className="text-slate-300 leading-relaxed mb-4" {...props} />,
                    code: ({ node, ...props }) => <code className="bg-slate-900/50 px-1 py-0.5 rounded text-purple-300 font-mono text-sm" {...props} />,
                }}
            >
                {explanation?.explanation || ''}
            </ReactMarkdown>
        </div>
    );
}
