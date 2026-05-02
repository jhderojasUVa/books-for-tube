# DevContainer Setup Guide

## Quick Start

### 1. Install Required Software

**Docker Desktop:**
- Download: https://www.docker.com/products/docker-desktop
- Install and make sure it's running (look for Docker icon in system tray)

**VS Code Extension:**
- Open VS Code
- Press `Ctrl+Shift+X` (or `Cmd+Shift+X` on Mac)
- Search for: **"Dev Containers"**
- Install: **"Dev Containers"** by Microsoft
- Extension ID: `ms-vscode-remote.remote-containers`

### 2. Open in DevContainer

After installing the extension, you have 3 options:

**Option A: Popup Notification**
- When you open this folder, VS Code will show:
  ```
  "Folder contains a Dev Container configuration file"
  [Reopen in Container]
  ```
- Click **"Reopen in Container"**

**Option B: Command Palette**
- Press `F1` or `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`)
- Type: `Dev Containers: Reopen in Container`
- Press Enter

**Option C: Status Bar**
- Look for the green icon in bottom-left corner: `><`
- Click it
- Select **"Reopen in Container"**

### 3. Wait for Setup

The first time will take a few minutes:
- ⬇️ Downloading Node.js 20 Docker image
- 📦 Running `npm install` automatically
- 🔧 Installing VS Code extensions (ESLint, Copilot)

### 4. Start Developing

Once inside the container:
```bash
# Create environment file
cp .env.example .env.local

# Add your Google Maps API key to .env.local
# Then start dev server
npm run dev
```

Visit: http://localhost:3000

## Troubleshooting

### "Cannot connect to Docker"
- Make sure Docker Desktop is running
- Check Docker Desktop settings → Resources → WSL Integration (Windows)

### "Port 3000 already in use"
- Stop any running Next.js dev servers
- Or change the port in package.json

### Extension not showing option
1. Check if "Dev Containers" extension is installed and enabled
2. Reload VS Code window (Cmd/Ctrl + R)
3. Check if `.devcontainer/devcontainer.json` exists

### Container fails to build
- Check Docker Desktop has enough resources (4GB+ RAM recommended)
- Try: Command Palette → "Dev Containers: Rebuild Container"

## What's Included

This devcontainer provides:
- ✅ Node.js 20 (TypeScript ready)
- ✅ All npm dependencies pre-installed
- ✅ Port 3000 forwarded (Next.js dev server)
- ✅ ESLint extension
- ✅ GitHub Copilot extensions
- ✅ Runs as `node` user (non-root)

## Useful Commands Inside Container

```bash
# Development
npm run dev          # Start Next.js dev server

# Testing
npm test            # Run tests in watch mode
npm run test:run    # Run tests once
npm run test:e2e    # Run E2E tests

# Build
npm run build       # Production build
npm start           # Start production server

# Linting
npm run lint        # Run ESLint
```

## Exit DevContainer

To exit and return to local environment:
- Command Palette (`F1`) → "Dev Containers: Reopen Folder Locally"
- Or close VS Code and reopen normally
