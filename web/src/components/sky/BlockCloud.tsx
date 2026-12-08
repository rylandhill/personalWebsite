import { memo } from "react";
import { cloudShape, type ShapeOptions } from "./blockyCloud";

// One blocky cloud seen from above, drawn as a single static SVG:
//   1. a soft shadow cast onto the city (same cells, offset and blurred),
//   2. a darker "side" face peeking out below (the cloud has thickness),
//   3. the flat top face: a slightly darker rim and a lighter interior.
// The shape is generated once per seed (cached) and the SVG is memoised, so the parent can
// move it every frame with transform/opacity only.
//
// The SVG overflows its box by PAD cells on every side (room for the shadow), so the box the
// parent sizes (cols x rows cells) is exactly the cloud's footprint.

const PAD = 3;

export const BlockCloud = memo(function BlockCloud({
  seed,
  cols,
  rows,
  cell,
  solid = false,
  fill,
  shadow = 1,
}: ShapeOptions & {
  seed: string;
  /** Rendered px per cell at scale 1. */
  cell: number;
  /** Shadow offset multiplier: higher clouds cast shadows further away. 0 = none. */
  shadow?: number;
}) {
  const s = cloudShape(seed, { cols, rows, solid, fill });
  const fid = `bc-shadow-${seed}`;
  const vw = cols + PAD * 2;
  const vh = rows + PAD * 2;
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute block"
      style={{ left: -PAD * cell, top: -PAD * cell, width: vw * cell, height: vh * cell }}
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
        <path d={s.body} fill="#b7c4d6" transform="translate(0 0.32)" />
        <path d={s.body} fill="#e7edf5" />
        <path d={s.inner} fill="#ffffff" />
      </g>
    </svg>
  );
});
