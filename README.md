# Books for Tube 📚🚇

![Tests](https://github.com/YOUR_USERNAME/books-for-tube/workflows/Test%20and%20Build/badge.svg)
![Coverage](https://img.shields.io/badge/coverage-99.17%25-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.2-black)

Find the perfect short story for your public transport journey! This Next.js application uses Google Maps to calculate your travel time and suggests downloadable stories that match your journey duration.

## Features

- 🗺️ **GPS Integration** - Use your current location or search for any address
- 🚌 **Public Transport Routes** - Get accurate transit times via Google Maps API
- 📖 **Story Suggestions** - Automatically matched stories based on journey duration
- ⬇️ **Download Stories** - Save stories as markdown files for offline reading
- 📱 **Responsive Design** - Works beautifully on mobile and desktop
- ⚡ **Next.js 16** - Built with the latest App Router and TypeScript
- 🧪 **Comprehensive Testing** - 76 tests with 99% coverage + E2E tests
- 🚀 **CI/CD Pipeline** - Automated testing and deployment gates

## Getting Started

### Prerequisites

- Node.js 20 or higher
- Google Maps API key with Directions API enabled
- **Optional:** Docker Desktop (for devcontainer development)

### Option 1: Local Development

#### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd books-for-tube
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the root directory:
```bash
cp .env.example .env.local
```

4. Add your Google Maps API key to `.env.local`:
```
GOOGLE_MAPS_API_KEY=your_api_key_here
```

5. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Option 2: DevContainer (VS Code)

For a consistent development environment with all dependencies pre-configured:

#### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop) (must be running)
- [VS Code](https://code.visualstudio.com/)
- [Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)

#### Steps
1. Open the project folder in VS Code
2. VS Code should detect the devcontainer and show a prompt:
   - Click **"Reopen in Container"**
3. Or manually:
   - Press `F1` or `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`)
   - Type: "Dev Containers: Reopen in Container"
   - Press Enter

The container will automatically:
- Use Node.js 20
- Install npm dependencies
- Forward port 3000
- Install ESLint and GitHub Copilot extensions

**Inside the container:**
```bash
# Create your .env.local file
cp .env.example .env.local
# Add your Google Maps API key to .env.local

# Start development
npm run dev
```

### Get a Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Directions API**
4. Create credentials (API Key)
5. Restrict the API key to your domain (recommended for production)

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines on:
- Development setup and environment
- Project structure and conventions
- How to add new features (stories, API routes, components)
- Code style and best practices
- Testing guidelines
- Pull request process

**Quick Start for Contributors:**
```bash
# Fork and clone
git clone https://github.com/YOUR_USERNAME/books-for-tube.git
cd books-for-tube

# Install and run
npm install
cp .env.example .env.local
# Add your Google Maps API key to .env.local
npm run dev
```

## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Tests

The project has comprehensive test coverage with Vitest and Playwright:

```bash
# Run all unit and integration tests
npm test

# Run tests once (CI mode)
npm run test:run

# Generate coverage report
npm run test:coverage

# Run tests with visual UI
npm run test:ui

# First-time E2E setup (install browsers)
./scripts/setup-e2e.sh
# or manually: npx playwright install

# Run E2E tests with Playwright
npm run test:e2e

# Run E2E tests with UI mode
npm run test:e2e:ui

# Debug E2E tests
npm run test:e2e:debug
```

**Note:** E2E tests require Playwright browsers to be installed first. Run `./scripts/setup-e2e.sh` or `npx playwright install` before running E2E tests for the first time.

**Test Coverage:**
- ✅ 76 unit and integration tests
- ✅ 99.17% statement coverage
- ✅ E2E tests across Chromium, Firefox, WebKit
- ✅ Mobile and tablet viewport testing

### Build for Production

```bash
npm run build
npm start
```

## AWS Deployment

This project includes Terraform configuration for deploying to AWS Amplify with **automated test gates** to prevent broken deployments.

### Deployment Pipeline

**GitHub Actions CI/CD:**
1. ✅ Runs Vitest unit & integration tests (76 tests)
2. ✅ Runs Playwright E2E tests (multi-browser)
3. ✅ Generates coverage reports
4. ✅ Builds Next.js application
5. ⚠️ **Deployment BLOCKED if tests fail**

**AWS Amplify Deployment:**
1. Tests run again in Amplify build environment
2. Build only proceeds if all tests pass
3. Automatic deployment on successful build

### Quick Deployment

1. **Prerequisites:**
   - AWS account with Amplify permissions
   - Terraform installed (>= 1.0)
   - GitHub repository with code pushed
   - GitHub Personal Access Token

2. **Configure:**
   ```bash
   cd terraform
   cp terraform.tfvars.example terraform.tfvars
   # Edit terraform.tfvars with your values
   ```

3. **Deploy:**
   ```bash
   terraform init
   terraform plan
   terraform apply
   ```

4. **Access your app:**
   - Terraform will output your Amplify URL
   - Typically: `https://main.{app-id}.amplifyapp.com`

📚 **Full deployment guide:** See [terraform/DEPLOYMENT.md](terraform/DEPLOYMENT.md)

### Infrastructure

- **Hosting:** AWS Amplify (managed Next.js hosting)
- **IaC:** Terraform
- **Auto-deploy:** Enabled on push to main branch
- **Environment:** Production variables via Amplify
- **Secrets:** API keys stored in AWS SSM Parameter Store

## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
books-for-tube/
├── app/
│   ├── api/
│   │   ├── stories/        # API for fetching stories
│   │   └── transit/        # API for Google Maps integration
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main home page
│   └── globals.css         # Global styles
├── content/
│   └── stories/            # Markdown story files
│       ├── the-lost-umbrella.md (5 min)
│       ├── the-algorithm-of-us.md (10 min)
│       └── the-lighthouse-keepers-secret.md (20 min)
├── lib/
│   ├── stories.ts          # Story parsing and filtering utilities
│   └── googleMaps.ts       # Google Maps API client
├── .devcontainer/          # VS Code dev container configuration
└── package.json
```

## Adding New Stories

1. Create a new markdown file in `content/stories/`
2. Add frontmatter with story metadata:

```markdown
---
title: "Your Story Title"
author: "Author Name"
readingTimeMinutes: 15
---

Your story content here...
```

3. The story will automatically appear in suggestions for matching journey durations

## Story Reading Time Guidelines

- **5 minutes**: ~1,000 words
- **10 minutes**: ~2,000 words
- **20 minutes**: ~4,000 words

Average reading speed: 200 words per minute

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **APIs**: Google Maps Directions API
- **Content**: Markdown with gray-matter

## Development Container

This project includes a dev container configuration for VS Code. To use it:

1. Install the **Remote - Containers** extension
2. Open the project in VS Code
3. Click "Reopen in Container" when prompted

## License

ISC

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

## Future Enhancements

- User accounts and reading history
- Story bookmarking
- Custom story uploads
- Offline mode with service workers
- Multiple language support
- Audio narration option

---

Made with ❤️ for commuters who love to read
