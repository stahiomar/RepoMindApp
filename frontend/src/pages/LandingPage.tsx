import { Brain, GitBranch, Sparkles, TrendingUp } from 'lucide-react';
import { authService } from '../services/api';

export default function LandingPage() {
    const handleLogin = async () => {
        try {
            const redirectUri = await authService.getAuthUrl();
            window.location.href = redirectUri;
        } catch (error) {
            console.error('Failed to initiate GitHub login:', error);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6">
            {/* Hero Section */}
            <div className="max-w-5xl mx-auto text-center space-y-8 animate-fade-in">
                {/* Logo */}
                <div className="flex items-center justify-center gap-3 mb-8">
                    <div className="p-4 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl shadow-2xl shadow-primary-500/30">
                        <Brain className="w-12 h-12" />
                    </div>
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
                        RepoMind
                    </h1>
                </div>

                {/* Tagline */}
                <h2 className="text-4xl md:text-6xl font-bold leading-tight">
                    Your Second Brain for
                    <br />
                    <span className="bg-gradient-to-r from-primary-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Development Work
                    </span>
                </h2>

                <p className="text-xl text-slate-300 max-w-2xl mx-auto">
                    Never forget what you built. Automatically track, summarize, and explain your Git commits,
                    PRs, and issues with AI-powered insights.
                </p>

                {/* CTA Button */}
                <button
                    onClick={handleLogin}
                    className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-3 group"
                >
                    <GitBranch className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                    Connect with GitHub
                </button>

                {/* Features Grid */}
                <div className="grid md:grid-cols-3 gap-6 mt-16">
                    <div className="card group hover:scale-105 transition-transform">
                        <div className="p-3 bg-primary-500/20 rounded-lg w-fit mb-4">
                            <Sparkles className="w-6 h-6 text-primary-400" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">Daily Digests</h3>
                        <p className="text-slate-400">
                            Get AI-generated summaries of your daily work, automatically delivered every morning.
                        </p>
                    </div>

                    <div className="card group hover:scale-105 transition-transform">
                        <div className="p-3 bg-purple-500/20 rounded-lg w-fit mb-4">
                            <Brain className="w-6 h-6 text-purple-400" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">Explain Commits</h3>
                        <p className="text-slate-400">
                            Understand any commit like you're new to the repo. Perfect for onboarding and reviews.
                        </p>
                    </div>

                    <div className="card group hover:scale-105 transition-transform">
                        <div className="p-3 bg-pink-500/20 rounded-lg w-fit mb-4">
                            <TrendingUp className="w-6 h-6 text-pink-400" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">Timeline View</h3>
                        <p className="text-slate-400">
                            Visualize your development journey and track architectural changes over time.
                        </p>
                    </div>
                </div>

                {/* Tech Stack */}
                <div className="mt-16 pt-8 border-t border-white/10">
                    <p className="text-sm text-slate-500 mb-4">Powered by</p>
                    <div className="flex items-center justify-center gap-8 text-slate-400">
                        <span>GitHub API</span>
                        <span>•</span>
                        <span>Gemini-flash</span>
                        <span>•</span>
                        <span>React</span>
                        <span>•</span>
                        <span>Node.js</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
