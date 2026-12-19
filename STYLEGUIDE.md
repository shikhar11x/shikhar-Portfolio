# Portfolio style guide

## Tokens

`src/styles/tokens.css` is the source of truth for the dark-purple palette,
seven-step responsive type scale, spacing scale, two radii, and shared motion
values. Use the semantic color, type, spacing, radius, and motion variables
instead of introducing new literals.

## Shared UI

- `Section` owns section width and vertical rhythm.
- `SectionHeading` standardizes section titles.
- `Reveal` handles one-time, accessible scroll reveals and stagger.
- `Button`, `Tag`, `Card`, and `ListRow` provide shared interactive treatments.
- Use the global link underline treatment for text links.

New UI must use these tokens and shared components; no inline magic numbers.
Keep transitions to `transform` and `opacity`, and honor
`prefers-reduced-motion`.

The fixed values inside decorative phone and project-device mockups describe
their simulated screens rather than the site's UI scale. Keep their geometry
scoped to those mockups, while using palette tokens for their colors.

Run `npm run style:check` to catch literal colors, durations, and custom easing
values in application source. The HTML `theme-color` metadata keeps its
required literal color, matching the page background.
