"use client";

import { TileFace } from "@/lib/tiles";

// Render a mahjong tile face using just CSS + text glyphs (no images, no emoji
// rendering). The classic Chinese markings: 萬/索/筒, 東南西北, 中發白.
export default function TileFaceView({ face, size, textColor }: { face: TileFace; size: number; textColor: string }) {
  const code = face.code;

  // Winds: East 東, South 南, West 西, North 北
  if (code >= 0x1f000 && code <= 0x1f003) {
    const chars = ["東", "南", "西", "北"];
    return <Center text={chars[code - 0x1f000]} size={size} color={textColor} bold />;
  }
  // Dragons: Red Center 中, Green Prosperity 發, White (drawn as blank box)
  if (code === 0x1f004) return <Center text="中" size={size} color="#b53942" bold />;
  if (code === 0x1f005) return <Center text="發" size={size} color="#2f7d5c" bold />;
  if (code === 0x1f006) {
    return (
      <div style={{ width: size * 0.6, height: size * 0.85, border: `2px solid ${textColor}`, borderRadius: 2 }} />
    );
  }
  // Characters 1-9: number + 萬
  if (code >= 0x1f007 && code <= 0x1f00f) {
    const n = code - 0x1f007 + 1;
    return <NumberSuit num={n} suit="萬" size={size} color={textColor} suitColor="#b53942" />;
  }
  // Bamboo 1-9: little stack of vertical bars
  if (code >= 0x1f010 && code <= 0x1f018) {
    const n = code - 0x1f010 + 1;
    if (n === 1) return <Center text="1" sup="索" size={size} color="#2f7d5c" bold />;
    return <BambooGrid n={n} size={size} color="#2f7d5c" />;
  }
  // Circles 1-9: dots
  if (code >= 0x1f019 && code <= 0x1f021) {
    const n = code - 0x1f019 + 1;
    return <CircleGrid n={n} size={size} color={n % 2 === 0 ? "#2f7d5c" : "#b53942"} />;
  }
  // Flowers: 梅蘭竹菊
  if (code >= 0x1f022 && code <= 0x1f025) {
    const chars = ["梅", "蘭", "竹", "菊"];
    return <Center text={chars[code - 0x1f022]} size={size} color="#2f7d5c" bold small />;
  }
  // Seasons: 春夏秋冬
  if (code >= 0x1f026 && code <= 0x1f029) {
    const chars = ["春", "夏", "秋", "冬"];
    return <Center text={chars[code - 0x1f026]} size={size} color="#b53942" bold small />;
  }
  return null;
}

function Center({ text, size, color, bold, small, sup }: { text: string; size: number; color: string; bold?: boolean; small?: boolean; sup?: string }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      lineHeight: 1, color, fontWeight: bold ? 700 : 500, fontSize: size * (small ? 0.7 : 0.85),
      fontFamily: '"Songti SC", "SimSun", "Noto Serif CJK SC", "Hiragino Mincho ProN", serif',
    }}>
      {sup && <span style={{ fontSize: size * 0.4, opacity: 0.65 }}>{sup}</span>}
      <span>{text}</span>
    </div>
  );
}

function NumberSuit({ num, suit, size, color, suitColor }: { num: number; suit: string; size: number; color: string; suitColor: string }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      lineHeight: 1, fontFamily: '"Songti SC", "SimSun", "Noto Serif CJK SC", serif',
    }}>
      <span style={{ fontSize: size * 0.55, fontWeight: 700, color: suitColor }}>{num}</span>
      <span style={{ fontSize: size * 0.45, color, fontWeight: 700, marginTop: -size * 0.05 }}>{suit}</span>
    </div>
  );
}

function BambooGrid({ n, size, color }: { n: number; size: number; color: string }) {
  // n bamboo sticks arranged in a grid pattern
  const rows = n <= 3 ? 1 : n <= 6 ? 2 : 3;
  const cols = Math.ceil(n / rows);
  const stickW = size * 0.12;
  const stickH = size * 0.32;
  const cells: { row: number; col: number }[] = [];
  let placed = 0;
  for (let r = 0; r < rows && placed < n; r++) {
    const inRow = Math.min(cols, n - placed);
    for (let c = 0; c < inRow; c++) cells.push({ row: r, col: c });
    placed += inRow;
  }
  return (
    <div style={{ display: "grid", gridTemplateRows: `repeat(${rows}, ${stickH}px)`, gap: stickH * 0.15, justifyItems: "center" }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: "flex", gap: stickW * 0.5 }}>
          {cells.filter((c) => c.row === r).map((_, j) => (
            <div key={j} style={{ width: stickW, height: stickH, background: `linear-gradient(90deg, ${color} 0%, ${color}cc 50%, ${color} 100%)`, borderRadius: stickW / 2 }} />
          ))}
        </div>
      ))}
    </div>
  );
}

function CircleGrid({ n, size, color }: { n: number; size: number; color: string }) {
  const dotS = n <= 4 ? size * 0.28 : size * 0.22;
  const positions: [number, number][] = [];
  if (n === 1) positions.push([0.5, 0.5]);
  else if (n === 2) positions.push([0.5, 0.3], [0.5, 0.7]);
  else if (n === 3) positions.push([0.3, 0.25], [0.5, 0.5], [0.7, 0.75]);
  else if (n === 4) positions.push([0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]);
  else if (n === 5) positions.push([0.3, 0.3], [0.7, 0.3], [0.5, 0.5], [0.3, 0.7], [0.7, 0.7]);
  else if (n === 6) positions.push([0.3, 0.25], [0.7, 0.25], [0.3, 0.5], [0.7, 0.5], [0.3, 0.75], [0.7, 0.75]);
  else if (n === 7) positions.push([0.3, 0.2], [0.7, 0.2], [0.5, 0.35], [0.5, 0.5], [0.3, 0.75], [0.5, 0.75], [0.7, 0.75]);
  else if (n === 8) positions.push([0.3, 0.2], [0.5, 0.2], [0.7, 0.2], [0.3, 0.5], [0.7, 0.5], [0.3, 0.8], [0.5, 0.8], [0.7, 0.8]);
  else positions.push([0.25, 0.2], [0.5, 0.2], [0.75, 0.2], [0.25, 0.5], [0.5, 0.5], [0.75, 0.5], [0.25, 0.8], [0.5, 0.8], [0.75, 0.8]);

  return (
    <div style={{ position: "relative", width: size * 0.9, height: size * 0.9 }}>
      {positions.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `calc(${p[0] * 100}% - ${dotS / 2}px)`,
            top: `calc(${p[1] * 100}% - ${dotS / 2}px)`,
            width: dotS,
            height: dotS,
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 35%, ${color} 30%, ${color}88 80%)`,
            border: `2px solid ${color}`,
            boxSizing: "border-box",
          }}
        />
      ))}
    </div>
  );
}
