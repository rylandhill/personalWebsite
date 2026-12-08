// How topic clouds are drawn; shared by the sky and the /dev/clouds preview.

// Art drawn bigger than the label box, with a small solid middle so the label sits on white.
// In the sky the art eases back to 1x as a topic opens, so its panel is framed like a section's.
export const SAT_ART = 1.25;
export const SAT_CORE: [number, number] = [0.5, 0.36];

/** Shape seed for a topic ("section/topic"); a topic's `shape` number picks another outline. */
export function topicSeed(key: string, shape?: number) {
  return shape ? `${key}#${shape}` : key;
}
