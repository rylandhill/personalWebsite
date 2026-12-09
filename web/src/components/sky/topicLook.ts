// How labelled clouds are drawn; shared by the sky and the /dev/clouds preview.
//
// Each labelled cloud fills a block in the middle of its outline, sized to its own label, so
// the text always sits on white. Monocraft is monospaced, so label widths are predictable:
// a character is about 0.667em wide. Sizes below are px in the cloud's 300x200 box.

const BOX_W = 300;
const BOX_H = 200;

// Topic clouds: art drawn bigger than the label box. In the sky the art eases back to 1x as a
// topic opens, so its panel is framed like a section's.
export const SAT_ART = 1.25;
const SAT_FONT = 30; // label font px (see SkyScene)
const SAT_LABEL_W = 268; // label box width (inset-x-4); longer titles wrap
const SAT_LINE = 40;

/** Filled middle for a topic cloud labelled `title`, as fractions of its (art) box. */
export function satCore(title: string): [number, number] {
  const ch = SAT_FONT * 0.667;
  let w = title.length * ch;
  let lines = 1;
  if (w > SAT_LABEL_W) {
    lines = 2;
    const longest = Math.max(...title.split(" ").map((s) => s.length));
    w = Math.min(SAT_LABEL_W, Math.max(longest, Math.ceil(title.length / 2)) * ch);
  }
  return [(w + 28) / (BOX_W * SAT_ART), (lines * SAT_LINE + 14) / (BOX_H * SAT_ART)];
}

/** Cover art shown on a topic cloud instead of its title (px, square). */
export const SAT_COVER = 150;

/** Filled middle for a topic cloud showing cover art instead of a label. */
export function satCoverCore(): [number, number] {
  return [(SAT_COVER + 30) / (BOX_W * SAT_ART), (SAT_COVER + 26) / (BOX_H * SAT_ART)];
}

/** Filled middle for a section cloud: icon + title, plus the city chip when it has topics.
 *  `extraH`: height of anything else under the title (tagline, link button).
 *  `art` is the smallest scale its art is drawn at (the label must fit then too). */
export function sectionCore(title: string, withCity: boolean, art = 1, extraH = 0): [number, number] {
  const w = 40 + title.length * 20 * 0.667; // 32px icon + 8px gap, 20px title
  const h = 32 + (withCity ? 26 : 0) + extraH;
  return [(w + 24) / (BOX_W * art), (h + 16) / (BOX_H * art)];
}

/** Shape seed for a topic ("section/topic"); a topic's `shape` number picks another outline. */
export function topicSeed(key: string, shape?: number) {
  return shape ? `${key}#${shape}` : key;
}
