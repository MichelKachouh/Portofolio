# Design

World: a clean, professional one-page résumé site. Plain words, generous space, one confident accent colour. No test-report or ticket metaphor.

## Color
Light and warm, readable in daytime office light or on a phone.
- Ground `--bg #f6f5f1`, cards `--surface #ffffff`, ink `--ink #13151a`, secondary text `--muted #565c6b`, hairlines `--line #e4e2db`.
- One accent, indigo `--accent #2748d9` (soft tint `#e9edfd`), for the job title, buttons, links and bullets. Green `#1b7a4b` for "Live" and sent states, red `#b3261e` for form errors only.

## Type
Schibsted Grotesk (self-hosted, `assets/fonts`) for everything. Name 800 weight, tracking -0.035em; body 17px / 1.6.

## Components
- Buttons: accent primary, outlined ghost, 48px high (40px in the top bar).
- Fact cards: white, 16px radius, big number plus one plain sentence.
- Job rows: date column left, role and bullets right, hairline dividers.
- Project cards: white, 16px radius, status tag (Live / Demo on request / Code on GitHub), stack line, one link.
- Form: white card, errors shown under each empty field.

## Motion
The 3D hero is the only motion: a slow-turning network of connected points that follows the pointer. Static under reduced motion. Cards lift 2px on hover.

## Layout
Sticky top bar with Resume button. Hero: name, role, one-paragraph summary, Download resume and Contact buttons on the left; 3D network on the right (below the text on phones). Then three fact cards, Experience, Projects, Skills and education, Contact form. Single column under 900px.
