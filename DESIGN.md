# Design

World: a passed test run. The portfolio reads as a QA test report for the candidate, with an open ticket ("QA-001 Hire a QA or software engineering intern") as the call to action.

## Color
Restrained, light. Recruiters read it in daytime office light or on a phone.
- Ground `--bg #eceef2`, sheets `--sheet #ffffff`, ink `--ink #15171c`, secondary text `--muted #565d6b`, hairlines `--line #e1e4ea`.
- Status colors carry meaning only: pass `#17744b` on `#e3f3ea`, open `#c2302d` on `#fcebe9`, running `#94560a` on `#fdf1dc`.
- Environment panel (3D scene, static WebGL label) is the one dark surface: `#14171d`, wireframe in `--accent #3fd18a`.

## Type
- Schibsted Grotesk (self-hosted, `assets/fonts`) for everything readable. Display 680 weight, tracking -0.035em.
- Martian Mono only for data: run IDs, ticket IDs, dates, counts, statuses, tech tags.

## Components
- Status pill: 26px, mono caps, icon + word (PASS, OPEN, LIVE, PRIVATE, REPO).
- Sheet: white, 14px radius, one soft shadow, hairline row dividers inside.
- Buttons: ink primary, outlined ghost, 44px min height.
- Icons: inline SVG symbols, 1.6–1.8 stroke, round caps.

## Motion
One authored moment: on load the six checks run in sequence (amber RUN spinner, then PASS pop), and the summary bar fills. Content is fully visible without JS; reduced motion skips the run.

## Layout
First viewport: run sheet (title, meta, summary, checks, open ticket with Download resume) beside a sticky environment panel. Below: Test suites (jobs), Builds (projects as rows), the ticket with a comment form (contact). Single column under 1000px; 3D scene hidden under 850px.
