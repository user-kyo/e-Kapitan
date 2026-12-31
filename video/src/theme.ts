import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Fonts are bundled in public/fonts (from @fontsource) so rendering works offline
 * and never waits on Google Fonts.
 */
const FONTS: [family: string, file: string, weight: string][] = [
  ["Poppins", "poppins-latin-500-normal.woff2", "500"],
  ["Poppins", "poppins-latin-600-normal.woff2", "600"],
  ["Poppins", "poppins-latin-700-normal.woff2", "700"],
  ["Poppins", "poppins-latin-800-normal.woff2", "800"],
  ["Inter", "inter-latin-400-normal.woff2", "400"],
  ["Inter", "inter-latin-500-normal.woff2", "500"],
  ["Inter", "inter-latin-600-normal.woff2", "600"],
  ["Inter", "inter-latin-700-normal.woff2", "700"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("Loading local fonts");
  Promise.all(
    FONTS.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format("woff2")`, { weight, style: "normal" });
      return face.load().then((loaded) => document.fonts.add(loaded));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("Font load failed", err);
      continueRender(handle);
    });
}

export const FONT_DISPLAY = "Poppins, Inter, system-ui, sans-serif";
export const FONT_BODY = "Inter, system-ui, sans-serif";

/** Colors come from the app's design tokens (frontend/src/index.css). */
export const C = {
  navy: "#12304F",
  navyDeep: "#0C2238",
  navyStage: "#0A1C2F",
  navyLine: "#2A4A6E",
  navyTint: "#EEF3F9",
  onNavy: "#C9D6E6",
  ink: "#1D2A3A",
  muted: "#556070",
  green: "#1B7A57",
  greenBright: "#2FBF85",
  greenTint: "#E4F2EA",
  gold: "#F2B84B",
  goldSoft: "#FFE3A3",
  warnTint: "#FFF0C9",
  infoTint: "#DCE9FA",
  white: "#FFFFFF",
  cork: "#B5773F",
  corkDark: "#9C6431",
  paper: "#FFF8E1",
  paperWhite: "#FDFCF8",
  stickyYellow: "#FFE9A8",
  pinRed: "#C0392B",
};

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
