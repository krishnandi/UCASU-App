// src/app/_layout.tsx
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AppAlertHost } from '@/components/app-alert';
import { AuthProvider } from '@/context/auth-context';
import { MemberProvider } from '@/context/member-context';
import { SocietyDataProvider, useSocietyData } from '@/context/society-data-context';


SplashScreen.preventAutoHideAsync();


function RootNavigator() {
  const { isReady } = useSocietyData();
  
  useEffect(() => {

  if (isReady) SplashScreen.hideAsync();
  }, [isReady]);

  // If the society data isn't ready yet, we don't render the navigator to avoid showing old data.
  if (!isReady) return null; 

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      {/* <ThemeProvider value={DefaultTheme}>
        <AnimatedSplashOverlay />
        <RootNavigator />
      </ThemeProvider> */}
      <SocietyDataProvider>
        {/* Joined societies and saved events for the signed-in user */}
        <MemberProvider>
          <ThemeProvider value={DefaultTheme}>
            <AnimatedSplashOverlay />
            <RootNavigator />
            {/* Shows confirm popups on web, see components/app-alert.tsx */}
            <AppAlertHost />
          </ThemeProvider>
        </MemberProvider>
      </SocietyDataProvider>
    </AuthProvider>
  );
}