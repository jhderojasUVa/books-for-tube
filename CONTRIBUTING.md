# Contributing to Books for Tube 🤝

Thank you for your interest in contributing to Books for Tube! This guide will help you get started with development and understand our workflow.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Adding New Features](#adding-new-features)
- [Code Style & Conventions](#code-style--conventions)
- [Testing Guidelines](#testing-guidelines)
- [Submitting Contributions](#submitting-contributions)
- [Deployment](#deployment)

## Getting Started

### Prerequisites

- **Node.js** 20 or higher
- **npm** (comes with Node.js)
- **Git** for version control
- **VS Code** (recommended) with extensions:
  - GitHub Copilot
  - ESLint
  - Prettier
  - Remote - Containers (for dev container)
- **Google Maps API Key** (for local development)

### First-Time Setup

1. **Fork and Clone**
   ```bash
   # Fork the repository on GitHub first
   git clone https://github.com/YOUR_USERNAME/books-for-tube.git
   cd books-for-tube
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Set Up Environment Variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local and add your Google Maps API key
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Open in Browser**
   - Navigate to [http://localhost:3000](http://localhost:3000)
   - Test the location search and story suggestion features

### Using the Dev Container (Recommended)

For a consistent development environment:

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop)
2. Install VS Code extension: **Remote - Containers**
3. Open the project in VS Code
4. Click "Reopen in Container" when prompted
5. Wait for container to build (first time takes 5-10 minutes)
6. All dependencies will be pre-installed

## Development Setup

### Environment Variables

Create `.env.local` with:

```bash
# Required
GOOGLE_MAPS_API_KEY=your_api_key_here

# Optional (development)
NODE_ENV=development
```

**Getting a Google Maps API Key:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Directions API**
4. Create credentials → API Key
5. For local development, no restrictions needed

### Project Scripts

```bash
npm run dev      # Start development server (port 3000)
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Project Structure

```
books-for-tube/
├── app/                       # Next.js App Router
│   ├── page.tsx              # Home page (main UI)
│   ├── layout.tsx            # Root layout
│   ├── globals.css           # Global styles
│   └── api/                  # API routes
│       ├── transit/          # Google Maps transit API
│       │   └── route.ts
│       └── stories/          # Stories fetching API
│           └── route.ts
├── lib/                       # Utilities & helpers
│   ├── stories.ts            # Story parsing utilities
│   └── googleMaps.ts         # Google Maps client
├── content/                   # Content (markdown stories)
│   └── stories/              # Story files
│       ├── story-name.md
│       └── ...
├── terraform/                 # AWS deployment IaC
├── .devcontainer/            # Dev container config
├── .github/                   # GitHub configs
│   ├── agents/               # Custom Copilot agents
│   └── copilot-instructions.md
├── public/                    # Static assets
├── next.config.ts            # Next.js configuration
├── tsconfig.json             # TypeScript configuration
└── tailwind.config.js        # Tailwind CSS config
```

## Development Workflow

### 1. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

Branch naming conventions:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Adding tests

### 2. Make Changes

Follow the [Code Style & Conventions](#code-style--conventions) below.

### 3. Test Locally

```bash
# Start dev server
npm run dev

# Build to check for errors
npm run build

# Run linter
npm run lint
```

### 4. Commit Changes

Use descriptive commit messages:

```bash
git add .
git commit -m "feat: add story preview modal"
git commit -m "fix: resolve GPS permission error"
git commit -m "docs: update contribution guide"
```

**Commit message format:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Code style (formatting)
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

### 5. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Adding New Features

### Adding a New Story

1. **Create the Story File**
   
   Create a new markdown file in `content/stories/`:
   
   ```markdown
   ---
   title: "Your Story Title"
   author: "Your Name"
   readingTimeMinutes: 15
   ---
   
   Your story content starts here...
   
   (Write approximately 200 words per minute)
   ```

2. **Calculate Reading Time**
   - 5 minutes: ~1,000 words
   - 10 minutes: ~2,000 words
   - 15 minutes: ~3,000 words
   - 20 minutes: ~4,000 words

3. **Test the Story**
   ```bash
   npm run dev
   # Search for a journey matching your story duration
   # Verify the story appears in suggestions
   ```

4. **Story Guidelines**
   - Keep it engaging and suitable for commuters
   - Use clear language and formatting
   - Include paragraph breaks for readability
   - Test that frontmatter is valid YAML

### Adding a New API Route

Example: Adding a favorites API

1. **Create Route File**
   ```typescript
   // app/api/favorites/route.ts
   import { NextRequest, NextResponse } from 'next/server';
   
   export async function GET(request: NextRequest) {
     try {
       // Your logic here
       return NextResponse.json({ data: [] });
     } catch (error) {
       return NextResponse.json(
         { error: 'Failed to fetch favorites' },
         { status: 500 }
       );
     }
   }
   ```

2. **Follow API Patterns**
   - Use TypeScript types
   - Return consistent error format
   - Handle errors gracefully
   - Add proper HTTP status codes

3. **Test the API**
   ```bash
   curl http://localhost:3000/api/favorites
   ```

### Adding a New UI Component

1. **Create Component**
   ```typescript
   // components/StoryCard.tsx
   interface StoryCardProps {
     title: string;
     author: string;
     readingTime: number;
   }
   
   export function StoryCard({ title, author, readingTime }: StoryCardProps) {
     return (
       <div className="p-4 border rounded-lg">
         <h3 className="text-xl font-bold">{title}</h3>
         <p className="text-gray-600">by {author}</p>
         <span className="text-sm">{readingTime} min</span>
       </div>
     );
   }
   ```

2. **Use the Component**
   ```typescript
   import { StoryCard } from '@/components/StoryCard';
   
   <StoryCard 
     title={story.title}
     author={story.author}
     readingTime={story.readingTimeMinutes}
   />
   ```

### Modifying the Home Page

The main UI is in `app/page.tsx`. Key sections:

- **Location Input** (lines ~100-150)
- **Journey Display** (lines ~180-220)
- **Story Suggestions** (lines ~230-280)
- **Preview Modal** (lines ~290-340)

Follow the existing patterns for state management and styling.

## Code Style & Conventions

### TypeScript

- **Always use TypeScript** for new files
- Define interfaces for all props and data structures
- Use `type` for unions, `interface` for objects
- Avoid `any` - use proper types or `unknown`

Example:
```typescript
interface Story {
  slug: string;
  title: string;
  author: string;
  readingTimeMinutes: number;
  content: string;
}
```

### React Components

- **Functional components** with hooks
- Use `'use client'` only when necessary (client-side features)
- Server components by default
- Descriptive component names (PascalCase)

Example:
```typescript
export function LocationInput({ value, onChange }: LocationInputProps) {
  // Component logic
}
```

### Styling

- **Tailwind CSS** for styling
- Use utility classes directly in JSX
- Responsive design: mobile-first approach
- Use Tailwind's built-in colors and spacing

Example:
```tsx
<button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
  Click me
</button>
```

### File Organization

- **Components**: Create in `components/` directory
- **Utilities**: Add to `lib/` directory
- **Types**: Define in the same file or `types/` directory
- **API Routes**: Keep in `app/api/` structure

### Naming Conventions

- **Files**: kebab-case (`story-card.tsx`)
- **Components**: PascalCase (`StoryCard`)
- **Functions**: camelCase (`getStoryBySlug`)
- **Constants**: UPPER_SNAKE_CASE (`DEFAULT_TOLERANCE`)
- **Interfaces**: PascalCase (`StoryCardProps`)

### Code Comments

- Write self-documenting code when possible
- Add comments for complex logic
- Document utility functions with JSDoc

Example:
```typescript
/**
 * Fetches stories matching the specified duration.
 * @param targetMinutes - Target reading duration in minutes
 * @param tolerance - Acceptable variance in minutes (default: 3)
 * @returns Array of matching stories
 */
export function getStoriesByDuration(
  targetMinutes: number,
  tolerance: number = 3
): Story[] {
  // Implementation
}
```

## Testing Guidelines

## Testing Guidelines

### Running Tests

The project uses **Vitest** for unit/integration tests and **Playwright** for E2E tests.

```bash
# Run all unit and integration tests
npm test

# Run tests once (CI mode)
npm run test:run

# Generate coverage report
npm run test:coverage

# Open visual test UI
npm run test:ui

# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui

# Debug E2E tests
npm run test:e2e:debug
```

### Writing Tests

**Unit Tests (TDD):**
- Place in `test/unit/`
- Test utilities and helper functions
- Mock file system and external APIs
- Aim for 100% coverage

**Integration Tests (TDD):**
- Place in `test/integration/`
- Test API routes end-to-end
- Mock external services
- Test error handling

**Component Tests (BDD):**
- Place in `test/components/`
- Test user interactions
- Use React Testing Library
- Write scenario-based tests

**E2E Tests:**
- Place in `test/e2e/`
- Test complete user journeys
- Mock API responses
- Test on multiple browsers

### Test Coverage

Current coverage (as of last update):
- **99.17%** statement coverage
- **88.05%** branch coverage
- **96.42%** function coverage
- **76 tests** passing

### Manual Testing Checklist

Before submitting a PR, test:

- ✅ **Location Input**
  - Manual text entry works
  - GPS button requests permission
  - GPS populates origin correctly
  
- ✅ **Journey Calculation**
  - Valid locations return duration
  - Invalid locations show error
  - Loading states display correctly
  
- ✅ **Story Suggestions**
  - Stories match journey duration
  - Preview modal works
  - Download button downloads file
  
- ✅ **Responsive Design**
  - Test on mobile viewport (Chrome DevTools)
  - Test on tablet viewport
  - Test on desktop
  
- ✅ **Error Handling**
  - Network errors display message
  - Form validation works
  - API errors don't crash the app

### Build Testing

Always test the production build:

```bash
npm run build
npm start
```

Verify:
- No TypeScript errors
- No build warnings
- App runs correctly in production mode

### Cross-Browser Testing

Test in:
- Chrome (primary)
- Firefox
- Safari (if on macOS)
- Edge

## Submitting Contributions

### Pull Request Process

1. **Update Documentation**
   - Update README.md if needed
   - Add comments to complex code
   - Update this CONTRIBUTING.md if adding new patterns

2. **Create Pull Request**
   - Use descriptive title
   - Reference any related issues
   - Describe what changed and why
   - Include screenshots for UI changes

3. **PR Template**
   ```markdown
   ## Description
   Brief description of changes
   
   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Documentation update
   - [ ] Refactoring
   
   ## Testing Done
   - [ ] Tested locally
   - [ ] Tested production build
   - [ ] Tested on mobile
   
   ## Screenshots (if applicable)
   [Add screenshots here]
   ```

4. **Code Review**
   - Respond to feedback promptly
   - Make requested changes
   - Re-request review after updates

5. **Merge**
   - Squash commits when merging
   - Delete branch after merge

### What to Contribute

**Good First Issues:**
- Adding new stories
- Improving error messages
- UI polish (animations, transitions)
- Documentation improvements
- Bug fixes

**Larger Contributions:**
- New features (discuss in issue first)
- Performance improvements
- Accessibility enhancements
- Mobile app version
- New integrations

**Not Accepting:**
- Major architecture changes (discuss first)
- Breaking changes without migration path
- Features that conflict with project goals

## Deployment

### Deploying Your Changes

Changes are automatically deployed to AWS Amplify when merged to `main`:

1. PR is merged to `main`
2. GitHub triggers webhook
3. Amplify runs build
4. New version deployed (~5-10 minutes)

### Testing in Production

After deployment:
- Visit the Amplify URL
- Test your changes
- Monitor Amplify Console for errors

### Rollback

If something breaks:
1. Go to AWS Amplify Console
2. Find previous successful deployment
3. Click "Redeploy this version"

## Getting Help

### Resources

- **Documentation**: [README.md](./README.md)
- **Deployment Guide**: [terraform/DEPLOYMENT.md](./terraform/DEPLOYMENT.md)
- **Next.js Docs**: https://nextjs.org/docs
- **Tailwind CSS**: https://tailwindcss.com/docs

### Communication

- **GitHub Issues**: For bugs and feature requests
- **GitHub Discussions**: For questions and ideas
- **Pull Requests**: For code contributions

### Questions?

If you have questions:
1. Check existing issues and discussions
2. Search the documentation
3. Create a new issue with the "question" label

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Provide constructive feedback
- Focus on the code, not the person
- Follow GitHub's community guidelines

## License

By contributing, you agree that your contributions will be licensed under the ISC License.

---

Thank you for contributing to Books for Tube! 🚇📚

Happy coding! 🎉
