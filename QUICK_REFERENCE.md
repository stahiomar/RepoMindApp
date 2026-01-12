# 🚀 RepoMind - Quick Reference

## Quick Start Commands

### First Time Setup
```bash
# 1. Run setup script
./setup.sh

# 2. Configure environment
cd backend && cp .env.example .env
# Edit .env with your credentials

# 3. Create database
createdb dev_second_brain
```

### Development
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend  
cd frontend && npm run dev

# Terminal 3 - Redis (if needed)
redis-server
```

### Production Build
```bash
# Backend
cd backend && npm run build && npm start

# Frontend
cd frontend && npm run build
```

## Environment Variables

### Backend (.env)
```env
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/dev_second_brain
REDIS_URL=redis://localhost:6379
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
OPENAI_API_KEY=your_openai_key
JWT_SECRET=your_secret
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000/api
```

## API Endpoints

### Authentication
- `GET /api/auth/github` - Start OAuth
- `GET /api/auth/github/callback` - OAuth callback
- `GET /api/auth/me` - Get current user

### Repositories
- `POST /api/repositories/sync` - Sync repos
- `GET /api/repositories` - List repos
- `GET /api/repositories/:id` - Get repo

### Digests
- `GET /api/digests/repository/:id` - List digests
- `GET /api/digests/:id` - Get digest details
- `POST /api/digests/repository/:id/generate` - Generate digest
- `GET /api/digests/repository/:id/stats` - Get stats
- `POST /api/digests/commit/:id/explain` - Explain commit

## Database Queries

```sql
-- View users
SELECT * FROM users;

-- View repositories
SELECT * FROM repositories;

-- View recent digests
SELECT * FROM digests ORDER BY date DESC LIMIT 10;

-- View commits with explanations
SELECT sha, message, explanation FROM commits WHERE explanation IS NOT NULL;

-- Count digests per repository
SELECT r.name, COUNT(d.id) as digest_count
FROM repositories r
LEFT JOIN digests d ON r.id = d.repository_id
GROUP BY r.name;
```

## Common Issues & Solutions

### "Cannot connect to database"
```bash
# Check PostgreSQL is running
pg_isready

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### "Redis connection failed"
```bash
# Check Redis is running
redis-cli ping

# Start Redis
redis-server
```

### "GitHub OAuth failed"
- Verify callback URL: `http://localhost:3000/auth/github/callback`
- Check client ID and secret in `.env`
- Ensure GitHub OAuth app is configured correctly

### "OpenAI API error"
- Verify API key is valid
- Check account has credits
- Monitor rate limits

## File Structure

```
RepoMind/
├── backend/src/
│   ├── config/          # Configuration
│   ├── controllers/     # Route handlers
│   ├── services/        # Business logic
│   ├── jobs/            # Background jobs
│   ├── routes/          # API routes
│   └── middleware/      # Auth middleware
│
├── frontend/src/
│   ├── components/      # React components
│   ├── pages/           # Page components
│   ├── services/        # API client
│   └── styles/          # CSS
│
└── shared/types/        # Shared types
```

## Useful Commands

### Backend
```bash
# Development with hot reload
npm run dev

# Build TypeScript
npm run build

# Run production
npm start

# Lint code
npm run lint

# Format code
npm run format
```

### Frontend
```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

### Database
```bash
# Connect to database
psql dev_second_brain

# Backup database
pg_dump dev_second_brain > backup.sql

# Restore database
psql dev_second_brain < backup.sql

# Drop and recreate
dropdb dev_second_brain && createdb dev_second_brain
```

## Testing the Application

1. **Login Flow**
   - Visit `http://localhost:5173`
   - Click "Connect with GitHub"
   - Authorize application
   - Redirected to dashboard

2. **Sync Repositories**
   - Click "Sync Repos" button
   - Wait for repositories to load
   - Select a repository

3. **Generate Digest**
   - Click "Generate Digest Now"
   - Wait for processing (may take 30-60 seconds)
   - View generated digest

4. **Explain Commit**
   - Expand a digest
   - Click "Explain" on any commit
   - View AI-generated explanation

## Performance Tips

- **Database**: Add indexes for frequently queried columns
- **Redis**: Use for caching GitHub API responses
- **Frontend**: Lazy load components
- **API**: Implement rate limiting
- **Background Jobs**: Monitor queue length

## Security Checklist

- ✅ Environment variables not committed
- ✅ JWT tokens expire after 7 days
- ✅ GitHub access tokens encrypted
- ✅ CORS configured for frontend URL
- ✅ SQL injection prevented (parameterized queries)
- ✅ XSS protection (React escapes by default)

## Monitoring

### Backend Logs
- API requests
- Database queries
- Background job status
- LLM API calls
- Errors and warnings

### Frontend Console
- API responses
- React errors
- Network requests

## Resources

- [GitHub API Docs](https://docs.github.com/en/rest)
- [OpenAI API Docs](https://platform.openai.com/docs)
- [React Query Docs](https://tanstack.com/query/latest)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [Bull Queue Docs](https://github.com/OptimalBits/bull)

## Support

- 📖 [Full Documentation](README.md)
- 🔧 [Development Workflow](.agent/workflows/dev-workflow.md)
- 🤝 [Contributing Guide](CONTRIBUTING.md)
- 📊 [Project Summary](PROJECT_SUMMARY.md)

---

**Happy coding! 🧠✨**
