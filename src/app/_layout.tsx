import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { CoinFlyHost, fontAssets, roles } from '@/design-system';
import { bootServices } from '@/services/boot';
import { NetGate } from '@/ui/net-gate';
import { ToastHost } from '@/ui/toast';

SplashScreen.preventAutoHideAsync();

/** Popups are transparent modals over the current screen (app-screen skill). */
const popup = {
  presentation: 'transparentModal',
  animation: 'fade',
  contentStyle: { backgroundColor: 'transparent' },
} as const;

export default function RootLayout() {
  const [loaded, error] = useFonts(fontAssets);

  useEffect(() => {
    bootServices();
  }, []);

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: roles.appBg }}>
      <StatusBar style="light" />
      <NetGate>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: roles.appBg } }}>
          <Stack.Screen name="(hub)" />
          <Stack.Screen name="partida/[jogo]" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="diaria" options={popup} />
          <Stack.Screen name="sem-anuncios" options={popup} />
          <Stack.Screen name="ajustes" options={popup} />
          <Stack.Screen name="gemas-insuficientes" options={popup} />
          <Stack.Screen name="anuncio-falhou" options={popup} />
          <Stack.Screen name="liberar" options={popup} />
          <Stack.Screen name="guia" />
        </Stack>
        {/* Inside the gate: toasts and flying gems never draw over "Sem conexão". */}
        <CoinFlyHost />
        <ToastHost />
      </NetGate>
    </GestureHandlerRootView>
  );
}
