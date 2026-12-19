export const CRAFT_COLORS = {
  warmLinen: "#FFEFE6",
  softBlush: "#FFD9D9",
  burntRose: "#962B40",
  fieryTerracotta: "#EB5E38",
  lavenderPink: "#FAC7ED",
  paleBlue: "#C8E2FA",
  limeCream: "#E5F788",
  darkKhaki: "#474127",
  income: "#58651F",
} as const;

const LEGACY_COLORS: Record<string, string> = {
  "#B4472F": CRAFT_COLORS.fieryTerracotta,
  "#8A9A5B": CRAFT_COLORS.income,
  "#7C1F2E": CRAFT_COLORS.burntRose,
  "#D9A441": CRAFT_COLORS.limeCream,
  "#C98BA0": CRAFT_COLORS.lavenderPink,
  "#9A8CC4": CRAFT_COLORS.paleBlue,
  "#5F8A8B": CRAFT_COLORS.paleBlue,
  "#C4703E": CRAFT_COLORS.fieryTerracotta,
  "#6B7A8F": CRAFT_COLORS.paleBlue,
  "#A8654B": CRAFT_COLORS.softBlush,
};

/** Maps saved legacy swatches to the craft palette without changing stored data. */
export function craftColor(color?: string) {
  if (!color) return CRAFT_COLORS.fieryTerracotta;
  return LEGACY_COLORS[color.toUpperCase()] ?? color;
}
