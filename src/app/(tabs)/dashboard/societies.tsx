import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useSocietyData, type SocietyStatus } from "@/context/society-data-context";
 
const FILTERS = ['all', 'closed', 'archived'] as const;
type Filter = (typeof FILTERS)[number];

const FILTER_LABELS: Record<Filter, string> = { all: 'All', closed: 'Closed', archived: 'Archived' };

// Every society (including archived ones) for staff to find and manage
export default function StaffSocietiesScreen() {
    const router = useRouter();
    const { allSocieties, getSocietyStatus } = useSocietyData();
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<Filter>('all');

    const countOf = (f: Filter) =>
        f === 'all' ? allSocieties.length :
    allSocieties.filter((s) => getSocietyStatus(s.id) === f).length;

    const q = query.trim().toLowerCase();
    const visible = allSocieties
    .filter((s) => s.name.toLowerCase().includes(q))
    .filter((s) => filter === 'all' ||
getSocietyStatus(s.id) === filter);

    return (
        <FlatList
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        data={visible}
        keyExtractor={(s) => s.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
            <View style={styles.listHeader}>
                <View style={styles.search}>
                    <Ionicons name="search" size={18} color="#64748B" />
                    <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search societies"
                    placeholderTextColor="#94A3B8"
                    style={styles.searchInput}
                    autoCorrect={false}
                    clearButtonMode="while-editing"
                    />
                </View>

                <View style={styles.filterRow}>
                    {FILTERS.map((f) => {
                        const selected = f === filter;
                        return (
                            <Pressable
                            key={f}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                            onPress={() => setFilter(f)}
                            style={[styles.filterChip, selected && styles.filterChipSelected]}
                            >
                                <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                                    {FILTER_LABELS[f]} {countOf(f)}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>No societies match.</Text>}
        renderItem={({ item }) => (
            <Pressable
            accessibilityRole="button"
            onPress={() =>
                router.push({ pathname: '/(tabs)/dashboard/society',
                    params: { societyId: item.id } })
                }
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
                >
                <Image source={item.image}
                resizeMode="contain" style={[styles.logo, { backgroundColor: item.bg }]} />
                <View style={{ flex: 1 }}>
                    <Text style={styles.name}
                    numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.meta}>{item.campus} · {item.price === 0 ? 'Free' :
                        `£${item.price.toFixed(2)}`} 
                        </Text>
                </View>
                <StatusBadge status=
                {getSocietyStatus(item.id)} />

            </Pressable>
        )}
        />
    );
}

// Nothing for active societies: only the exceptions stand out
function StatusBadge({ status }: { status: SocietyStatus }) {
    if (status === 'active') return null;
    const archived = status === 'archived';
    return (
        <View style={[styles.badge, archived ? styles.badgeArchived : styles.badgeClosed]}>
            <Text style={[styles.badgeText, { color: archived ? '#334155' : '#92400E' }]}>
                {archived ? 'Archived' : 'Closed'}
            </Text>
        </View>
    );

}
const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#F8FAFC' },
    content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 120 },
    listHeader: { gap: 12, marginBottom: 12 },
    search: {
        flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 12,
        borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
    },
    searchInput: { flex: 1, fontSize: 15, color: '#0F172A' },
    filterRow: { flexDirection: 'row', gap: 8 },
    filterChip: {
        height: 34, paddingHorizontal: 14, borderRadius: 999, justifyContent: 'center',
        backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
    },
    filterChipSelected: { backgroundColor: '#0D9488', borderColor: '#0D9488' },
    filterText: { fontSize: 13, fontWeight: '600', color: '#334155' },
    filterTextSelected: { color: '#FFFFFF' },

    row: {
        flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF',
        borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 12, marginBottom: 8,
    },
    logo: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
    name: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    meta: { fontSize: 13, color: '#64748B', marginTop: 2 },
    badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    badgeClosed: { backgroundColor: '#FEF3C7' },
    badgeArchived: { backgroundColor: '#E2E8F0' },
    badgeText: { fontSize: 11, fontWeight: '700' },
    empty: { textAlign: 'center', color: '#64748B', marginTop: 24 },
});