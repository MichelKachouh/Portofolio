# Design

World: a clean, professional one-page résumé site. Plain words, generous space, one confident accent colour. No test-report or ticket metaphor.

## Color
Crimson and white, with a dark theme in black and crimson. A toggle in the top bar switches them; the first visit follows the device setting and the choice is saved.
- Light: ground `#fff8f8`, cards `#ffffff`, ink `#1c0f13`, muted `#6a565c`, crimson `--accent #b3122f` (also the button fill).
- Dark: ground `#0a0809`, cards `#141011`, ink `#f6eeef`, muted `#a6959a`, text crimson `--accent #ff4d6a`, button fill `#c8102e` with white text.
- Green only for "Live" and sent states, red only for form errors. All colours are CSS variables in `:root` and `:root[data-theme="dark"]`; the 3D scene reads `--accent` and updates on toggle.

## Type
Schibsted Grotesk (self-hosted, `assets/fonts`) for everything. Name 800 weight, tracking -0.035em; body 17px / 1.6.

## Components
- Buttons: crimson primary, outlined ghost, 48px high (40px in the top bar).
- Fact cards: white, 16px radius, big number plus one plain sentence.
- Job rows: date column left, role and bullets right, hairline dividers.
- Project cards: white, 16px radius, status tag (Live / Demo on request / Code on GitHub), stack line, one link.
- Form: white card, errors shown under each empty field.

## Motion
The 3D hero is the only motion: a slow-turning network of connected points that follows the pointer. Static under reduced motion. Cards lift 2px on hover. Theme change swaps colours instantly.

## Layout
Sticky top bar with Resume button. Hero: name, role, one-paragraph summary, Download resume and Contact buttons on the left; 3D network on the right (below the text on phones). Then three fact cards, Experience, Projects, Skills and education, Contact form. Single column under 900px.
