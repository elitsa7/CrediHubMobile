import { View } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useResponsive } from "../../../utils/responsive";
import { COLORS, RADIUS } from "../../../constants/theme";

export default function TabsLayout() {
  const { isSmallPhone, moderateScale } = useResponsive();

  const renderIcon = (name) => {
    const TabIcon = ({ focused }) => (
      <View
        style={{
          width: moderateScale(42),
          height: moderateScale(34),
          borderRadius: RADIUS.md,
          backgroundColor: focused ? "#FFFFFF" : "transparent",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Ionicons
          name={name}
          size={moderateScale(24)}
          color={focused ? COLORS.primary : "#BBD2FF"}
        />
      </View>
    );

    TabIcon.displayName = `TabIcon-${name}`;

    return TabIcon;
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: "#FFFFFF",
        tabBarInactiveTintColor: "#BBD2FF",

        tabBarStyle: {
          backgroundColor: COLORS.primary,
          height: moderateScale(isSmallPhone ? 70 : 76),
          paddingTop: moderateScale(7),
          paddingBottom: moderateScale(8),
          borderTopWidth: 0,
          elevation: 12,
        },

        tabBarIconStyle: {
          marginBottom: 1,
        },

        tabBarLabelStyle: {
          fontSize: moderateScale(isSmallPhone ? 10 : 11),
          fontWeight: "700",
          marginTop: 5,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Начало",
          tabBarIcon: renderIcon("home-outline"),
        }}
      />

      <Tabs.Screen
        name="loans"
        options={{
          title: "Кредити",
          tabBarIcon: renderIcon("wallet-outline"),
        }}
      />

      <Tabs.Screen
        name="calculator"
        options={{
          title: "Калкулатор",
          tabBarIcon: renderIcon("calculator-outline"),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Профил",
          tabBarIcon: renderIcon("person-outline"),
        }}
      />
    </Tabs>
  );
}
