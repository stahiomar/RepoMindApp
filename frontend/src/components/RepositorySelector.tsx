import { GitBranch } from 'lucide-react';

interface Repository {
    id: string;
    name: string;
    fullName: string;
    description?: string;
}

interface RepositorySelectorProps {
    repositories: Repository[];
    selectedRepo: string | null;
    onSelect: (id: string) => void;
}

export default function RepositorySelector({
    repositories,
    selectedRepo,
    onSelect,
}: RepositorySelectorProps) {
    if (repositories.length === 0) {
        return (
            <div className="text-center py-8">
                <GitBranch className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                <p className="text-slate-400 mb-4">No repositories found</p>
                <p className="text-sm text-slate-500">Click "Sync Repos" to fetch your GitHub repositories</p>
            </div>
        );
    }

    return (
        <div>
            <label className="block text-sm font-semibold text-slate-400 mb-3">
                Select Repository
            </label>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                {repositories.map((repo) => (
                    <button
                        key={repo.id}
                        onClick={() => onSelect(repo.id)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${selectedRepo === repo.id
                                ? 'border-primary-500 bg-primary-500/10'
                                : 'border-white/10 bg-white/5 hover:border-white/20'
                            }`}
                    >
                        <div className="flex items-start gap-3">
                            <GitBranch
                                className={`w-5 h-5 mt-1 flex-shrink-0 ${selectedRepo === repo.id ? 'text-primary-400' : 'text-slate-400'
                                    }`}
                            />
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold truncate">{repo.name}</h3>
                                <p className="text-xs text-slate-400 truncate">{repo.fullName}</p>
                                {repo.description && (
                                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                                        {repo.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}
