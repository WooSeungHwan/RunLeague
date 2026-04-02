import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";

import { GrassHeatmap } from "../../src/components/GrassHeatmap";
import { useSession } from "../../src/lib/auth-context";
import { isSupabaseConfigured, supabase } from "../../src/lib/supabase";
import { colors } from "../../src/theme/colors";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function ymKey(year: number, monthIndex: number) {
  return `${year}-${pad2(monthIndex + 1)}`;
}

export default function HomeScreen() {
  const { user } = useSession();
  const d = new Date();
  const year = d.getFullYear();
  const monthIndex = d.getMonth();
  const today = d.getDate();

  const [loading, setLoading] = useState(true);
  const [monthData, setMonthData] = useState<{ day: number; km: number }[]>([]);
  const [monthTotalKm, setMonthTotalKm] = useState(0);
  const [todayKm, setTodayKm] = useState(0);

  const title = `${year}년 ${monthIndex + 1}월`;

  const load = useCallback(async () => {
    if (!isSupabaseConfigured() || !user) {
      setMonthData([]);
      setMonthTotalKm(0);
      setTodayKm(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const ym = ymKey(year, monthIndex);
      const lastDay = new Date(year, monthIndex + 1, 0).getDate();
      const start = `${ym}-01`;
      const end = `${ym}-${pad2(lastDay)}`;

      const [{ data: dailyRows, error: dailyError }, { data: monthlyRow, error: monthlyError }] =
        await Promise.all([
          supabase
            .from("daily_stats")
            .select("local_date,total_distance_km")
            .eq("user_id", user.id)
            .gte("local_date", start)
            .lte("local_date", end),
          supabase
            .from("monthly_stats")
            .select("total_distance_km")
            .eq("user_id", user.id)
            .eq("year_month", ym)
            .maybeSingle(),
        ]);

      if (dailyError) {
        console.warn(dailyError.message);
      }
      if (monthlyError) {
        console.warn(monthlyError.message);
      }

      const byDay = new Map<number, number>();
      for (const row of dailyRows ?? []) {
        const d = row.local_date as string;
        const dayNum = Number.parseInt(d.slice(8, 10), 10);
        if (!Number.isFinite(dayNum)) continue;
        byDay.set(dayNum, Number(row.total_distance_km));
      }

      const filled: { day: number; km: number }[] = [];
      for (let d = 1; d <= lastDay; d += 1) {
        filled.push({ day: d, km: byDay.get(d) ?? 0 });
      }

      setMonthData(filled);
      setMonthTotalKm(monthlyRow ? Number(monthlyRow.total_distance_km) : 0);
      setTodayKm(byDay.get(today) ?? 0);
    } finally {
      setLoading(false);
    }
  }, [user, year, monthIndex, today]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {!isSupabaseConfigured() ? (
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Supabase 연결 필요</Text>
          <Text style={styles.bannerText}>
            mobile 폴더의 .env 파일에 EXPO_PUBLIC_SUPABASE_URL과
            EXPO_PUBLIC_SUPABASE_ANON_KEY를 넣고 앱을 다시 시작하세요.
          </Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      ) : null}

      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>오늘</Text>
          <Text style={styles.cardValue}>{todayKm.toFixed(1)} km</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>이번 달</Text>
          <Text style={styles.cardValue}>{monthTotalKm.toFixed(1)} km</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title} 잔디</Text>
        <Text style={styles.sectionHint}>
          우측 상단 + 버튼으로 수동 기록을 추가할 수 있습니다.
        </Text>
        <GrassHeatmap year={year} monthIndex={monthIndex} data={monthData} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
    backgroundColor: colors.bg,
    gap: 16,
  },
  loading: {
    paddingVertical: 8,
    alignItems: "center",
  },
  banner: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  bannerTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  bannerText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  card: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  cardLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  cardValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
  },
  section: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  sectionHint: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
  },
});
