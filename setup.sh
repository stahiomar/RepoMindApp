#!/bin/bash

echo "🧠 RepoMind - Setup Script"
echo "=========================="
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi
echo "✅ Node.js $(node --version)"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi
echo "✅ npm $(npm --version)"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL not found. Make sure it's installed and running."
else
    echo "✅ PostgreSQL found"
fi

# Check Redis
if ! command -v redis-cli &> /dev/null; then
    echo "⚠️  Redis not found. Make sure it's installed and running."
else
    echo "✅ Redis found"
fi

echo ""
echo "📦 Installing dependencies..."
echo ""

# Install backend dependencies
echo "Installing backend dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi
cd ..

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi
cd ..

echo ""
echo "✅ Dependencies installed successfully!"
echo ""
echo "📝 Next steps:"
echo ""
echo "1. Set up your GitHub OAuth App:"
echo "   - Go to https://github.com/settings/developers"
echo "   - Create a new OAuth App"
echo "   - Homepage URL: http://localhost:5173"
echo "   - Callback URL: http://localhost:3000/auth/github/callback"
echo ""
echo "2. Get your OpenAI API key from https://platform.openai.com/api-keys"
echo ""
echo "3. Configure environment variables:"
echo "   cd backend && cp .env.example .env"
echo "   # Edit backend/.env with your credentials"
echo ""
echo "4. Create PostgreSQL database:"
echo "   createdb dev_second_brain"
echo ""
echo "5. Start the development servers:"
echo "   # Terminal 1 - Backend"
echo "   cd backend && npm run dev"
echo ""
echo "   # Terminal 2 - Frontend"
echo "   cd frontend && npm run dev"
echo ""
echo "6. Open http://localhost:5173 in your browser"
echo ""
echo "🎉 Happy coding!"
