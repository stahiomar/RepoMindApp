# 🧠 RepoMind - Second Brain for Developers

> **Never forget what you built.** Automatically track, summarize, and explain your Git commits, PRs, and issues with AI-powered insights.

![RepoMind Banner](https://img.shields.io/badge/Status-MVP-blue) ![License](https://img.shields.io/badge/License-MIT-green)

## 🌟 Features

### ✨ MVP Features
- **GitHub Integration** - Seamless OAuth authentication with GitHub
- **Daily Digests** - AI-generated summaries of your daily development work
- **Commit Explanations** - "Explain this commit like I'm new to the repo"
- **Beautiful Dashboard** - Clean, modern UI with glassmorphism effects
- **Timeline View** - Visualize your development journey over time
- **Smart Summaries** - Powered by GPT-4 for intelligent insights

### 🚀 Extra Credit (Coming Soon)
- Multi-repository support
- Release notes generator
- Standup update generator
- Architectural change detection
- Email notifications

## 🛠️ Tech Stack

### Backend
- **Node.js + Express** - RESTful API server
- **TypeScript** - Type-safe development
- **PostgreSQL** - Reliable data persistence
- **Bull + Redis** - Background job processing
- **Octokit** - GitHub API integration
- **OpenAI GPT-4** - AI-powered summarization

### Frontend
- **React 18** - Modern UI framework
- **TypeScript** - Type safety
- **Vite** - Lightning-fast build tool
- **TailwindCSS** - Utility-first styling
- **React Query** - Data fetching & caching
- **React Router** - Client-side routing

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18+ and npm
- **PostgreSQL** 14+
- **Redis** 6+
- **GitHub OAuth App** credentials
- **OpenAI API** key

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd RepoMind
```

### 2. Set Up GitHub OAuth App

1. Go to GitHub Settings → Developer Settings → OAuth Apps
2. Create a new OAuth App with:
   - **Homepage URL**: `http://localhost:5173`
   - **Callback URL**: `http://localhost:3000/auth/github/callback`
3. Save your Client ID and Client Secret

### 3. Configure Environment Variables

#### Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your credentials:

```env
PORT=3000
NODE_ENV=development

DATABASE_URL=postgresql://user:password@localhost:5432/dev_second_brain
REDIS_URL=redis://localhost:6379

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/auth/github/callback

OPENAI_API_KEY=your_openai_api_key

JWT_SECRET=your_super_secret_jwt_key

FRONTEND_URL=http://localhost:5173
```

#### Frontend

```bash
cd frontend
```

Create `.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

### 4. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 5. Set Up Database

```bash
# Create PostgreSQL database
createdb dev_second_brain

# The backend will automatically create tables on first run
```

### 6. Start Development Servers

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

#### Terminal 3 - Redis (if not running as service)
```bash
redis-server
```

### 7. Open the App

Navigate to `http://localhost:5173` and click "Connect with GitHub"!

## 📖 Usage

### First Time Setup

1. **Connect GitHub** - Click "Connect with GitHub" on the landing page
2. **Authorize** - Grant RepoMind access to your repositories
3. **Sync Repositories** - Click "Sync Repos" to fetch your repositories
4. **Select Repository** - Choose a repository to track
5. **Generate Digest** - Click "Generate Digest Now" for your first summary

### Daily Workflow

- **Automatic Digests** - Digests are generated daily at 9 AM automatically
- **Manual Generation** - Click "Generate Digest Now" anytime
- **Explain Commits** - Click "Explain" on any commit for AI insights
- **View Timeline** - Scroll through your development history

## 🏗️ Project Structure

```
RepoMind/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuration & database
│   │   ├── controllers/    # Request handlers
│   │   ├── services/       # Business logic
│   │   ├── jobs/           # Background jobs
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth & validation
│   │   └── index.ts        # Server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API client
│   │   ├── styles/         # Global styles
│   │   └── App.tsx         # App entry point
│   └── package.json
└── shared/
    └── types/              # Shared TypeScript types
```

## 🔧 API Endpoints

### Authentication
- `GET /api/auth/github` - Initiate GitHub OAuth
- `GET /api/auth/github/callback` - OAuth callback
- `GET /api/auth/me` - Get current user

### Repositories
- `POST /api/repositories/sync` - Sync GitHub repositories
- `GET /api/repositories` - Get user's repositories
- `GET /api/repositories/:id` - Get repository details

### Digests
- `GET /api/digests/repository/:repositoryId` - Get digests for repository
- `GET /api/digests/:id` - Get digest details
- `POST /api/digests/repository/:repositoryId/generate` - Generate digest
- `GET /api/digests/repository/:repositoryId/stats` - Get repository stats
- `POST /api/digests/commit/:commitId/explain` - Explain a commit

## 🎨 Design Philosophy

RepoMind follows modern web design principles:

- **Glassmorphism** - Frosted glass effects for depth
- **Dark Mode** - Easy on the eyes for long coding sessions
- **Smooth Animations** - Delightful micro-interactions
- **Responsive** - Works beautifully on all screen sizes
- **Accessible** - WCAG compliant color contrasts

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **OpenAI** for GPT-4 API
- **GitHub** for the amazing API
- **Vercel** for inspiration on modern web design

## 📧 Support

For issues and questions, please open a GitHub issue.

---

Built with ❤️ by developers, for developers.
