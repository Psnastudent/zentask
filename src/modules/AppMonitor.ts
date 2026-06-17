import { NativeModules, EmitterSubscription, NativeEventEmitter } from 'react-native';
import * as Notifications from 'expo-notifications';

const { AppMonitorModule } = NativeModules;
const appMonitorEmitter = new NativeEventEmitter(AppMonitorModule);

export const AppMonitor = {
  /**
   * Starts the background monitoring service.
   * Prompts the user for Accessibility Permissions if not granted.
   */
  startMonitoring: async (): Promise<boolean> => {
    if (!AppMonitorModule) {
      console.warn('AppMonitorModule is not linked. Are you running on Android Native?');
      return false;
    }
    return await AppMonitorModule.startMonitoring();
  },

  /**
   * Stops the background monitoring.
   */
  stopMonitoring: async (): Promise<void> => {
    if (AppMonitorModule) {
      await AppMonitorModule.stopMonitoring();
    }
  },

  /**
   * Push settings (apps and time limit) to native SharedPreferences
   */
  updateSettings: async (apps: string[], timeLimitMinutes: number): Promise<void> => {
    if (AppMonitorModule && AppMonitorModule.updateSettings) {
      await AppMonitorModule.updateSettings(apps, timeLimitMinutes);
    }
  },

  /**
   * Listen to doomscroll events detected by the native background service.
   */
  addDoomscrollListener: (callback: (data: { app: string; durationMinutes: number; isStudyContext: boolean }) => void): EmitterSubscription | null => {
    if (!AppMonitorModule) return null;
    return appMonitorEmitter.addListener('onDoomscrollDetected', (data) => {
      Notifications.scheduleNotificationAsync({
        content: {
          title: "Time to take a break? 🛑",
          body: `You've been scrolling ${data.app} for ${data.durationMinutes} minutes. Let's get back to focusing!`,
          sound: true,
        },
        trigger: null,
      });
      callback(data);
    });
  }
};
