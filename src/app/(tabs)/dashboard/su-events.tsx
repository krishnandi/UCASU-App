import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useSocietyData } from '@/context/society-data-context';
import { isSuEvent } from '@/data/su-announcements';

function formatEventDate(startsAt: string): string {
    const date = new Date(startsAt);
    if (Number.isNaN(date.getTime())) return startsAt;
    return date.toLocaleString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
    });
}

// Events the SU hosts. Tap one to edit or delete it in the shared event form.
export default function SuEventsScreen() {
    const router = useRouter();
    const { events } = useSocietyData();
    const suEvents = events.filter(isSuEvent);

    return (
        <FlatList
            style={styles.screen}
            contentContainerStyle={styles.content}
            contentInsetAdjustmentBehavior="automatic"
            data={suEvents}
            keyExtractor={(e) => e.id}
            ListHeaderComponent={
                <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: '/(tabs)/dashboard/event', params: { su: '1' } })}
                    style={({ pressed }) => [styles.newBtn, pressed && styles.pressed]}
                >
                    <Ionicons name="add" size={18} color="#FFFFFF" />
                    <Text style={styles.newBtnText}>New SU event</Text>
                </Pressable>
            }
            ListEmptyComponent={<Text style={styles.empty}>No SU events yet.</Text>}
            renderItem={({ item }) => (
                <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: '/(tabs)/dashboard/event', params: { eventId: item.id } })}
                    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                    <Image source={item.image} resizeMode="cover" style={styles.thumb} />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.title}>{item.title}</Text>
                        <Text style={styles.meta}>
                            {formatEventDate(item.startsAt)} · {item.venue} · {item.campus}
                        </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
                </Pressable>
            )}
        />
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#F8FAFC' },
    content: { padding: 18, paddingBottom: 120 },
    pressed: { opacity: 0.85 },
    newBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        height: 44, borderRadius: 10, backgroundColor: '#0D9488', marginBottom: 14,
    },
    newBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
    row: {
        flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF',
        borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 12, marginBottom: 10,
    },
    thumb: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#1F2937' },
    title: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    meta: { fontSize: 13, color: '#64748B', marginTop: 2 },
    empty: { textAlign: 'center', color: '#64748B', marginTop: 24 },
});