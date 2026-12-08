import { memo } from "react";
import { cloudShape, type ShapeOptions } from "./blockyCloud";

// One Minecraft cloud seen from above, drawn as a single static SVG in the game's flat style:
//   1. a soft shadow cast onto the city (same cells, offset and blurred),
//   2. the grey underside peeking out below (the cloud is a slab with thickness),
//   3. the flat white top face.
// Shapes come from Minecraft's clouds.png (see blockyCloud.ts), are cut once per seed (cached)
// and the SVG is memoised, so the parent can move it every frame with transform/opacity only.
//
// The parent sizes a box of cols x rows cells. Window clouds fill it exactly; a solid content
// cloud is one of the texture's own clouds, scaled to fit inside the box and centred.
// The SVG overflows the box by PAD cells on every side (room for the shadow).

const PAD = 3;

export const BlockCloud = memo(function BlockCloud({
  seed,
  cols,
  rows,
  cell,
  solid = false,
  fill,
  core,
  shadow = 1,
}: ShapeOptions & {
  seed: string;
  /** Rendered px per cell at scale 1. */
  cell: number;
  /** Shadow offset multiplier: higher clouds cast shadows further away. 0 = none. */
  shadow?: number;
}) {
  const s = cloudShape(seed, { cols, rows, solid, fill, core });
  const k = Math.min(cols / s.cols, rows / s.rows);
  const c = cell * k;
  const left = ((cols * cell - s.cols * c) / 2) - PAD * c;
  const top = ((rows * cell - s.rows * c) / 2) - PAD * c;
  const fid = `bc-shadow-${seed}`;
  const vw = s.cols + PAD * 2;
  const vh = s.rows + PAD * 2;
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute block"
      style={{ left, top, width: vw * c, height: vh * c }}
      viewBox={`${-PAD} ${-PAD} ${vw} ${vh}`}
    >
      {shadow > 0 && (
        <>
          <defs>
            <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={0.45 + 0.25 * shadow} />
            </filter>
          </defs>
          <path
            d={s.body}
            fill="rgb(12 22 40)"
            opacity={0.42}
            filter={`url(#${fid})`}
            transform={`translate(${(0.7 * shadow).toFixed(2)} ${(1.1 * shadow).toFixed(2)})`}
          />
        </>
      )}
      <g shapeRendering="crispEdges">
        <path d={s.body} fill="#c4c9d1" transform="translate(0 0.35)" />
        <path d={s.body} fill="#ffffff" />
      </g>
    </svg>
  );
});
