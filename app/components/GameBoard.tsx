"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Board, GameState, freeIndices, isFree } from "@/lib/engine";
import { Theme } from "@/lib/themes";
import TileView from "./Tile";

type Props = {
  state: GameState;
  board: Board;
  hint: [number, number] | null;
  selected: number | null;
  removingIds: Set<number>;
  theme: Theme;
  showFreeIndicators: boolean;
  onTileClick: (idx: number) => void;
};

export default function GameBoard(props: Props) {
  const { state, board, hint, selected, removingIds, theme, showFreeIndicators, onTileClick } = props;

  // Compute bounds in board units (1 unit = half tile)
  const { minX, maxX, minY, maxY, maxZ } = useMemo(() => {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, maxZ = 0;
    for (const t of state.tiles) {
      minX = Math.min(minX, t.pos.x);
      maxX = Math.max(maxX, t.pos.x + 2);
      minY = Math.min(minY, t.pos.y);
      maxY = Math.max(maxY, t.pos.y + 2);
      maxZ = Math.max(maxZ, t.pos.z);
    }
    return { minX, maxX, minY, maxY, maxZ };
  }, [state.tiles]);

  const ref = useRef<HTMLDivElement>(null);
  const [unit, setUnit] = useState(20);
  const [scale, setScale] = useState(1);

  // Auto-scale to fit container
  useLayoutEffect(() => {
    function recompute() {
      const el = ref.current;
      if (!el) return;
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      // Natural unit size desktop=22px, mobile=16px
      const baseUnit = window.innerWidth < 640 ? 16 : 22;
      const boardW = (maxX - minX) * baseUnit + baseUnit * maxZ * 0.45 + baseUnit * 2;
      const boardH = (maxY - minY) * baseUnit * 1.25 + baseUnit * maxZ * 0.45 + baseUnit * 2;
      const s = Math.min(cw / boardW, ch / boardH, 1.4);
      setUnit(baseUnit);
      setScale(s);
    }
    recompute();
    const ro = new ResizeObserver(recompute);
    if (ref.current) ro.observe(ref.current);
    window.addEventListener("resize", recompute);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", recompute);
    };
  }, [maxX, minX, maxY, minY, maxZ]);

  const boardW = (maxX - minX) * unit + unit * maxZ * 0.45 + unit * 2;
  const boardH = (maxY - minY) * unit * 1.25 + unit * maxZ * 0.45 + unit * 2;

  // Render tiles sorted by z so DOM order matches stacking
  const sorted = useMemo(() => {
    return state.tiles
      .map((t, idx) => ({ t, idx }))
      .sort((a, b) => a.t.pos.z - b.t.pos.z || a.t.pos.y - b.t.pos.y || a.t.pos.x - b.t.pos.x);
  }, [state.tiles]);

  const hintSet = useMemo(() => new Set(hint || []), [hint]);

  return (
    <div
      ref={ref}
      className="board-grain w-full h-full flex items-center justify-center overflow-hidden relative"
      style={{ background: theme.boardBg }}
    >
      <div
        style={{
          width: boardW,
          height: boardH,
          position: "relative",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        {sorted.map(({ t, idx }) => {
          if (t.removed && !removingIds.has(idx)) return null;
          const free = isFree(idx, board);
          return (
            <TileView
              key={idx}
              face={t.face}
              x={(t.pos.x - minX) * unit + unit}
              y={(t.pos.y - minY) * unit * 1.25 + unit}
              z={t.pos.z}
              unit={unit}
              free={free}
              selected={selected === idx}
              hint={hintSet.has(idx)}
              removing={removingIds.has(idx)}
              theme={theme}
              showFreeIndicator={showFreeIndicators}
              onClick={() => onTileClick(idx)}
            />
          );
        })}
      </div>
    </div>
  );
}
