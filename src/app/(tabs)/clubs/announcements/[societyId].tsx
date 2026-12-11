import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import {
    AnnouncementCard, confirmDeleteAnnouncement,
} from '@/components/dashboard/announement-card';
import { useAuth } from '@/context/auth-context';
import { useSocietyData } from '@/context/society-data-context';

// Every announcement from one society, sorted by most recent first. The society is determined by the societyId in the URL.
export default function AnnouncementListScreen() {
    const router = useRouter();
    const { societyId } = useLocalSearchParams<{ societyId: string }>();
    const { currentUser } = useAuth();
    const { getSociety, getAnnouncementsForSociety, deleteAnnouncement, isSocietyArchived } = useSocietyData();

    const society = getSociety(societyId);
    // Students can't open an archived society's posts. Its president still can, from the dashboard.
    if (!society || (currentUser.role === 'student' && isSocietyArchived(society.id))) {
        return (
            <View style={styles.centered}>
                <Text>Society not found.</Text>
            </View>
        );
    }

    const announcements = getAnnouncementsForSociety(society.id);
    // Staff can manage every society's posts, presidents only their own.
    const canManage =
        currentUser.role === 'staff' ||
        (currentUser.role === 'president' && currentUser.societyId === society.id);

    return (
        <View style={styles.screen}>
            <View style={styles.topHeader}>
                <View style={styles.suBadge}>
                    <Text style={styles.suText}>SU</Text>
                </View>
            </View>

            <View style={styles.titleRow}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Back to ${society.name}`}
                    hitSlop={5}
                    onPress={() =>
                        router.canGoBack()
                            ? router.back()
                            : router.replace({ pathname: '/(tabs)/clubs/society/[id]', params: { id: society.id } })
                    }
                    style={styles.circleBtn}
                >
                    <Ionicons name="chevron-back" size={20} color="#111" />
                </Pressable>
                <View>
                    <Text style={styles.title}>Announcements</Text>
                    <Text style={styles.subtitle}>
                        {society.name} · {announcements.length}{' '}
                        {announcements.length === 1 ? 'post' : 'posts'}
                    </Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.list}>
                {announcements.length === 0 ? (
                    <Text style={styles.empty}>No announcements yet.</Text>
                ) : (
                    announcements.map((a) => (
                        <AnnouncementCard
                            key={a.id}
                            announcement={a}
                            onEdit={
                                canManage
                                    ? () => router.push({
                                        pathname: '/(tabs)/clubs/announcement-edit',
                                        params: { societyId: society.id, announcementId: a.id },
                                    })
                                    : undefined
                            }
                            onDelete={
                                canManage
                                    ? () => confirmDeleteAnnouncement(a.title, () => deleteAnnouncement(a.id))
                                    : undefined
                            }
                        />
                    ))
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#fff' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    topHeader: {
        backgroundColor: '#3EC1B3',
        paddingTop: 52,
        paddingBottom: 12,
        paddingHorizontal: 16,
    },
    suBadge: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    suText: { color: '#3EC1B3', fontWeight: '800', fontSize: 13 },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
    },
    circleBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 4,
        elevation: 2,
    },
    title: { fontSize: 20, fontWeight: '700', color: '#111' },
    subtitle: { fontSize: 12, color: '#6B7280', marginTop: 2 },
    list: { padding: 18, paddingTop: 10, paddingBottom: 120, gap: 10 },
    empty: { fontSize: 13.5, color: '#6B7280' },
});