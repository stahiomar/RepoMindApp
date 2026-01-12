# Contributing to RepoMind

Thank you for your interest in contributing to RepoMind! This document provides guidelines and instructions for contributing.

## 🎯 Project Vision

RepoMind aims to be the ultimate "second brain" for developers, helping them:
- Never forget what they built
- Understand their development journey
- Generate insights from their work
- Save time on documentation and standups

## 🛠️ Development Setup

See [Development Workflow](.agent/workflows/dev-workflow.md) for detailed setup instructions.

Quick start:
```bash
./setup.sh
```

## 📝 Code Style

### TypeScript

- Use TypeScript strict mode
- Prefer interfaces over types for object shapes
- Use meaningful variable names
- Add JSDoc comments for public APIs

### React

- Use functional components with hooks
- Keep components small and focused
- Use TypeScript for props
- Follow the component structure in `frontend/src/components`

### Backend

- Follow RESTful API conventions
- Use async/await over promises
- Handle errors properly
- Add logging for debugging

## 🧪 Testing

(Coming soon - we'll add testing guidelines as we implement tests)

## 📦 Commit Messages

Follow conventional commits:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

Examples:
```
feat: add release notes generator
fix: handle empty digest gracefully
docs: update README with deployment instructions
```

## 🔀 Pull Request Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Make your changes
4. Commit with conventional commit messages
5. Push to your fork
6. Open a Pull Request

### PR Guidelines

- Provide a clear description of the changes
- Reference any related issues
- Include screenshots for UI changes
- Ensure the code builds without errors
- Update documentation if needed

## 🐛 Bug Reports

When reporting bugs, please include:

- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots if applicable
- Error messages and logs

## 💡 Feature Requests

We welcome feature requests! Please:

- Check if the feature already exists or is planned
- Provide a clear use case
- Explain how it aligns with the project vision
- Be open to discussion and feedback

## 🎨 Design Guidelines

RepoMind follows modern web design principles:

- **Dark theme** - Primary UI color scheme
- **Glassmorphism** - Frosted glass effects
- **Smooth animations** - Delightful micro-interactions
- **Responsive** - Mobile-first approach
- **Accessible** - WCAG AA compliance

## 📚 Documentation

Good documentation is crucial. When contributing:

- Update README.md for user-facing changes
- Update workflow docs for developer changes
- Add inline comments for complex logic
- Update API documentation for endpoint changes

## 🤝 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Provide constructive feedback
- Focus on what's best for the project

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

## ❓ Questions?

Feel free to:
- Open an issue for questions
- Start a discussion
- Reach out to maintainers

Thank you for making RepoMind better! 🎉
