/**
 * Beazyn mark geometry, from the master logo file (docs/brand/beazyn-logo.pdf, Dec 2026).
 * The mark is drawn as strokes in the master; here it is one filled outline (stems, rings and dot)
 * so it can be filled, clipped, stroked as a draw-on line and extruded in three.js.
 * Coordinates keep the original 684/631 frame the 3D key, intro and story scene are tuned to.
 * The site lockups themselves are the SVG files in public/brand, generated from the same PDF.
 */
export const MARK_VIEWBOX = "684 631 481 712";

/** Standalone mark, filled outline. */
export const MARK =
  "M707 637L707 1112.34A227.1 227.1 0 1 0 934.1 885.24L888.06 885.24L888.06 932.53L934.1 932.53A179.81 179.81 0 1 1 754.29 1112.34L754.29 637ZM798.78 637L798.78 1112.34A135.32 135.32 0 1 0 934.1 977.02L888.06 977.02L888.06 1019.95L934.1 1019.95A92.39 92.39 0 1 1 841.71 1112.34L841.71 637ZM886.19 1064.43L934.1 1064.43A47.91 47.91 0 1 1 886.19 1112.34Z";

/** Official gradient stops from the master file, top → bottom. */
export const MARK_GRADIENT = [
  [0, "#E8A23C"],
  [0.143, "#E59444"],
  [0.286, "#DB814D"],
  [0.429, "#CF6958"],
  [0.571, "#C54F66"],
  [0.714, "#BC3B6E"],
  [0.857, "#B4267C"],
  [1, "#AD1D82"],
] as const;
