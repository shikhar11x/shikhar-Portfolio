# Shikhar Bajpai — Developer Portfolio

A responsive personal portfolio built with React and Vite. It showcases Shikhar's mobile and web projects, experience, skills, and approach to building products.

**Portfolio:** [shikhar-xi.me](https://www.shikhar-xi.me/)

## Features

- Responsive layouts for mobile, tablet, and desktop
- Animated sections and smooth scrolling
- Interactive project explorer with project filters and screenshots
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
| `npm run build` | Create the production build in `dist/` |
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

Update `src/data/personalInfo.js` to edit the profile and contact links, and `src/data/portfolioProjects.js` to update featured projects. Place or replace project screenshots under `preview/`.

## Deployment

The project is configured for Vercel. The `vercel.json` settings use `npm run build` and publish the generated `dist/` directory.
