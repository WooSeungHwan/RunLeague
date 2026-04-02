import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { supabase } from "../../src/lib/supabase";
import { colors } from "../../src/theme/colors";

export default function AddRunScreen() {
  const router = useRouter();
  const [km, setKm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    setError(null);
    const n = Number.parseFloat(km.replace(",", "."));
    if (!Number.isFinite(n) || n <= 0) {
      setError("0보다 큰 거리(km)를 입력하세요.");
      return;
    }

    setBusy(true);
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        setError("로그인 정보를 확인할 수 없습니다.");
        return;
      }

      const { error: insertError } = await supabase.from("activities").insert({
        user_id: userData.user.id,
        source: "manual",
        started_at: new Date().toISOString(),
        distance_km: n,
        activity_type: "run",
      });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      router.back();
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
        <Text style={styles.hint}>오늘 뛴 거리를 입력하면 잔디와 월간 합계에 반영됩니다.</Text>

        <Text style={styles.label}>거리 (km)</Text>
        <TextInput
          style={styles.input}
          placeholder="예: 5.2"
          placeholderTextColor={colors.muted}
          keyboardType="decimal-pad"
          value={km}
          onChangeText={setKm}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && { opacity: 0.9 },
            busy && { opacity: 0.6 },
          ]}
          onPress={onSubmit}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="#0d1117" />
          ) : (
            <Text style={styles.buttonText}>저장</Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  hint: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 18,
  },
  error: {
    color: "#f85149",
    fontSize: 13,
  },
  button: {
    marginTop: 8,
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#0d1117",
    fontSize: 16,
    fontWeight: "800",
  },
});
