import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';
import { PlayfairDisplay_700Bold, PlayfairDisplay_900Black } from '@expo-google-fonts/playfair-display';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StoreProvider } from '@/lib/store';
import { colors } from '@/lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [loaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_900Black,
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (loaded) {
      setReady(true);
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [loaded]);

  /* PWA : manifeste, thème, icône iOS et service worker (web uniquement). */
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;

    const ensureLink = (rel: string, href: string, extra?: Record<string, string>) => {
      if (document.querySelector(`link[rel="${rel}"]`)) return;
      const link = document.createElement('link');
      link.rel = rel;
      link.href = href;
      Object.entries(extra ?? {}).forEach(([k, v]) => link.setAttribute(k, v));
      document.head.appendChild(link);
    };

    const ensureMeta = (name: string, content: string) => {
      if (document.querySelector(`meta[name="${name}"]`)) return;
      const meta = document.createElement('meta');
      meta.name = name;
      meta.content = content;
      document.head.appendChild(meta);
    };

    ensureLink('manifest', '/manifest.json');
    ensureLink('apple-touch-icon', '/icon-192.png');
    ensureMeta('theme-color', '#0D0B0A');
    ensureMeta('apple-mobile-web-app-capable', 'yes');
    ensureMeta('apple-mobile-web-app-status-bar-style', 'black-translucent');
    ensureMeta('apple-mobile-web-app-title', 'Chef T');
    ensureMeta(
      'description',
      'Chef T — commandez le vrai poulet mayo à Lomé. Livraison, à emporter ou sur place, paiement mobile money.',
    );

    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
  }, []);

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <StoreProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bg },
            animation: 'fade',
          }}
        />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
