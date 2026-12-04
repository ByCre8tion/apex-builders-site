/* Apex icon set: drawn like the house plans.
   Rules, so new icons match:
   - 24 unit grid, 1.5 stroke, square caps and mitred joins. Nothing is rounded except a clock face.
   - Construction lines: the outline of a box is drawn as four lines that run 1.5 past each corner, the way a
     draftsman's lines cross. That overshoot is the signature; keep it on every boxed shape.
   - One solid orange square per icon (class "a"), placed where the meaning is: the stamp, the door, the seal.
   - Icons sit bare. No tinted circles or rounded tiles behind them.
   Strings are SVG markup so they work in .astro (set:html) and in plain scripts. */

const box = (x1: number, y1: number, x2: number, y2: number, o = 1.5) =>
  `M${x1 - o} ${y1}H${x2 + o}M${x1 - o} ${y2}H${x2 + o}M${x1} ${y1 - o}V${y2 + o}M${x2} ${y1 - o}V${y2 + o}`;
const mark = (x: number, y: number, s = 3) => `<rect class="a" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
const svg = (body: string, label = '') =>
  `<svg class="ai" viewBox="0 0 24 24" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;
const line = (d: string) => `<path d="${d}"/>`;

export const icons = {
  /* written estimate: a sheet, three ruled lines, the orange stamp where it gets signed */
  quote: svg(line(box(6, 3, 18, 21)) + line('M9 8h6M9 11h6M9 14h3') + mark(13.5, 15.5)),
  /* text message: a bubble with a square tail, the orange block is the message */
  text: svg(line(box(3.5, 4.5, 20.5, 15.5) + 'M7.5 15.5v4.5l4.5-4.5') + mark(7, 8.5, 3) + line('M12 10h5')),
  /* our work: a frame with the house elevation inside, the orange door */
  work: svg(line(box(3, 3.5, 21, 20.5)) + line('M6.5 17.5V11L12 6.5l5.5 4.5v6.5') + mark(10.5, 13.5, 3)),
  /* call: a phone seen flat, the orange square is the button you press */
  call: svg(line(box(7, 2.5, 17, 21.5)) + line('M10 5.5h4') + mark(10.5, 16.5, 3)),
  /* email: an envelope, the flap folds to an orange seal */
  email: svg(line(box(3, 5, 21, 19)) + line('M3 6.5l9 6 9-6') + mark(10.5, 11, 3)),
  /* office: a survey stake with its flag, the orange square marks the spot */
  place: svg(line('M8 21.5V3h9.5l-2.5 3.5 2.5 3.5H8M4.5 21.5h8') + mark(9.5, 4.5, 3)),
  /* hours: a clock face with four ticks inside the rim, orange at the pivot */
  hours: svg('<circle cx="12" cy="12" r="8.5"/>' + line('M12 5.5v1.5M18.5 12H17M12 18.5V17M5.5 12H7M12 12V8M12 12l3.5 2') + mark(10.75, 10.75, 2.5)),
  /* licensed: a shield with mitred corners and an orange seal in it */
  license: svg(line('M12 2.5l7.5 3v6c0 4.7-3.2 8.3-7.5 10-4.3-1.7-7.5-5.3-7.5-10v-6z') + mark(10.5, 10, 3)),
  /* projects and services, for cards and lists. renovation is a level: the orange square is the bubble */
  customHome: svg(line('M2.5 11.5L12 4l9.5 7.5M5.5 9.5v11h13v-11M2.5 20.5h19') + line(box(10, 14, 14, 20.5, 0)) + mark(15.5, 12, 2.5)),
  renovation: svg(line(box(2.5, 8.5, 21.5, 15.5)) + line(box(8.5, 10.5, 15.5, 13.5, 0)) + line('M5.5 8.5v3M18.5 8.5v3') + mark(10.5, 10.5, 3)),
  designBuild: svg(line('M3.5 20.5V3.5l17 17z' + 'M7 17v-6l6 6z') + line('M2 20.5h20') + mark(16.5, 3.5, 3)),
  commercial: svg(line(box(5, 3.5, 15, 20.5)) + line('M15 9.5h4.5v11M8 7h1.5M10.5 7H12M8 10.5h1.5M10.5 10.5H12M8 14h1.5M10.5 14H12M2.5 20.5h19') + mark(8.5, 16.5, 3)),
  kitchen: svg(line(box(3, 12, 21, 20.5)) + line('M12 12v8.5M3 15.5h18M8.5 3.5h7l1.5 5h-10z') + mark(10.5, 9, 3)),
  bath: svg(line('M2.5 12.5h19M4.5 12.5v4.5h15v-4.5M6.5 17v3.5M17.5 17v3.5M6 12.5V5h3.5v2') + mark(8, 7.5, 3)),
  /* controls */
  close: svg(line('M5.5 5.5l13 13M18.5 5.5l-13 13')),
  send: svg(line('M12 20V5M6 11l6-6 6 6')),
  next: svg(line('M9 5l7 7-7 7')),
  arrow: svg(line('M4 12h15M13 6l6 6-6 6')),
  check: svg(line('M4.5 12.5l5 5 10-11')),
};

export type IconName = keyof typeof icons;
