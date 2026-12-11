import { useAuth } from '@/context/auth-context';
import { Redirect, Stack } from 'expo-router';

export default function DashboardLayout() {
    const { currentUser } = useAuth();


    const isPresident = currentUser.role === 'president' && !!currentUser.societyId;
    const isStaff = currentUser.role === 'staff';

    // If the user is not a president or staff, redirect them to the profile page.
    if (!isPresident && !isStaff) {
        return <Redirect href="/profile" />;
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
            <Stack.Screen name="announcement-new" options={{
                title: 'New announcement', contentStyle: { backgroundColor: '#F2F2F2' }
            }}
            />
            <Stack.Screen name="announcements" options={{
                headerShown: false
            }}
            />
            <Stack.Screen name="societies" options={{
                title: 'Societies', headerBackTitle: 'Dashboard'
            }}
            />
            <Stack.Screen name="society" options={{
                headerBackTitle: 'Societies', contentStyle: {
                    backgroundColor: '#F8FAFC' 
                }
            }}
            />
            <Stack.Screen name="su-posts" options={{
                title: 'SU posts', headerBackTitle: 'Dashboard'
            }}
            />
            <Stack.Screen name="su-post-new" options={{
                title: 'New SU post', contentStyle: { backgroundColor: '#F2F2F2' }
            }}
            />
            <Stack.Screen name="president-access" options={{
                title: 'President access', headerBackTitle: 'Dashboard'
            }}
            />
            <Stack.Screen name="su-events" options={{
                title: 'SU events', headerBackTitle: 'Dashboard'
            }}
            />
        </Stack>
    );

}