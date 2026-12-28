# Design system

Direction: deep navy and warm amber, taken from Ibrahim's portrait (navy hoodie, amber lights).
Values live in `src/app/globals.css`. See everything at `/style-guide` while running `npm run dev`.

| Token | Use |
|---|---|
| background / surface / raised | page / cards and inputs / hover fill |
| foreground / muted | main text / secondary text |
| border / control | decorative lines / input and button outlines |
| primary + on-primary | main action and the text on it |
| accent | highlighted text, links, focus ring |
| success / danger | form and status messages |

- Type: Bricolage Grotesque for headings, Geist for text.
  Sizes: `text-display`, `text-heading`, `text-subheading`, `text-title`, `text-lead`, `text-body`, `text-small`.
- Radius: `rounded-control` for buttons and inputs, `rounded-card` for cards.
- Tailwind's default colors, text sizes and radii are switched off. Use the tokens.
- Layout: design for phones first, then `md:` and `lg:`. Use `Container` and `Section` for width and spacing.
- 3D: the home page opens with a website that comes apart into interface, server and database while you
  scroll. `src/components/story/site-model.js` builds the shapes, `site-scene.js` moves them (`poses`), and
  `src/lib/stack-layers.js` holds the text. It uses the color tokens, so it follows the theme.
  Pictures of projects stand up and turn with `Tilt`.
- Background: `SkillBackground` moves the logos of known skills behind every public page. A new logo is
  one entry in `src/lib/skill-logos.js`.
- Headings: `AnimatedText` turns the letters into place. `Section` already uses it.
- Motion: use `Reveal`, or `m` from `framer-motion/m`. `motion.*` throws an error by design.
