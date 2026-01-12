import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { repositoryService, digestService, authService } from '../services/api';
import { Brain, GitBranch, RefreshCw, Calendar, Code, GitPullRequest } from 'lucide-react';
import DigestCard from '../components/DigestCard';
import RepositorySelector from '../components/RepositorySelector';
import RepoExplanation from '../components/RepoExplanation';

export default function Dashboard() {
    const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
    const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);

    // Fetch user
    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: authService.getCurrentUser,
    });

    // Fetch repositories
    const { data: repositories, refetch: refetchRepos } = useQuery({
        queryKey: ['repositories'],
        queryFn: repositoryService.getAll,
    });

    // Fetch digests for selected repository
    const { data: digests, isLoading: digestsLoading, refetch: refetchDigests } = useQuery({
        queryKey: ['digests', selectedRepo],
        queryFn: () => digestService.getByRepository(selectedRepo!),
        enabled: !!selectedRepo,
    });

    // Fetch stats
    const { data: stats } = useQuery({
        queryKey: ['stats', selectedRepo],
        queryFn: () => digestService.getStats(selectedRepo!, 30),
        enabled: !!selectedRepo,
    });

    // Auto-select first repo
    useEffect(() => {
        if (repositories && repositories.length > 0 && !selectedRepo) {
            setSelectedRepo(repositories[0].id);
        }
    }, [repositories, selectedRepo]);

    const handleSyncRepos = async () => {
        await repositoryService.sync();
        refetchRepos();
    };

    const handleGenerateDigest = async () => {
        if (selectedRepo) {
            await digestService.generate(selectedRepo);
            setTimeout(() => refetchDigests(), 2000);
        }
    };

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-lg">
                            <Brain className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">RepoMind</h1>
                            <p className="text-slate-400">Welcome back, {user?.username}!</p>
                        </div>
                    </div>

                    <button
                        onClick={handleSyncRepos}
                        className="btn-secondary flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Sync Repos
                    </button>
                </div>

                {/* Repository Selector */}
                <div className="card">
                    <RepositorySelector
                        repositories={repositories || []}
                        selectedRepo={selectedRepo}
                        onSelect={setSelectedRepo}
                    />
                </div>

                {/* Stats Cards */}
                {stats && (
                    <div className="grid md:grid-cols-4 gap-4">
                        <div className="card">
                            <div className="flex items-center gap-3">
                                <Calendar className="w-5 h-5 text-primary-400" />
                                <div>
                                    <p className="text-sm text-slate-400">Total Digests</p>
                                    <p className="text-2xl font-bold">{stats.digest_count || 0}</p>
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="flex items-center gap-3">
                                <Code className="w-5 h-5 text-green-400" />
                                <div>
                                    <p className="text-sm text-slate-400">Total Commits</p>
                                    <p className="text-2xl font-bold">{stats.total_commits || 0}</p>
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="flex items-center gap-3">
                                <GitPullRequest className="w-5 h-5 text-purple-400" />
                                <div>
                                    <p className="text-sm text-slate-400">Total PRs</p>
                                    <p className="text-2xl font-bold">{stats.total_prs || 0}</p>
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="flex items-center gap-3">
                                <GitBranch className="w-5 h-5 text-pink-400" />
                                <div>
                                    <p className="text-sm text-slate-400">Avg Commits/Day</p>
                                    <p className="text-2xl font-bold">
                                        {stats.avg_commits_per_day ? parseFloat(stats.avg_commits_per_day).toFixed(1) : 0}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Actions */}
                {selectedRepo && (
                    <div className="flex gap-4 items-center">
                        <button
                            onClick={handleGenerateDigest}
                            className="btn-primary flex items-center gap-2"
                        >
                            <Brain className="w-4 h-4" />
                            Generate Digest Now
                        </button>

                        <button
                            onClick={() => setIsExplainModalOpen(true)}
                            className="px-4 py-2 bg-purple-500 hover:bg-purple-600 rounded-lg text-white font-medium transition-colors flex items-center gap-2"
                        >
                            <Brain className="w-4 h-4" />
                            Explain This Repo
                        </button>
                    </div>
                )}

                {/* Explain Modal */}
                {isExplainModalOpen && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
                        <div className="bg-slate-800 rounded-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col shadow-2xl border border-white/10">
                            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-slate-900/50">
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <Brain className="w-6 h-6 text-purple-400" />
                                    Repository Onboarding Guide
                                </h3>
                                <button
                                    onClick={() => setIsExplainModalOpen(false)}
                                    className="text-slate-400 hover:text-white"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto">
                                <RepoExplanation repoId={selectedRepo!} />
                            </div>
                        </div>
                    </div>
                )}

                {/* Digests Timeline */}
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Calendar className="w-6 h-6 text-primary-400" />
                        Daily Digests
                    </h2>

                    {digestsLoading ? (
                        <div className="card text-center py-12">
                            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-primary-400" />
                            <p className="text-slate-400">Loading digests...</p>
                        </div>
                    ) : digests && digests.length > 0 ? (
                        <div className="space-y-4">
                            {digests.map((digest: any) => (
                                <DigestCard key={digest.id} digest={digest} />
                            ))}
                        </div>
                    ) : (
                        <div className="card text-center py-12">
                            <Brain className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                            <p className="text-slate-400 mb-4">No digests yet</p>
                            <button onClick={handleGenerateDigest} className="btn-primary">
                                Generate Your First Digest
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
