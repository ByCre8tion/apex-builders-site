# Apex Builders design system

Architectural gallery. White canvas, ink text, one orange action per screen, square corners, raw photography, and line drawings of a house as the signature. Every page and every edit follows this file. If a change breaks a rule here, change the rule here first.

## Principles

1. Photography sells the work. Show it full bleed or as a plain rectangle with a ruled caption. Never put a photo inside a padded card.
2. Depth comes from surface steps (White, Chalk) and hairline rules. No drop shadows, no glass blur, no gradients on interface parts.
3. Orange means "do this". One filled orange button per screen. Orange text on white only in the darker Ember tone.
4. Type does the hierarchy: very large condensed display, calm body, small tracked labels.
5. Motion explains, it does not decorate. One signature move per section. Phones get a lighter version.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `--white` | #FFFFFF | Page canvas, nav once scrolled, inputs |
| `--chalk` | #F6F4F1 | Alternate sections (Services, FAQ), widget surfaces, form panel |
| `--stone` | #ECE8E3 | Empty bars, placeholder fills |
| `--ink` | #191C1D | Headings, body, footer canvas, dark buttons |
| `--ink-2` | #4A4F51 | Long body copy on white and chalk |
| `--muted` | #55595C | Captions, labels, metadata (6:1 on white) |
| `--rule` | rgba(25,28,29,.1) | Hairlines between items |
| `--rule-strong` | rgba(25,28,29,.24) | Input borders, outline buttons |
| `--orange` | #FD6002 | The one primary button, large numerals, progress fills |
| `--ember` | #B84500 | Orange text on white or chalk (4.7:1) |
| `--plaster` | #F5EEE9 | Text on dark photos and on the footer |
| `--plaster-2` | #E3DED9 | Secondary text on dark photos and dark surfaces |
| `--night` | #191C1D | Surfaces that stay dark in both themes: hero, footer, service cards on tablets and phones |
| `--err` | #B42318 | Form errors, always paired with text |
| `--chev` | SVG | The select chevron, drawn in the muted tone |

Contrast floors: body and labels 4.5:1, large display and UI boundaries 3:1. Text over photos always sits on a scrim that is measured against the brightest part of the photo.

### Dark mode

Light mode is the default. Dark mode turns on with the theme switch in the nav (a pill with a sun and a moon; the knob slides to the active side) and is remembered on that device (`localStorage` key `apex-theme`). It sets `data-theme="dark"` on `<html>` before the first paint, and the same token names swap values in `site.css`, so a component never needs its own dark rules.

| Token | Dark value | Why |
| --- | --- | --- |
| `--white` / `--chalk` / `--stone` | #111314 / #191C1E / #23272A | Canvas and surface steps |
| `--ink` / `--ink-2` / `--muted` | #EEE8E3 / #C4BEB9 / #A6A09B | Text |
| `--rule` / `--rule-strong` | rgba(238,232,227,.12) / .28 | Hairlines and input borders |
| `--ember` | #FF8A3D | Orange text needs a lighter orange on the dark ground |
| `--err` | #F97066 | A lighter red for the same reason |
| `--chev` | SVG | Chevron redrawn in the dark muted tone |

Orange, plaster and night never change. Line drawings flip to light lines, photos dim to 94% brightness. Anything that must stay dark in both themes (hero, footer) uses `--night` or a fixed value, never `--ink`, because `--ink` turns light.

## Type

| Role | Face | Size | Line height | Tracking |
| --- | --- | --- | --- | --- |
| Display | Barlow Condensed 700, uppercase | clamp(3.375rem, 8.2vw, 8.25rem) | 0.88 | -0.005em |
| Section title | Barlow Condensed 700, uppercase | clamp(2.625rem, 5.6vw, 5.5rem) | 0.92 | -0.005em |
| Subhead | Barlow Condensed 700, uppercase | clamp(1.5rem, 2.2vw, 2rem) | 1.0 | 0 |
| Lead | Inter 400 | clamp(1rem, 1.25vw, 1.125rem) | 1.6 | 0 |
| Body | Inter 400 | 1rem | 1.6 | 0 |
| Label | Inter 500, uppercase | 0.75rem | 1.3 | 0.16em |
| Caption | Inter 400 | 0.8125rem | 1.4 | 0 |

Rules: body text never under 16px on phones, inputs always 16px, numbers that change use tabular figures, paragraphs cap at 65 characters, headings use balanced wrapping, paragraphs use pretty wrapping. Fonts are self hosted.

## Shape

| Element | Radius |
| --- | --- |
| Buttons, inputs, selects (the chat input and send button too) | 2px |
| Photos, video, cards, widgets (chat panel, greeting, chat action list) | 4px |
| Chips and small toggles (filters, Close, pause, tags, the Text us launcher) | 999px |
| Avatars, dots and icon only buttons | Circle |

Nothing else is rounded. Nested surfaces keep the same 4px unless the inset is under 8px. On phones the chat sheet rounds only its top corners, at 4px.

## Spacing and layout

8px base. Section padding clamp(96px, 12vw, 176px) top and bottom. Max content width 1440px with a side gutter of clamp(16px, 3.2vw, 44px). Grids use CSS grid with `minmax(0, 1fr)` tracks. Every section starts with a numbered label (`01 Services`) above its title. Parts inside a section (Why Apex, How a build goes, Where we build) use the label without a number.

Breakpoints: 1100px (tablet landscape: three column footer, project caption in two rows), 900px (tablet portrait: single column layouts; project cards still stack, sticking under the nav; service cards turn light and show only number, title and link; the house build card scrolls with the page), 640px (phone: all four services as a short list with a square photo, Why Apex becomes the three numbered promises and an orange site walk bar, the city map labels only the cities with room).

## Page

Home, in this order: Hero, Trusted by, Statement (01), Services (02), Projects (03), Room by room gallery (04), About with Why Apex and Where we build (05), Reviews (06), Questions (07), Contact (08), Footer. Home sections show a teaser and link to their own page: `projects.html` and `project-<slug>.html`, `gallery.html` (`?room=<name>` opens one room), `faq.html` (Homes and Commercial and TI filters, `?for=` presets one), `blog.html` and `blog-<slug>.html` (posts in `src/data/blog.ts`, facts only from the onboarding doc), `service-areas.html` and one `custom-home-builder-<city>.html` per city for local search. Every inner page opens with the page head (crumbs, title, lead) and ends with the contact section. Pages stay flat (no folders) so the relative media and asset paths work on GitHub Pages.

## Components

- **Nav:** one thin bar, 72px. A theme switch (light by default) sits before the phone number, and next to Menu on phones. Clear over the hero with plaster text, white with a hairline just before the hero words reach it, so it never sits on top of them. Links are labels. One outline button that fills ink once scrolled. Phones: logo plus a "Menu" text button that opens a white sheet with numbered links.
- **Buttons:** primary = orange fill, ink text. Secondary = 1px outline in `--rule-strong`, ink text. Dark = ink fill, white text. All 2px corners, 52px tall (44px in the nav), labels never wrap.
- **Links:** text with a 1px underline offset 4px and a trailing arrow that nudges 4px on hover.
- **Project caption:** title left, Location and Scope as label plus value, one outline button, a hairline under the row.
- **Accordion:** question in Inter 500 17px, a 28px circle with a plus that turns into a minus and fills orange when open.
- **Form:** short on purpose: name and phone required, then email, project type and a message. No captcha box and no terms checkbox; a hidden spam trap field catches bots. Chalk panel, white inputs with `--rule-strong` borders, labels above, errors in `--err` with text, required fields marked with an asterisk explained once. Selects use the `--chev` chevron, never the browser arrow.
- **Trust strip:** a full width chalk band right under the hero, text on the page's content edges, hairline below. The hero keeps a hard edge above it (no fade, no floating panel, no shadow).
- **Services:** desktop, four tall photo strips side by side; the one under the pointer opens to show its text. Tablets and phones, photo on top and text on a `--night` panel below, two across on tablets and one on phones, with the links pinned to the bottom so they line up.
- **Project cards:** sticky cards that stack wider than 900px. The caption row splits into two rows at 1100px and puts the button on its own row at 640px.
- **Project panel:** full screen sheet that rises over the page. It ends with the next project (its arrow stays on the last word of the title) and a quote call to action.
- **Chat (Text us):** launcher with Jason's face and a label, the face alone on phones. The greeting appears after 6 seconds; on phones only once the visitor has scrolled past most of the hero, so it never covers the hero buttons. On phones the panel is a sheet that slides up and drags down to close.

## Motion

- Easing: `cubic-bezier(.16,1,.3,1)` for reveals, `ease-out` for state changes, springs for drag.
- Durations: press 150ms, hover 250ms, reveals 900ms to 1200ms, section scrubs tied to scroll.
- Scroll: Lenis smooth scroll (lerp 0.12) on mouse and trackpad screens. In page jumps glide for 0.8 to 1.6 seconds depending on the distance. Touch screens keep native scrolling.
- Signature moves: the hero photo rises out of the dark and the words follow one by one; section titles rise out of a mask; statement words light up as you read; the service cards are dealt in one after another; project cards tuck under the next one (scale to 0.93 and shade under an overlay); room by room tiles open upward in mosaic order; the Why Apex house builds from drawing to framing to finished house as you scroll; house drawings wipe in from the left; the 2016 counter counts up.
- Smoothness rule: anything tied to scroll changes only transform, opacity, or a variable that drives an overlay's opacity. Never a filter blur or brightness on scroll.
- Touch screens and widths up to 900px: no parallax, no drawing wipe, the statement shows in full. Up to 900px: project cards sit in a plain column, no stacking and no tuck. The nav never hides anywhere.
- Reduced motion: everything rests in its final state, autoplay video does not start, every moving strip has a pause button.

## Accessibility checklist before shipping

Contrast measured on the rendered page, every control reachable by keyboard with a visible ring, nothing hidden behind the nav when focused, no horizontal scroll at 320px, 200% zoom works, touch targets at least 44px, form errors announced and focused, images have alt text unless decorative.
