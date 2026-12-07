# LookAtMe

Abhiram Yanamandra's portfolio. One site with two sides, software and hardware, built with Next.js.

| Software side | Hardware side |
| --- | --- |
| ![Software hero: the name over a night sky](lookatme/docs/screenshots/software-hero.jpg) | ![Hardware hero: the name over a star chart](lookatme/docs/screenshots/hardware-hero.jpg) |
| ![The wya project on the software stage](lookatme/docs/screenshots/software-projects.jpg) | ![The macropad on a drawing sheet](lookatme/docs/screenshots/hardware-projects.jpg) |

<p>
  <img src="lookatme/docs/screenshots/phone-hero.jpg" width="260" alt="The hero on a phone">
  <img src="lookatme/docs/screenshots/phone-projects.jpg" width="260" alt="A project card on a phone">
</p>

## What is on the site

- **Two sides.** A switch in the navigation changes the theme and which projects lead.
- **A real sky.** The hero draws the stars over Sydney at the current time. Drag to wind time.
- **Featured projects.** Three per side. On desktop they take turns on a pinned stage. On a phone they are cards that slide in as you scroll.
- **Every project in one table**, and a case study for each, many with working demos.
- **A lap timer.** On desktop, a racing line follows your scroll and times each section. The time stays in your browser.
- **Background.** About, a map by year, experience, education and off hours.

## Run it

Node 24 is what CI uses.

```bash
cd lookatme
npm install
npm run dev     # http://localhost:3000
npm run check   # content validation, lint, tests and build
```

## Built with

Next.js 15 (App Router), React 19, JavaScript, MDX for content, hand-written CSS with Tailwind 3, Lenis for scrolling and three.js for the macropad model. Deployed on Vercel.

## Documentation

| File | What it covers |
| --- | --- |
| [lookatme/README.md](lookatme/README.md) | How the code is laid out and how to edit content |
| [lookatme/DESIGN.md](lookatme/DESIGN.md) | Colours, type, layout and motion |
| [lookatme/PRODUCT.md](lookatme/PRODUCT.md) | Who the site is for and the rules its content follows |
| [AGENTS.md](AGENTS.md) | How work is planned, reviewed and merged |

## Licence

[MIT](LICENSE). Bundled fonts carry their own licences in `lookatme/src/fonts/`.
