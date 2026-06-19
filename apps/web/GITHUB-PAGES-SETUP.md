# GitHub Pages Setup for GH-300 Kahoot Game

## Quick Start

The `gh300-kahoot.html` file is a complete, self-contained web app that can be deployed to GitHub Pages or run locally.

### Option 1: Deploy to GitHub Pages (Recommended)

1. **Add the file to your repository:**
   ```bash
   # Copy gh300-kahoot.html to the repo root or a docs/ folder
   cp gh300-kahoot.html /path/to/gh300-copilot-mastery/
   ```

2. **Enable GitHub Pages:**
   - Go to your repository settings: https://github.com/customer-success-microsoft/gh300-copilot-mastery/settings/pages
   - Under "Source," select **Deploy from a branch**
   - Choose **main** branch and **/root** folder
   - Click **Save**

3. **Access the game:**
   - Wait 1-2 minutes for the site to build
   - Visit: `https://customer-success-microsoft.github.io/gh300-copilot-mastery/gh300-kahoot.html`

### Option 2: Run Locally

Simply open `gh300-kahoot.html` in any modern web browser:
```bash
open gh300-kahoot.html
```

## Features

- ✨ **15 Questions** spanning all 7 weeks of GH-300 content
- 🎮 **Retro Game Show** design with vibrant, responsive UI
- ⏱️ **30-second timer** per question with visual feedback
- 🏆 **Score tracking** with performance badges
- 🎨 **Dark/Light theme** support (respects system preference)
- 📱 **Fully responsive** (desktop, tablet, mobile)
- 🚀 **Self-contained** (no external dependencies)

## How to Customize

To add more questions or customize the quiz, you'll need to rebuild from source:

```bash
# Navigate to the development directory
cd gh300-kahoot-game

# Edit questions in src/App.tsx (around line 13)
# Run development server to test
pnpm dev

# Rebuild the bundled HTML
bash ../scripts/bundle-artifact.sh

# New bundle.html is ready to deploy
```

## Questions & Domains

The quiz covers all January 2026 GH-300 exam domains:

1. **Use GitHub Copilot features** (25-30%)
2. **Use GitHub Copilot responsibly** (15-20%)
3. **Understand GitHub Copilot data & architecture** (10-15%)
4. **Apply prompt engineering & context crafting** (10-15%)
5. **Improve developer productivity with Copilot** (10-15%)
6. **Configure privacy, content exclusions, and safeguards** (10-15%)

## Technical Details

- **Built with:** React 19 + TypeScript + Vite
- **Styled with:** Tailwind CSS + custom Clawpilot theme
- **Bundle size:** ~280KB (single HTML file)
- **Compatibility:** All modern browsers (Chrome, Firefox, Safari, Edge)

## License

Part of the GH-300 Copilot Mastery course materials.
