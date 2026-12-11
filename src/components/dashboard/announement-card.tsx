import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { showAlert } from "@/components/app-alert";

import type { AnnouncementTag, SocietyAnnouncement } from "@/data/announcement";


export const TAG_STYLES: Record<AnnouncementTag, { bg: string; text: string }> 
= {
    Event: { bg: '#CCFBF1', text: '#115E59' },
    Session: { bg: '#DBEAFE', text: '#1E40AF' },
    General: { bg: '#F1F5F9', text: '#334155' },
    Other: { bg: '#EDE9FE', text: '#5B21B6' },
};

export function formatPostedAt(iso: string): string {
    const postedAt = new Date(iso);
    const now = new Date();

    // Compare calender days, a post from 11pm is "yesterday" if it's now 1am, even though it's only 2 hours ago.
    const startOfDay = (d:  Date) => 
        new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const days = Math.round((startOfDay(now) - startOfDay(postedAt)) / 86_400_000); // 86,400,000 ms in a day
    if (days <= 0) return 'Today';

    if (days === 1) return 'Yesterday';

    if (days < 7) return `${days} days ago`;
    const weeks = Math.floor(days / 7);
    if (weeks < 5) return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;

    return postedAt.toLocaleDateString(undefined, { year: 'numeric', month: 'short'});
}

export function confirmDeleteAnnouncement(title: string, onConfirm: () => void) {
    const message = `${title} will be removed from your society page and Home.`;

    // showAlert works on phone and web (window.confirm is blocked in embedded previews)
    showAlert(
        'Delete announcement?',
        message,
        [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: onConfirm },
        ],
    );
}

export function TagChip({ tag }: { tag: AnnouncementTag }) {
    const colors = TAG_STYLES[tag];
    return (
       <View style={[styles.chip, { backgroundColor: colors.bg }]}>
            <Text style={[styles.chipText, { color: colors.text }]}>{tag}</Text>
        </View>
    );
}

type Props = {
    announcement: SocietyAnnouncement;
    // full: photo under the text (students), compact: small thumbnail on the left (dashboard)
    layout?: 'full' | 'compact';
    meta?: string;
    onEdit?: () => void;
    onDelete?: () => void;
    children?: ReactNode;
};

export function AnnouncementCard({ announcement, layout = 'full', meta, onEdit, onDelete, children }: Props) {
    const { tag, title, message, imageUri, createdAt } = announcement;
    const isCompact = layout === 'compact';

    return (
       <View style={styles.card}>
            <View style={isCompact ? styles.compactRow : undefined}>
                {isCompact && !!imageUri && (
                    <Image source={{ uri: imageUri }} style={styles.thumb} resizeMode="cover" />
                )}

                <View style={[styles.body, isCompact && styles.bodyCompact]}>
                    <View style={styles.topRow}>
                        <TagChip tag={tag} />
                        <Text style={styles.meta}>{meta ?? formatPostedAt(createdAt)}</Text>
                        {onEdit && (
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Edit ${title}`}
                                hitSlop={10}
                                onPress={onEdit}
                                style={styles.editBtn}
                            >
                                <Ionicons name="pencil-outline" size={18} color="#0D9488" />
                            </Pressable>
                        )}
                        {onDelete && (
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Delete ${title}`}
                                hitSlop={10}
                                onPress={onDelete}
                                style={[styles.deleteBtn, onEdit && styles.deleteBtnAfterEdit]}
                            >
                                <Ionicons name="trash-outline" size={18} color="#B91C1C" />
                            </Pressable>
                        )}
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    {message.length > 0 && (
                        <Text style={styles.message} numberOfLines={isCompact ? 2 : undefined}>
                            {message}
                        </Text>
                    )}
                </View>
            </View>

            {!isCompact && !!imageUri && (
                <Image source={{ uri: imageUri }} style={styles.fullImage} resizeMode="cover" />
            )}

            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
    },
    compactRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    body: { gap: 4 },
    bodyCompact: { flex: 1 },
    topRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    chip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    chipText: { fontSize: 11, fontWeight: '700' },
    meta: { fontSize: 12, color: '#64748B' },
    // The first action button pushes itself to the right edge
    editBtn: { marginLeft: 'auto', padding: 4 },
    deleteBtn: { marginLeft: 'auto', padding: 4 },
    deleteBtnAfterEdit: { marginLeft: 0 },
    title: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    message: { fontSize: 13.5, lineHeight: 19, color: '#475569' },
    thumb: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#1F2937' },
    fullImage: {
        width: '100%',
        height: 150,
        marginTop: 10,
        borderRadius: 8,
        backgroundColor: '#1F2937',
    },
});

