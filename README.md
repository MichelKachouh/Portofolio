# Michel Kachouh: Portfolio

A responsive, accessible one-page portfolio for a QA and software engineering internship search, shown as a small desktop with a Three.js wallpaper, light and dark themes, and a Formspree contact form.

**Live site: [my-101.netlify.app](https://my-101.netlify.app)**

![Portfolio preview](docs/preview.png)

## Highlights

- Experience, projects and skills on one page, with a downloadable PDF resume
- A desktop of draggable windows on large screens, and a plain page on phones
- A Three.js network wallpaper, still under reduced motion
- Light and dark themes, following the system setting and remembering the choice
- Contact form with inline validation, sent through Formspree
- Plain HTML, CSS and JavaScript: no framework and no build step

## Tech stack

HTML5 · CSS3 · JavaScript · Three.js · Formspree · self-hosted Schibsted Grotesk

## Run it locally

No install is needed. Serve the folder with any static server, because the page loads ES modules and fonts:

```bash
git clone https://github.com/MichelKachouh/Portofolio.git
cd Portofolio
python -m http.server 8000
```

Then open http://localhost:8000.

## Project structure

```text
Portofolio/
├── assets/fonts/          Self-hosted Schibsted Grotesk (woff2)
├── index.html             Page content and structure
├── styles.css             Layout, themes and responsive rules
├── script.js              Theme toggle and contact form
├── wallpaper.js          The network wallpaper
├── favicon.svg
└── Michel-Kachouh-Resume.pdf
```

## Projects featured on the site

- [Culina](https://github.com/MichelKachouh/culina-recipes): accessible recipe app ([live demo](https://culina-recipes.netlify.app))
- [Clausewise](https://github.com/MichelKachouh/clausewise): contract Q&A assistant
- [Open PDF Studio](https://github.com/MichelKachouh/open-pdf-studio): open-source desktop PDF editor
- [Ultron](https://github.com/MichelKachouh/Ultron): desktop AI assistant
- [Urban Trail](https://github.com/MichelKachouh/Urban-Trail): 3D parkour platformer in Godot 4

## License

Released under the [MIT License](LICENSE). The resume PDF and personal details are not covered by the license.

## Contact

Use the contact form on the site, or reach out on [LinkedIn](https://www.linkedin.com/in/michel-kachouh/).
