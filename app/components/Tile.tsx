"use client";

import { Theme } from "@/lib/themes";
import { TileFace } from "@/lib/tiles";
import TileFaceView from "./TileFace";

type Props = {
  face: TileFace;
  x: number;          // px
  y: number;
  z: number;
  unit: number;       // tile half-width in px
  free: boolean;
  selected: boolean;
  hint: boolean;
  removing: boolean;
  theme: Theme;
  showFreeIndicator: boolean;
  onClick: () => void;
};

export default function TileView({
  face, x, y, z, unit, free, selected, hint, removing, theme, showFreeIndicator, onClick,
}: Props) {
  const w = unit * 2;
  const h = unit * 2 * 1.25;
  const zShift = z * unit * 0.45;
  const cls = [
    "tile",
    free ? "free" : "locked",
    selected ? "selected" : "",
    hint ? "hint" : "",
    removing ? "removing" : "",
  ].filter(Boolean).join(" ");

  return (
    <div
      className={cls}
      onClick={free ? onClick : undefined}
      style={{
        left: x - zShift,
        top: y - zShift,
        width: w,
        height: h,
        background: theme.tileFace,
        color: theme.tileText,
        border: `1px solid ${theme.tileEdge}`,
        boxShadow:
          `0 1px 0 ${theme.tileEdge}, ` +
          `${zShift * 0.4}px ${zShift * 0.4}px 0 ${theme.tileEdge}, ` +
          `inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.12)`,
        zIndex: 100 + z * 50 + Math.round(y) + (selected || hint ? 1000 : 0),
        fontSize: unit * 1.6,
        lineHeight: 1,
      }}
    >
      {showFreeIndicator && free && !selected && !hint && (
        <span
          aria-hidden
          style={{
            position: "absolute",
            top: 2, right: 2, width: 6, height: 6,
            borderRadius: "50%", background: theme.accent,
            boxShadow: `0 0 6px ${theme.accent}`,
          }}
        />
      )}
      <TileFaceView face={face} size={unit * 1.6} textColor={theme.tileText} />
    </div>
  );
}
