import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSession } from "../../src/lib/auth-context";
import { isSupabaseConfigured, supabase } from "../../src/lib/supabase";
import { colors } from "../../src/theme/colors";

export default function ProfileScreen() {
  const { user } = useSession();
  const [nickname, setNickname] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    if (!user) {
      setNickname(null);
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("nickname")
      .eq("id", user.id)
      .maybeSingle();
    setNickname(data?.nickname ?? null);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile]),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>프로필</Text>

      <View style={styles.card}>
        <Text style={styles.label}>이메일</Text>
        <Text style={styles.value}>{user?.email ?? "-"}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>닉네임</Text>
        <Text style={styles.value}>{nickname ?? "—"}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Supabase</Text>
        <Text style={styles.value}>
          {isSupabaseConfigured() ? "환경 변수 로드됨" : "미설정"}
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        onPress={async () => {
          await supabase.auth.signOut();
        }}
      >
        <Text style={styles.buttonText}>로그아웃</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.bg,
    gap: 12,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
  },
  value: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  button: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#21262d",
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
});
