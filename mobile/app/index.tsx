import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { useSession } from "../src/lib/auth-context";
import { colors } from "../src/theme/colors";

export default function Index() {
  const { session, loading } = useSession();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (session) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}
