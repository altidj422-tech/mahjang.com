export type ThemeId = "classic" | "sakura" | "imperial" | "neon" | "bamboo";

export type Theme = {
  id: ThemeId;
  name: string;
  description: string;
  tileFace: string;        // tile face background
  tileEdge: string;        // tile edge/shadow color
  tileText: string;        // text color of glyph
  boardBg: string;         // board background
  accent: string;          // accent
  pro?: boolean;
};

export const THEMES: Record<ThemeId, Theme> = {
  classic: {
    id: "classic",
    name: "Classic Ivory",
    description: "Cream-colored bone tiles. The original.",
    tileFace: "linear-gradient(180deg, #fefaf0 0%, #efe5cb 100%)",
    tileEdge: "#b9a778",
    tileText: "#1c1c1c",
    boardBg: "radial-gradient(ellipse at center, #1f2734 0%, #0c0f15 100%)",
    accent: "#d4a04a",
  },
  sakura: {
    id: "sakura",
    name: "Sakura Spring",
    description: "Pink blossom porcelain. Soft and serene.",
    tileFace: "linear-gradient(180deg, #fff4f6 0%, #f7c8d3 100%)",
    tileEdge: "#c47b8e",
    tileText: "#3a1f29",
    boardBg: "radial-gradient(ellipse at center, #4a2932 0%, #1c0e14 100%)",
    accent: "#ec7297",
  },
  imperial: {
    id: "imperial",
    name: "Imperial Jade",
    description: "Deep green stone with gold inlay.",
    tileFace: "linear-gradient(180deg, #cfead9 0%, #6ea98c 100%)",
    tileEdge: "#2f7d5c",
    tileText: "#0d1c14",
    boardBg: "radial-gradient(ellipse at center, #1a3022 0%, #07120c 100%)",
    accent: "#f1c876",
    pro: true,
  },
  neon: {
    id: "neon",
    name: "Neon Night",
    description: "Cyberpunk tiles. Pure focus mode.",
    tileFace: "linear-gradient(180deg, #1a1f2e 0%, #2a3142 100%)",
    tileEdge: "#5d6f9a",
    tileText: "#7df0c2",
    boardBg: "radial-gradient(ellipse at center, #0a0e18 0%, #04060c 100%)",
    accent: "#46c8ff",
    pro: true,
  },
  bamboo: {
    id: "bamboo",
    name: "Bamboo Grove",
    description: "Natural wood grain on misty green.",
    tileFace: "linear-gradient(180deg, #f5e7c4 0%, #d4b67c 100%)",
    tileEdge: "#7d5a2c",
    tileText: "#2c1b08",
    boardBg: "radial-gradient(ellipse at center, #2c3e2a 0%, #0c1407 100%)",
    accent: "#9bc25b",
  },
};

export const THEME_LIST = Object.values(THEMES);
