export interface Colors {
  background: string;
  text: string;
  muted: string;
  rule: string;
  box: string;
  accent: string;
  onAccent: string;
  danger: string;
  pressed: string;
}

export const lightColors: Colors = {
  background: "#ffffff",
  text: "#111111",
  muted: "#666666",
  rule: "#999999",
  box: "#444444",
  accent: "#00796b",
  onAccent: "#ffffff",
  danger: "#b3261e",
  pressed: "#e3f2ef",
};

export const darkColors: Colors = {
  background: "#16191a",
  text: "#eef1f0",
  muted: "#a0a8a6",
  rule: "#59615f",
  box: "#8b9492",
  accent: "#5cc4b3",
  onAccent: "#16191a",
  danger: "#ff9b92",
  pressed: "#20383a",
};
