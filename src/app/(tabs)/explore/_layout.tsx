import { Stack } from 'expo-router';

// The events list always sits at the bottom of this stack, so Back from an event
// opened via search returns to the list (see clubs/_layout.tsx).
export const unstable_settings = { anchor: 'index' };

export default function ExploreLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}