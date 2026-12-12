import { Anton_400Regular } from '@expo-google-fonts/anton';
import { Inter_400Regular, Inter_600SemiBold, Inter_800ExtraBold, useFonts } from '@expo-google-fonts/inter';
import { DarkTheme, ThemeProvider } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LiveBanner } from '@/components/LiveBanner';
import { PillTabBar } from '@/components/PillTabBar';
import { apiBase, diag } from '@/lib/api';
import { C } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: C.bg, card: C.bg, primary: C.neon } };

export default function RootLayout() {
  const [loaded] = useFonts({ Anton_400Regular, Inter_400Regular, Inter_600SemiBold, Inter_800ExtraBold });

  useEffect(() => {
    diag('pornire aplicație');
    apiBase();
  }, []);
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  return (
    <SafeAreaProvider>
      <ThemeProvider value={theme}>
        <StatusBar style="light" />
        <Tabs
          tabBar={(props) => <PillTabBar {...props} />}
          screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}>
          <Tabs.Screen name="index" />
          <Tabs.Screen name="lineup" />
          <Tabs.Screen name="map" />
          <Tabs.Screen name="wallet" />
          <Tabs.Screen name="aftermovie" />
          <Tabs.Screen name="settings" options={{ href: null }} />
        </Tabs>
        <LiveBanner />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
