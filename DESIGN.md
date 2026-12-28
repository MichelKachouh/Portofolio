# Design

World: the portfolio is a small desktop operating system of its own. It does not copy macOS or Windows.

## Layout
One HTML page. On screens at least 900×560 each section becomes a window: menu bar on top, icons on the left, taskbar at the bottom. Welcome and Clausewise are open on arrival. Smaller screens and visitors without JavaScript read the same content as a plain page.

## Look
Flat fills only, no gradients or blur. Off-black or off-white, one crimson accent. Windows have a 2px ink border, a hard offset shadow and a crimson title bar when active. Schibsted Grotesk; a system monospace only in the terminal.

## Behaviour
Drag by the title bar, resize from the corner, minimise, maximise, close, Esc to close. Hash links open the matching window. Culina can run live inside its window, loaded only on request. The terminal is an extra, never the only way to anything.

## Motion
Windows grow out of the icon that opened them. A calm Three.js network of points sits behind and leans towards the pointer. Reduced motion shows one still frame and no window animation.

## Writing
Each fact appears once. Project notes are specific to that project, with no sentence shared between projects.

## Images
`assets/work/*.webp`, 1440×900, real screenshots of each app (the game shows its main menu). PDF Studio and Clausewise show fictional sample documents.
