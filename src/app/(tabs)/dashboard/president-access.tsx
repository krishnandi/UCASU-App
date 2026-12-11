import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuth } from '@/context/auth-context';
import { useSocietyData } from '@/context/society-data-context';
import { DEMO_USERS } from '@/data/auth';

// Staff only: pick which society the demo president manages.
// Next time someone logs in as president, they get this society's dashboard.
export default function PresidentAccessScreen() {
    const { currentUser, presidentSocietyId, setPresidentSocietyId } = useAuth();
    const { allSocieties, getSociety, getSocietyStatus } = useSocietyData();
    const [query, setQuery] = useState('');

    if (currentUser.role !== 'staff') {
        return <Redirect href="/(tabs)/dashboard" />;
    }

    const current = getSociety(presidentSocietyId);
    const q = query.trim().toLowerCase();
    const visible = allSocieties.filter((s) => s.name.toLowerCase().includes(q));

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
                <View style={styles.header}>
                    <View style={styles.currentCard}>
                        <Text style={styles.currentLabel}>{DEMO_USERS.president.name} manages</Text>
                        <Text style={styles.currentName}>{current?.name ?? 'No society'}</Text>
                        <Text style={styles.currentHint}>
                            Log in as Society President to see this society&apos;s dashboard.
                        </Text>
                    </View>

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
                </View>
            }
            ListEmptyComponent={<Text style={styles.empty}>No societies match.</Text>}
            renderItem={({ item }) => {
                const selected = item.id === presidentSocietyId;
                // Archived societies are hidden from students, so they can't have a president
                const archived = getSocietyStatus(item.id) === 'archived';
                return (
                    <Pressable
                        accessibilityRole="radio"
                        accessibilityState={{ selected, disabled: archived }}
                        accessibilityLabel={`${item.name}${archived ? ', archived' : ''}`}
                        disabled={archived}
                        onPress={() => setPresidentSocietyId(item.id)}
                        style={({ pressed }) => [
                            styles.row,
                            selected && styles.rowSelected,
                            archived && styles.rowDisabled,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Image
                            source={item.image}
                            resizeMode="contain"
                            style={[styles.logo, { backgroundColor: item.bg }]}
                        />
                        <View style={styles.rowText}>
                            <Text style={styles.rowName} numberOfLines={1}>{item.name}</Text>
                            {archived && <Text style={styles.rowMeta}>Archived, restore it first</Text>}
                        </View>
                        <Ionicons
                            name={selected ? 'radio-button-on' : 'radio-button-off'}
                            size={22}
                            color={selected ? '#0D9488' : '#CBD5E1'}
                        />
                    </Pressable>
                );
            }}
        />
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#F8FAFC' },
    content: { padding: 18, paddingBottom: 120 },
    header: { gap: 14, marginBottom: 14 },
    currentCard: { backgroundColor: '#0F766E', borderRadius: 14, padding: 16, gap: 4 },
    currentLabel: { fontSize: 12, fontWeight: '700', color: '#CCFBF1', letterSpacing: 0.5 },
    currentName: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
    currentHint: { fontSize: 12, color: '#CCFBF1', marginTop: 2 },
    search: {
        flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 12,
        borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#FFFFFF',
    },
    searchInput: { flex: 1, fontSize: 15, color: '#0F172A' },
    row: {
        flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF',
        borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 12, marginBottom: 8,
    },
    rowSelected: { borderColor: '#0D9488', backgroundColor: '#F0FDFA' },
    rowDisabled: { opacity: 0.5 },
    pressed: { opacity: 0.85 },
    logo: { width: 40, height: 40, borderRadius: 20 },
    rowText: { flex: 1, gap: 2 },
    rowName: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
    rowMeta: { fontSize: 12, color: '#64748B' },
    empty: { textAlign: 'center', color: '#64748B', marginTop: 24 },
});
