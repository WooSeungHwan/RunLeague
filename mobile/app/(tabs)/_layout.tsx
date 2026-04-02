import { MaterialIcons } from "@expo/vector-icons";
import { Redirect, Tabs, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, View } from "react-native";

import { useSession } from "../../src/lib/auth-context";
import { colors } from "../../src/theme/colors";

function AddRunHeaderButton() {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push("/(tabs)/add-run")}
      style={{ paddingRight: 14 }}
      accessibilityRole="button"
      accessibilityLabel="러닝 기록 추가"
    >
      <MaterialIcons name="add-circle" size={26} color={colors.accent} />
    </Pressable>
  );
}

export default function TabLayout() {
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

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#22c55e",
        tabBarInactiveTintColor: "#8b949e",
        tabBarStyle: {
          backgroundColor: "#0d1117",
          borderTopColor: "#21262d",
        },
        headerStyle: { backgroundColor: "#0d1117" },
        headerTintColor: "#e6edf3",
        headerTitleStyle: { fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "홈",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" color={color} size={size} />
          ),
          headerRight: () => <AddRunHeaderButton />,
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: "랭킹",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="emoji-events" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="crew"
        options={{
          title: "크루",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="groups" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "프로필",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="person" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="add-run"
        options={{
          href: null,
          title: "기록 추가",
          headerBackTitle: "뒤로",
        }}
      />
    </Tabs>
  );
}
