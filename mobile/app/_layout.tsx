import { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../src/store/authStore';

export default function RootLayout() {
  const { user, isLoading, restore } = useAuthStore();
  const [restored, setRestored] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    restore().finally(() => setRestored(true));
  }, []);

  useEffect(() => {
    if (!restored || isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    }
  }, [restored, isLoading, user, segments]);

  return (
    <>
      <StatusBar style="light" />
      <Slot />
    </>
  );
}
