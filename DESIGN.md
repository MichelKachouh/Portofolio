# Design

World: a dark engineering portfolio. A faint blueprint grid, one oversized name, numbered sections that read like chapters, and project case studies that show how each thing was checked. Plain words, real numbers, one crimson accent. No test-report or ticket metaphor.

## Color
Dark by default, with a light theme behind the toggle in the top bar. The choice is saved.
- Dark: ground `#0a0809`, cards `#141011`, ink `#f6eeef`, muted `#a6959a`, text crimson `--accent #ff4d6a`, button fill `#c8102e` with white text, grid lines `--grid` at about 5% crimson.
- Light: ground `#ffffff`, ink `#1c0f13`, muted `#6a565c`, `--accent #b3122f`.
- Green only for sent states, red only for form errors. All colours are CSS variables in `:root` and `:root[data-theme="dark"]`; the 3D scene reads `--accent` and updates on toggle.

## Type
Schibsted Grotesk (self-hosted, `assets/fonts`) for text, weight 800 for headings. System mono (`--mono`) for eyebrows, dates, section numbers and case-study labels. Name up to 9.5rem, tracking -0.05em, line-height 0.9. Body 17px / 1.6. Nothing functional under 12px.

## Components
- Section header: mono number, heading, then a rule that fades out to the right (`.block-head`).
- Hero card: Role, Company, Based in, in a frosted panel over the 3D scene.
- Stat cards: big number plus one plain sentence.
- About: two short paragraphs left, a hairline list right (Started, Studying, Languages, Looking for).
- Job rows: mono date left, role and square-bulleted list right.
- Skill cards: grouped, with pill chips. No ratings.
- Case studies (`.case`): number and title, one-line summary, chips and links on the left; What it does / My part / How I checked it rows on the right.
- Buttons: crimson primary, outlined ghost, 48px high (40px in the top bar).
- Form: dark card, errors shown under each empty field.

## Motion
The 3D hero is the only motion: a slow-turning network of points that follows the pointer, plus a thin orbit ring with one small body travelling on it. Static under reduced motion. The top bar underlines the section in view.

## Layout
Sticky top bar with Resume button. Hero: eyebrow, huge name, one-line tagline, intro, buttons, with the 3D scene behind the right side and the hero card at its lower right (stacked under the text on phones). Then three stats, 01 About, 02 Experience, 03 Projects, 04 Skills, 05 Contact. Case studies go to one column under 900px.
