/* Apex icon set, redrawn 12-09: one family, drawn here, no outside sets.
   Rules, so new icons match:
   - 24 unit grid, 1.6 stroke, round caps and joins, outline in currentColor.
   - One orange detail per icon, on the part that carries the meaning: the door, the signal, the seal.
     class "a" = solid orange shape, class "s" = orange stroke.
   - Controls (close, arrows, check) carry no orange.
   Strings are SVG markup so they work in .astro (set:html) and in plain scripts. */

const svg = (body: string) => `<svg class="ai" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const p = (d: string) => `<path d="${d}"/>`;
const s = (d: string) => `<path class="s" d="${d}"/>`;

export const icons = {
  /* written estimate: a sheet with a folded corner, two lines, the orange signature line */
  quote: svg(p('M14.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V7.5z') + p('M14.5 3.5v4h4M8.75 11.5h6.5M8.75 14.5h6.5') + s('M8.75 17.5h3.5')),
  /* text message: a bubble, the orange dots are the message */
  text: svg(p('M6 4.5h12A2 2 0 0 1 20 6.5v9a2 2 0 0 1-2 2h-7.5L6 20.5v-3A2 2 0 0 1 4 15.5v-9a2 2 0 0 1 2-2z') + '<circle class="a" cx="8.5" cy="11" r="1.1"/><circle class="a" cx="12" cy="11" r="1.1"/><circle class="a" cx="15.5" cy="11" r="1.1"/>'),
  /* our work: a photo of a hill, the orange sun */
  work: svg('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/>' + p('M3.5 16.5l5-5 4.5 4.5 2.5-2.5 5 5') + '<circle class="a" cx="15.5" cy="9" r="1.7"/>'),
  /* call: a handset with orange signal arcs */
  call: svg(p('M8.4 3.9 6.2 4.3A2 2 0 0 0 4.6 6.6c.9 6.9 6 12 12.8 12.8a2 2 0 0 0 2.3-1.6l.4-2.2-4.3-1.9-1.9 1.9a11 11 0 0 1-5.5-5.5l1.9-1.9z') + s('M14.5 4a6 6 0 0 1 5.5 5.5M14.5 7.25a2.75 2.75 0 0 1 2.25 2.25')),
  /* email: an envelope, the orange flap */
  email: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/>' + s('M4 7l8 6 8-6')),
  /* office: a map pin, the orange spot */
  place: svg(p('M12 20.5s-6.5-5.5-6.5-10.75a6.5 6.5 0 0 1 13 0C18.5 15 12 20.5 12 20.5z') + '<circle class="a" cx="12" cy="9.75" r="2.3"/>'),
  /* hours: a clock, orange hands */
  hours: svg('<circle cx="12" cy="12" r="8.5"/>' + s('M12 7.5V12l3 2')),
  /* licensed: a shield, orange check */
  license: svg(p('M12 3.5 19 6v5.5c0 4.4-2.9 7.7-7 9-4.1-1.3-7-4.6-7-9V6z') + s('M9 12l2.2 2.2L15.25 10')),
  /* custom home: a house on its ground line, the orange door */
  customHome: svg(p('M3.5 11 12 4l8.5 7M5.5 9.5v11h13v-11M2.5 20.5h19') + '<rect class="a" x="10" y="14" width="4" height="6.5" rx=".8"/>'),
  /* remodel: a paint roller, the orange grip */
  renovation: svg('<rect x="4" y="4" width="13" height="5" rx="1.5"/>' + p('M17 6.5h2.5V11L12 13v2.5') + '<rect class="a" x="10.5" y="15.5" width="3" height="5" rx="1"/>'),
  /* design build: a floor plan, the orange room */
  designBuild: svg('<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/>' + p('M3.5 12h7v7.5M10.5 4.5V9M14 12h6.5') + '<rect class="a" x="14" y="14.5" width="3.5" height="3.5" rx=".6"/>'),
  /* commercial: an office block, the orange entrance */
  commercial: svg(p('M5 20.5V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v15.5M15 9.5h3a1 1 0 0 1 1 1v10M3 20.5h18M8 8h4M8 11.5h4') + '<rect class="a" x="8.75" y="15" width="2.5" height="5.5" rx=".6"/>'),
  /* kitchen: a range, the orange knob */
  kitchen: svg('<rect x="4" y="7.5" width="16" height="13" rx="1.5"/><rect x="7.5" y="14" width="9" height="3.5" rx=".8"/>' + p('M4 11.5h16M13 9.5h4') + '<circle class="a" cx="8" cy="9.5" r="1.1"/>'),
  /* bath: a tub with a tap, the orange drop */
  bath: svg(p('M3 12h18v2.5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM7 19.5 6 21M17 19.5l1 1.5M6 12V6.5a2 2 0 0 1 3.7-1') + '<circle class="a" cx="10.25" cy="8.5" r="1.1"/>'),
  /* controls */
  close: svg(p('M6.5 6.5l11 11M17.5 6.5l-11 11')),
  send: svg(p('M12 19V5M6 11l6-6 6 6')),
  next: svg(p('M9 5.5l6.5 6.5L9 18.5')),
  arrow: svg(p('M4.5 12h15M13.5 6l6 6-6 6')),
  check: svg(p('M5 12.5l4.5 4.5L19 7.5')),
};

export type IconName = keyof typeof icons;
