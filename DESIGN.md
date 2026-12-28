# Design system

Direction: "Night lights". Warm brown-black and coral, taken from Ibrahim's portrait (city lights at night).
Values live in `src/app/globals.css`. See everything at `/style-guide` while running `npm run dev`.

| Token | Use |
|---|---|
| background / surface / raised | page / bands and cards / secondary buttons and hover |
| foreground / muted | main text / secondary text |
| border / control | decorative lines / input outlines |
| primary + on-primary | main action and the text on it |
| accent | highlighted text, links, focus ring |
| success / danger | form and status messages |
| cream, sand, copper, brick, ink, night | fixed colors for the 3D cards, project frames and footer |

- Theme: the site is dark until the visitor picks light. `data-theme` can also be set on one section:
  the opening and the footer stay `dark`, and `Section tone="sand"` uses the warm block.
- Type: Outfit for everything, headings in medium weight.
  Sizes: `text-display`, `text-heading`, `text-subheading`, `text-title`, `text-lead`, `text-body`, `text-small`.
- Radius: buttons are fully round, `rounded-control` for inputs, `rounded-card` for cards.
- Tailwind's default colors, text sizes and radii are switched off. Use the tokens.
- Layout: design for phones first, then `md:` and `lg:`. Use `Container` and `Section` for width and spacing.
- 3D cards: `src/components/stack/layer-cards.js` turns the cards towards the mouse, with CSS only.
  `src/lib/stack-layers.js` holds the text. The skill levels come from the database.
- Projects: `ProjectCard` puts the picture left and right in turn. `ProjectLinks` shows "Live site" and
  "GitHub" for the links that are filled in. Pictures stand up and turn with `Tilt`.
- Background: `SkillBackground` moves the logos of known skills behind every public page. A new logo is
  one entry in `src/lib/skill-logos.js`.
- Headings: `AnimatedText` turns the letters into place. `Section` already uses it.
- Motion: use `Reveal`, or `m` from `framer-motion/m`. `motion.*` throws an error by design.
