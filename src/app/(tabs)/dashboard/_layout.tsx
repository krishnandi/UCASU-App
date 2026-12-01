import { useAuth } from '@/context/auth-context';
import { Redirect, Stack } from 'expo-router';

export default function DashboardLayout() {
    const { currentUser } = useAuth();


    // Hiding the dashboard tab for users who are not presidents or do not belong to a society. Redirecting them to the profile page instead.
    if (currentUser.role !== 'president' || !currentUser.societyId) {
        return <Redirect href="/(tabs)/profile" />;
    }

    return (
        <Stack screenOptions={{ headerTintColor: '#0D9488' }}>
            <Stack.Screen name="index" options={{
                title: 'Dashboard', headerShown: false
            }} />
            <Stack.Screen name="preview" options={{
                headerShown: false
            }} />

            <Stack.Screen name="edit-society" options={{
                title: 'Edit society', contentStyle: { backgroundColor: '#F2F2F2' }
            }}
            />
            <Stack.Screen name="event" options={{
                title: 'Event', contentStyle: { backgroundColor: '#F2F2F2' }
            }}
            />
        </Stack>
    );

}