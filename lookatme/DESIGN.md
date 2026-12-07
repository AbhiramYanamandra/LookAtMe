# Design

The values live in `src/styles/theme.css`. This page explains them. If the two disagree, the code is right.

## Two sides

`<html data-side>` picks one. Software is the default.

| | Software | Hardware |
| --- | --- | --- |
| Idea | A night sky | A drawing sheet |
| Background `--bg` | `#0a0b0c` | `#e9e4da` with a 48px grid |
| Text `--fg` | `#e6e4df` | `#15120e` |
| Quiet text `--dim` | `#8d9196` | `#6b655c` |
| Amber text and lines `--accl` | `#f0a64b` | `#b8741f` |
| Amber fills `--acc` | `#f0a64b` | `#f0a64b` |
| Headings | Lowercase, tight tracking | Normal case |
| Corners | Round | Almost square |

Other tokens: `--line` for rules, `--panel` for surfaces, `--on` for text on amber, `--ph` for placeholders.

## Type

All fonts are bundled in `src/fonts/`.

- Geist for text, in light weights for headings.
- Geist Mono for labels and numbers.
- Instrument Serif italic for accents, mostly on the hardware side.
- Pacifico for the `ay.` mark only.

Praxis sentences and the word "I" keep their capitals, even where headings are lowercase.

## Layout

- Surfaces are flat. Use rules and space to separate things, not bordered boxes or gradients.
- The phone layout applies at 700px and below. `src/styles/phone.css` holds most of it.
- On phones: one-row navigation with a Menu button, no racing line or lap graph, project cards one at a time, justified paragraphs and tap areas of at least 44px.

## Motion

Timings are in `src/lib/motion.js` and `:root` in `src/app/globals.css`. A test keeps them equal. Scroll glide and settle values are in `src/lib/magnet.js`.

Everything respects `prefers-reduced-motion`.

## Writing

Plain first person. No em dashes in sentences. No numbers or results without a record behind them.
