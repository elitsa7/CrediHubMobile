import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { supabase } from "../../../lib/supabase";

const PUSH_TOKEN_KEY = "credihub_expo_push_token";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerPushNotifications(userId) {
  if (!userId) {
    return {
      success: false,
      message: "Няма активен потребител.",
    };
  }

  if (!Device.isDevice) {
    return {
      success: false,
      message: "Push известията изискват реално устройство.",
    };
  }

  try {
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    if (!projectId) {
      throw new Error("Липсва EAS Project ID.");
    }

    if (Platform.OS === "android" && Constants.appOwnership !== "expo") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "CrediHub известия",
        importance: 4,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#3B82F6",
      });
    }

    let permission = await Notifications.getPermissionsAsync();

    if (!permission.granted) {
      permission = await Notifications.requestPermissionsAsync();
    }

    if (!permission.granted) {
      return {
        success: false,
        message: "Няма разрешение за push известия.",
      };
    }

    const tokenResponse = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    const expoPushToken = tokenResponse.data;

    if (!expoPushToken) {
      throw new Error("Не успяхме да получим Expo Push Token.");
    }

    const { error } = await supabase.from("push_tokens").upsert(
      {
        user_id: userId,
        expo_push_token: expoPushToken,
        platform: Platform.OS,
        device_name: Device.deviceName ?? "Unknown device",
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "expo_push_token",
      },
    );

    if (error) {
      throw error;
    }

    await SecureStore.setItemAsync(PUSH_TOKEN_KEY, expoPushToken);

    console.info("[PUSH] Device registered successfully");

    return {
      success: true,
      token: expoPushToken,
    };
  } catch (error) {
    console.error("[PUSH] Registration failed:", error);

    return {
      success: false,
      message: error.message,
    };
  }
}

export async function deactivatePushNotifications(userId) {
  if (!userId) {
    return { success: false };
  }

  try {
    const expoPushToken = await SecureStore.getItemAsync(PUSH_TOKEN_KEY);

    if (!expoPushToken) {
      return { success: true };
    }

    const { error } = await supabase
      .from("push_tokens")
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .eq("expo_push_token", expoPushToken);

    if (error) {
      throw error;
    }

    await SecureStore.deleteItemAsync(PUSH_TOKEN_KEY);

    console.info("[PUSH] Device token deactivated");

    return { success: true };
  } catch (error) {
    console.error("[PUSH] Deactivation failed:", error);

    return {
      success: false,
      message: error.message,
    };
  }
}
