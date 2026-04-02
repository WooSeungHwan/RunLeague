import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { heatmapColor, heatmapLevel, colors } from "../theme/colors";

export type DayKm = { day: number; km: number };

type Props = {
  year: number;
  monthIndex: /** 0-11 */ number;
  /** day (1-31) -> km */
  data: DayKm[];
};

function buildMonthCells(year: number, monthIndex: number, data: DayKm[]) {
  const map = new Map<number, number>();
  for (const d of data) map.set(d.day, d.km);

  const first = new Date(year, monthIndex, 1);
  const last = new Date(year, monthIndex + 1, 0);
  const daysInMonth = last.getDate();
  const startWeekday = first.getDay();

  const cells: { day: number | null; km: number }[] = [];
  for (let i = 0; i < startWeekday; i += 1) {
    cells.push({ day: null, km: 0 });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, km: map.get(day) ?? 0 });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: null, km: 0 });
  }
  return cells;
}

export function GrassHeatmap({ year, monthIndex, data }: Props) {
  const cells = useMemo(
    () => buildMonthCells(year, monthIndex, data),
    [year, monthIndex, data],
  );

  return (
    <View style={styles.wrap}>
      <View style={styles.legendRow}>
        <Text style={styles.legendText}>적음</Text>
        <View style={styles.legendSwatches}>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <View
              key={lvl}
              style={[
                styles.legendCell,
                { backgroundColor: heatmapColor(lvl as 0 | 1 | 2 | 3 | 4) },
              ]}
            />
          ))}
        </View>
        <Text style={styles.legendText}>많음</Text>
      </View>

      <View style={styles.grid}>
        {cells.map((c, idx) => {
          if (c.day === null) {
            return <View key={`e-${idx}`} style={[styles.cell, styles.empty]} />;
          }
          const lvl = heatmapLevel(c.km);
          return (
            <View
              key={`d-${c.day}`}
              style={[styles.cell, { backgroundColor: heatmapColor(lvl) }]}
            />
          );
        })}
      </View>
    </View>
  );
}

const CELL = 14;
const GAP = 4;

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  legendText: {
    color: colors.muted,
    fontSize: 12,
  },
  legendSwatches: {
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
    width: 7 * CELL + 6 * GAP,
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 3,
  },
  empty: {
    opacity: 0,
  },
});
