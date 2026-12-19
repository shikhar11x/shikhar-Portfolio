# Shikhar Bajpai — Developer Portfolio

A responsive personal portfolio built with React and Vite. It showcases Shikhar's mobile and web projects, experience, skills, and approach to building products.

**Portfolio:** [shikhar-xi.me](https://www.shikhar-xi.me/)

## Features

- Responsive layouts for mobile, tablet, and desktop
- Animated sections and smooth scrolling
- Interactive project explorer with project filters and screenshots
- Six featured projects with the rest tucked into a collapsible list
- Live GitHub contribution stats and pinned repositories with saved fallbacks
- Prerendered page content, SEO metadata, and a no-JavaScript contact fallback
- Reduced-motion support
- Project details and links managed in source data files

## Tech stack

- React 19
- Vite
- Tailwind CSS 4
- GSAP
- Lenis
- Lucide React

## Getting started

Install [Node.js](https://nodejs.org/) and npm, then run:

```bash
npm install
npm run dev
```

Vite prints a local development URL in the terminal.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build and prerender the portfolio into `dist/` |
| `npm run preview` | Preview the production build locally |

## Project structure

```text
src/
  animations/    GSAP and smooth-scroll setup
  components/    Reusable UI and layout components
  data/          Portfolio content and project details
  hooks/         Shared React hooks
  sections/      Portfolio page sections
  styles/        Global styles
preview/         Project screenshots shown in the portfolio
```

Update `src/data/personalInfo.js` to edit the profile and contact links, `src/data/portfolioProjects.js` for projects, `src/data/pinnedRepositories.json` for GitHub fallback details, and `src/data/achievements.js` for optional achievements or testimonials. Place or replace project screenshots under `preview/`.

## Deployment

The project is configured for Vercel. `npm run build` creates and prerenders the site into `dist/`; the legacy `/react.html` URL redirects to `/`.

For live GitHub profile and repository updates, add a `GITHUB_TOKEN` environment
variable in Vercel and redeploy. Use a fine-grained token with read-only
metadata access to public repositories; never expose it with a `VITE_` prefix
or commit it. The site keeps the saved profile and repository details if live
GitHub access is unavailable.
