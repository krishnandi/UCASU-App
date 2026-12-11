import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { showAlert } from '@/components/app-alert';

import { formatPostedAt } from '@/components/dashboard/announement-card';
import { useSocietyData } from '@/context/society-data-context';

// Ask before removing a post from everyone's Home feed
function confirmDeleteSuPost(title: string, onConfirm: () => void) {
    const message = `"${title}" will be removed from Home for every student.`;
    showAlert('Delete SU post?', message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onConfirm },
    ]);
}

// Every SU post on Home, newest first. Staff can edit or delete any of them, including the original 5.
export default function SuPostsScreen() {
    const router = useRouter();
    const { suAnnouncements, deleteSuAnnouncement } = useSocietyData();

    return (
        <FlatList
            style={styles.screen}
            contentContainerStyle={styles.content}
            contentInsetAdjustmentBehavior="automatic"
            data={suAnnouncements}
            keyExtractor={(a) => a.id}
            ListHeaderComponent={
                <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/(tabs)/dashboard/su-post-new')}
                    style={({ pressed }) => [styles.newBtn, pressed && styles.pressed]}
                >
                    <Ionicons name="add" size={18} color="#FFFFFF" />
                    <Text style={styles.newBtnText}>New SU post</Text>
                </Pressable>
            }
            ListEmptyComponent={<Text style={styles.empty}>No SU posts yet.</Text>}
            renderItem={({ item }) => (
                <View style={styles.card}>
                    <View style={{ flex: 1, gap: 4 }}>
                        <View style={styles.metaRow}>
                            <Text style={styles.tag}>{item.tag}</Text>
                            <Text style={styles.meta}>
                                {item.campus} • {item.date ?? formatPostedAt(item.createdAt ?? '')}
                            </Text>
                        </View>
                        <Text style={styles.title}>{item.title}</Text>
                        <Text style={styles.summary} numberOfLines={2}>{item.summary}</Text>
                    </View>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Edit SU post: ${item.title}`}
                        hitSlop={8}
                        onPress={() => router.push({ pathname: '/(tabs)/dashboard/su-post-new', params: { postId: item.id } })}
                        style={styles.trash}
                    >
                        <Ionicons name="pencil-outline" size={18} color="#0D9488" />
                    </Pressable>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Delete SU post: ${item.title}`}
                        hitSlop={8}
                        onPress={() => confirmDeleteSuPost(item.title, () => deleteSuAnnouncement(item.id))}
                        style={styles.trash}
                    >
                        <Ionicons name="trash-outline" size={18} color="#64748B" />
                    </Pressable>
                </View>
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
    card: {
        flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#FFFFFF',
        borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 14, marginBottom: 10,
    },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    tag: {
        fontSize: 11, fontWeight: '700', color: '#1E40AF', backgroundColor: '#DBEAFE',
        paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: 'hidden',
    },
    meta: { fontSize: 12, color: '#64748B' },
    title: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    summary: { fontSize: 13.5, lineHeight: 19, color: '#475569' },
    trash: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginTop: -8, marginRight: -8 },
    empty: { textAlign: 'center', color: '#64748B', marginTop: 24 },
});