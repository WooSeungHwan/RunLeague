import { ScrollView, StyleSheet, Text, View } from "react-native";

import { colors } from "../../src/theme/colors";

const MOCK_CREW = [
  { rank: 1, name: "민수", km: 142.3 },
  { rank: 2, name: "유진", km: 128.7 },
  { rank: 3, name: "나", km: 96.4 },
];

const MOCK_CREWS = [
  { rank: 1, name: "한강러너스", km: 1840.2, members: 28 },
  { rank: 2, name: "새벽크루", km: 1722.9, members: 22 },
];

export default function LeaderboardScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.h1}>크루 랭킹 (데모)</Text>

      <Text style={styles.h2}>내 크루</Text>
      {MOCK_CREW.map((row) => (
        <View key={row.rank} style={styles.row}>
          <Text style={styles.rank}>{row.rank}</Text>
          <Text style={styles.name}>{row.name}</Text>
          <Text style={styles.km}>{row.km.toFixed(1)} km</Text>
        </View>
      ))}

      <Text style={[styles.h2, { marginTop: 16 }]}>크루 대항</Text>
      {MOCK_CREWS.map((row) => (
        <View key={row.rank} style={styles.row}>
          <Text style={styles.rank}>{row.rank}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{row.name}</Text>
            <Text style={styles.sub}>{row.members}명</Text>
          </View>
          <Text style={styles.km}>{row.km.toFixed(1)} km</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
    backgroundColor: colors.bg,
    gap: 10,
  },
  h1: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 6,
  },
  h2: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  rank: {
    width: 28,
    color: colors.accent,
    fontWeight: "900",
  },
  name: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  sub: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  km: {
    color: colors.text,
    fontWeight: "800",
  },
});
