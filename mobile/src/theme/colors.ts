export const colors = {
  bg: "#0d1117",
  surface: "#161b22",
  border: "#21262d",
  text: "#e6edf3",
  muted: "#8b949e",
  accent: "#22c55e",
};

/** GitHub-style grass intensity (see docs/05-heatmap-rules-and-dev-plan.md) */
export function heatmapLevel(km: number): 0 | 1 | 2 | 3 | 4 {
  if (km <= 0) return 0;
  if (km < 3) return 1;
  if (km < 6) return 2;
  if (km < 10) return 3;
  return 4;
}

export function heatmapColor(level: 0 | 1 | 2 | 3 | 4): string {
  switch (level) {
    case 0:
      return "#ebedf0";
    case 1:
      return "#c6e48b";
    case 2:
      return "#7bc96f";
    case 3:
      return "#239a3b";
    case 4:
      return "#196127";
    default:
      return "#ebedf0";
  }
}
