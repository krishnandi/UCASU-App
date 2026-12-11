import { useAuth } from '@/context/auth-context';
import { useSocietyData, type SocietyStatus } from '@/context/society-data-context';
import { DEMO_USERS } from '@/data/auth';
import { isSuEvent } from '@/data/su-announcements';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


// What staff see on the Dashboard
export function StaffHubScreen() {
    const router = useRouter();
    const { allSocieties, events, suAnnouncements, getSocietyStatus, getSociety, resetDemoData } = useSocietyData();
    const { presidentSocietyId } = useAuth();
    const presidentSociety = getSociety(presidentSocietyId);

    const countOf = (status: SocietyStatus) =>
        allSocieties.filter((s) => getSocietyStatus(s.id) === status).length;

    const suEvents = events.filter(isSuEvent);
    const latestPost = suAnnouncements[0];
    const nextEvent = suEvents[0];

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView contentContainerStyle=
                {styles.content}>
                { /* Header: same layout as the president dashboard */}
                <View style={styles.header}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.eyebrow}>STAFF DASHBOARD</Text>
                        <Text style={styles.title}>Students&apos; Union</Text>
                    </View>
                    <View style={styles.rolePill}>
                        <Text style={styles.rolePillText}>UCA Staff</Text>
                    </View>
                </View>

                { /* Societies: the main tile */}
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Societies, ${allSocieties.length}`}
                    onPress={() =>
                        router.push('/(tabs)/dashboard/societies')
                    } style={({ pressed }) => [styles.mainTile, pressed && styles.pressed]}
                >
                    <View style={styles.tileTop}>
                        <Text style={styles.mainTileLabel}>Societies</Text>
                        <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
                    </View>
                    <Text style={styles.mainTileCount}>{allSocieties.length}</Text>

                    <View style={styles.avatarRow}>
                        {allSocieties.slice(0, 4).map((s, i) => (
                            <Image
                                key={s.id}
                                source={s.image}
                                resizeMode="contain"
                                style={[styles.avatar, { backgroundColor: s.bg, marginLeft: i === 0 ? 0 : -8 }]}
                            />
                        ))}
                    </View>

                    <View style={styles.chipRow}>
                        <View style={styles.chip}>
                            <Text style={styles.chipText}>{countOf('active')} active</Text>
                        </View>
                        <View style={styles.chip}>
                            <Text style={styles.chipText}>{countOf('closed')} closed</Text>
                        </View>
                        <View style={styles.chip}>
                            <Text style={styles.chipText}>{countOf('archived')} archived</Text>
                        </View>
                    </View>
                </Pressable>

                { /* SU posts and SU events */}
                <View style={styles.tileGrid}>
                    <Pressable
                        accessibilityRole="button"
                        onPress={() =>
                            router.push('/(tabs)/dashboard/su-posts')}
                        style={({ pressed }) =>
                            [styles.smallTile, pressed && styles.pressed]}
                    >
                        <View style={[styles.iconBubble, { backgroundColor: '#DBEAFE' }]}>
                            <Ionicons name="megaphone-outline" size={18} color="#1D4ED8" />
                        </View>
                        <Text style={styles.smallTileLabel}>SU posts</Text>
                        <Text style={styles.smallTileCount}>{suAnnouncements.length}</Text>
                        <Text style={styles.smallTileSub} numberOfLines={2}>
                            {latestPost ? `Latest: ${latestPost.title}` : 'No posts yet'}
                        </Text>
                    </Pressable>

                    <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/(tabs)/dashboard/su-events')}
                    style={({ pressed }) => [ styles.smallTile, pressed && styles.pressed]}
                    >
                        <View style={[styles.iconBubble, { backgroundColor: '#EDE9FE' }]}>
                            <Ionicons name="calendar-outline" size={18} color="#7C3AED" />
                        </View>
                        <Text style={styles.smallTileLabel}>SU events</Text>
                        <Text style={styles.smallTileCount}>{suEvents.length}</Text>
                        <Text style={styles.smallTileSub} numberOfLines={2}>
                            {nextEvent ? `Next: ${nextEvent.dateLabel}, ${nextEvent.title}` : 'No events yet'}
                        </Text>
                    </Pressable>
                </View>

                { /* Demo: which society the president account manages */ }
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`President access, ${presidentSociety?.name ?? 'no society'}`}
                    onPress={() => router.push('/(tabs)/dashboard/president-access')}
                    style={({ pressed }) => [styles.accessTile, pressed && styles.pressed]}
                >
                    <View style={[styles.iconBubble, { backgroundColor: '#CCFBF1', marginBottom: 0 }]}>
                        <Ionicons name="key-outline" size={18} color="#0F766E" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.smallTileLabel}>President access</Text>
                        <Text style={styles.accessName} numberOfLines={1}>
                            {DEMO_USERS.president.name}: {presidentSociety?.name ?? 'No society'}
                        </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
                </Pressable>

                { /* Quick actions */ }
                <Text style={styles.sectionTitle}>Quick actions</Text>
                <View style={styles.quickRow}>
                    <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                        router.push('/(tabs)/dashboard/su-post-new')}
                        style={({ pressed }) =>
                        [styles.quickBtn, pressed && styles.pressed]}
                        >
                            <Ionicons name="megaphone-outline" size={18} color="#0F766E" />
                            <Text style={styles.quickText}>New SU post</Text>
                        </Pressable>
                        <Pressable
                        accessibilityRole="button"
                        onPress={() => router.push({ pathname: '/(tabs)/dashboard/event', 
                            params: { su: '1' } })}
                            style={({ pressed }) =>
                            [styles.quickBtn, pressed && styles.pressed]}
                            >
                                <Ionicons name="calendar-outline" size={18} color="#0F766E" />
                                <Text style={styles.quickText}>New SU event</Text>
                            </Pressable>
                </View>

                {/* For testing: clears every saved change on this device */}
                <Pressable accessibilityRole="button" hitSlop={8} onPress={resetDemoData} style={styles.resetBtn}>
                    <Text style={styles.resetText}>Reset demo data</Text>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
    content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 120 },
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
    eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: '#0D9488' },
    title: { fontSize: 26, fontWeight: '800', color: '#0F172A', marginTop: 2 },
    rolePill: { backgroundColor: '#E2E8F0', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
    rolePillText: { fontSize: 12, fontWeight: '600', color: '#1E293B' },

    mainTile: { backgroundColor: '#0F766E', borderRadius: 16, padding: 16, gap: 10, marginBottom: 12 },
    pressed: { opacity: 0.85 },
    tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    mainTileLabel: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
    mainTileCount: { fontSize: 40, fontWeight: '800', color: '#FFFFFF' },
    avatarRow: { flexDirection: 'row' },
    avatar: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#0F766E' },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    chip: { backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
    chipText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },

    tileGrid: { flexDirection: 'row', gap: 12 },
    smallTile: {
        flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
        borderRadius: 14, padding: 14, gap: 4,
    },
    iconBubble: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
    smallTileLabel: { fontSize: 13, fontWeight: '600', color: '#475569' },
    smallTileCount: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
    smallTileSub: { fontSize: 12, lineHeight: 16, color: '#64748B' },

    accessTile: {
        flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12,
        backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 14, padding: 14,
    },
    accessName: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginTop: 2 },

    resetBtn: { alignSelf: 'center', marginTop: 18, padding: 8 },
    resetText: { fontSize: 12, color: '#64748B', textDecorationLine: 'underline' },
        sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginTop: 22, marginBottom: 10 },
    quickRow: { flexDirection: 'row', gap: 12 },
    quickBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        height: 48, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
    },
    quickText: { fontSize: 14, fontWeight: '700', color: '#0F766E' },
});
