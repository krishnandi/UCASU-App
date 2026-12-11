import { Stack } from 'expo-router';

// The societies list always sits at the bottom of this stack. So when a society
// page is opened from another tab (Home, search), Back still returns to the list.
// Pushes from other tabs need { withAnchor: true } for this to apply.
export const unstable_settings = { anchor: 'index' };

// The Search tab has its own Stack, so pages pushed from it (like a society page)
// open on top of the search list while the tab bar stays visible.
export default function SearchLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
