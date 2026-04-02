import { StyleSheet, Text, View } from "react-native";

import { colors } from "../../src/theme/colors";

export default function CrewScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>크루</Text>
      <Text style={styles.body}>
        다음 단계에서 크루 생성, 초대 코드, 멤버 목록을 연결합니다.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.bg,
    gap: 10,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  body: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
});
