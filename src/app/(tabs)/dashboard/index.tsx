import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSocietyData } from '@/context/society-data-context';
import { useMySociety } from '@/hooks/use-my-society';




export default function DashboardScreen() {
    const router = useRouter();
    const { society, events } = useMySociety();

    const { resetDemoData } = useSocietyData();

    if (!society) {
        return (
            <SafeAreaView style={styles.centered}>
                <Text style={styles.meta}>
                    Your society could not be found.
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.eyebrow}>PRESIDENT DASHBOARD</Text>
                        <Text style={styles.title}>{society.name}</Text>
                    </View>
                    <View style={styles.rolePill}>
                        <Text style={styles.rolePillText}>Society President</Text>
                    </View>
                </View>

                { /* Society Image */}
                <View style={styles.card}>
                    <View style={styles.societyRow}>
                        <Image source={society.image}
                            style={[styles.logo, { backgroundColor: society.bg }]}
                            resizeMode="contain"
                        />

                        <View style={{ flex: 1 }}>
                            <Text style={styles.cardTitle}>{society.name}</Text>
                            <Text style={styles.meta}>
                                {society.campus} ·{' '}
                                {society.price === 0 ? 'Free' : `£${society.price.toFixed(2)} / year`}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.about} numberOfLines={3}>
                        {society.about}
                    </Text>

                    <View style={styles.buttonRow}>
                        <Pressable
                        style={styles.secondaryBtn}
                        onPress={() =>
                            router.push({
                                pathname: '/(tabs)/dashboard/preview',
                                params: { id: society.id },
                            })
                        }
                        >
                            <Ionicons name="eye-outline" size={16} color="#111827" />
                            <Text style={styles.secondaryBtnText}>Student preview</Text>
                        </Pressable>
                        <Pressable
                        style={styles.secondaryBtn}
                        onPress={() => router.push('/(tabs)/dashboard/edit-society')}
                        >
                            <Ionicons name="pencil-outline" size={16} color="#111827" />
                            <Text style={styles.secondaryBtnText}>Edit info</Text>
                        </Pressable>
                    </View>
                </View>

                { /* Events */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Events ({events.length})</Text>
                    <Pressable style={styles.primaryBtn} onPress={() =>
                        router.push('/(tabs)/dashboard/event')}>
                            <Ionicons name="add" size={16} color="#FFFFFF" />
                            <Text style={styles.primaryBtnText}>New event</Text>
                        </Pressable>
                </View>

                {events.length === 0 ? (
                    <View style={styles.empty}>
                    <Text style={styles.emptyTitle}>It&apos;s quiet here...</Text>
                    <Text style={styles.emptySub}>Tap New event to plan your first one</Text>
                    </View>
                ) : (
                    events.map((ev) => (
                        <Pressable 
                        key={ev.id}
                        onPress={() =>
                            router.push({ pathname: '/(tabs)/dashboard/event', params: {
                                eventId: ev.id }})
                        }
                        style={({ pressed }) => [styles.eventRow, pressed && {
                            opacity: 0.85}]}
                            >
                            <Image source={ev.image}
                                style={styles.eventThumb}
                                resizeMode="cover"
                            />

                            <View style={{ flex: 1 }}>
                                <Text style={styles.cardTitle}>{ev.title}</Text>
                                <Text style={styles.meta}>
                                    {ev.dateLabel} · {ev.venue}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
                        </Pressable>
                    ))
                )}

{/* For testing: clears every saved change on this device */}
                <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={resetDemoData}
                style={styles.resetBtn}
                >
                    <Text style={styles.resetText}>Reset demo data</Text>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 120 },
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
    eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: '#0D9488' },
    title: { fontSize: 26, fontWeight: '800', color: '#0F172A', marginTop: 2 },
    rolePill: { backgroundColor: '#E2E8F0', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
    rolePillText: { fontSize: 12, fontWeight: '600', color: '#1E293B' },
    empty: { paddingVertical: 6 },
    emptyTitle: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
    emptySub: { fontSize: 13, color: '#64748B', marginTop: 2 },
    card: { 
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 14,
         padding: 15,
        marginBottom: 22,
        gap: 12,
    },
    societyRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    logo: { width: 52, height: 52, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
    cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    meta: { fontSize: 13, color: '#64748B', marginTop: 2 },
    about: { fontSize: 13.5, lineHeight: 19, color: '#475569'},

    buttonRow: { flexDirection: 'row', gap: 8},
    secondaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        height: 36, 
        paddingHorizontal: 14,
        borderRadius: 999,
        backgroundColor: '#F1F5F9',
    },
    secondaryBtnText: { fontSize: 13, fontWeight: '600', color: '#111827'},
    sectionHeader: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: 10,
     },
     sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
        eventRow: { 
            flexDirection: 'row', 
            alignItems: 'center', 
            gap: 12, 
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: '#E2E8F0',
            borderRadius: 12,
            padding: 12,
            marginBottom: 10,
         },
            eventThumb: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#1F2937' },

            primaryBtn: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                height: 36,
                paddingHorizontal: 14,
                borderRadius: 999,
                backgroundColor: '#0D9488',
            },
            primaryBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },

            resetBtn: { alignSelf: 'center', marginTop: 18, padding: 8 },
            resetText: { fontSize: 12, color: '#64748B', textDecorationLine: 'underline' },
    });

