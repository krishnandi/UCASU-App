
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { TAG_STYLES } from '@/components/dashboard/announement-card';
import { FormField } from '@/components/dashboard/form-field';
import { useSocietyData } from '@/context/society-data-context';
import { pickPhoto } from '@/utils/pick-photo';
import { ANNOUNCEMENT_TAGS, type AnnouncementTag } from '@/data/announcement';
import { useMySociety } from '@/hooks/use-my-society';

// One screen for both posting and editing. Pass announcementId to edit an existing post.
export default function NewAnnouncementScreen() {
    const router = useRouter();
    const { createAnnouncement, getAnnouncement, updateAnnouncement } = useSocietyData();
    const { society } = useMySociety();
    const { announcementId } = useLocalSearchParams<{ announcementId?: string }>();

    // Only edit posts that belong to the society being managed
    const found = getAnnouncement(announcementId);
    const existing = found && found.societyId === society?.id ? found : undefined;

    // Start the form with the post's current values when editing
    const [title, setTitle] = useState(existing?.title ?? '');
    const [message, setMessage] = useState(existing?.message ?? '');
    const [tag, setTag] = useState<AnnouncementTag>(existing?.tag ?? 'General');
    const [imageUri, setImageUri] = useState<string | undefined>(existing?.imageUri);

    // True while the photo library is opening or the user is choosing.
    const [isPicking, setIsPicking] = useState(false);

    if (!society) return null;

    const canPost = title.trim().length > 0;

    const pickImage = async () => {
        if (isPicking) return; // ignore extra taps while the library is opening
        setIsPicking(true);
        try {
            // pickPhoto keeps the image data, so it still shows after a reload
            const photo = await pickPhoto();
            if (photo) setImageUri(photo);
        } finally {
            setIsPicking(false);
        }
    };

    const handlePost = () => {
        if (!canPost) return;
        if (existing) {
            updateAnnouncement(existing.id, {
                tag,
                title: title.trim(),
                message: message.trim(),
                imageUri,
            });
            router.back();
            return;
        }
        createAnnouncement({
            societyId: society.id,
            tag,
            title: title.trim(),
            message: message.trim(),
            imageUri,
        });
        router.back();
    };
    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Stack.Screen options={{ title: existing ? 'Edit announcement' : 'New announcement', headerShown: true, headerTintColor: '#0D9488' }} />
            <ScrollView
                contentInsetAdjustmentBehavior="automatic"
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.field}>
                    <Text style={styles.label}>Type</Text>
                    <View style={styles.chipRow}>
                        {ANNOUNCEMENT_TAGS.map((t) => {
                            const active = t === tag;
                            const colors = TAG_STYLES[t];
                            return (
                                <Pressable
                                    key={t}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    onPress={() => setTag(t)}
                                    style={[
                                        styles.chip,
                                        active && { backgroundColor: colors.bg, borderColor: colors.text },
                                    ]}
                                >
                                    <Text style={[styles.chipText, active && { color: colors.text }]}>
                                        {t}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                <FormField
                    label="Title"
                    value={title}
                    onChangeText={setTitle}
                    placeholder="e.g. No session this week"
                />
                <FormField
                    label="Message"
                    value={message}
                    onChangeText={setMessage}
                    multiline
                />

                <View style={styles.field}>
                    <Text style={styles.label}>Photo (optional)</Text>
                    {imageUri ? (
                        <View>
                            <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="cover" />
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Remove photo"
                                hitSlop={8}
                                onPress={() => setImageUri(undefined)}
                                style={styles.removeBtn}
                            >
                                <Ionicons name="close" size={16} color="#FFFFFF" />
                            </Pressable>
                        </View>
                    ) : (

                        // The button that opens the library.
                        <Pressable
                            accessibilityRole="button"
                            accessibilityState={{ busy: isPicking, disabled: isPicking }}
                            disabled={isPicking}
                            onPress={pickImage}
                            style={({ pressed }) => [
                                styles.photoBtn,
                                (pressed || isPicking) && styles.photoBtnActive,
                            ]}
                        >
                            {isPicking ? (
                                <>
                                    <ActivityIndicator color="#0D9488" />
                                    <Text style={styles.photoBtnText}>Opening photo library…</Text>
                                </>
                            ) : (
                                <>
                                    <Ionicons name="image-outline" size={20} color="#0D9488" />
                                    <Text style={styles.photoBtnText}>Add a photo</Text>
                                </>
                            )}
                        </Pressable>
                    )}
                </View>

                <Text style={styles.hint}>Students see this on your society page and on Home.</Text>

                <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !canPost }}
                    disabled={!canPost}
                    onPress={handlePost}
                    style={[styles.saveBtn, !canPost && styles.saveBtnDisabled]}
                >
                    <Text style={styles.saveText}>{existing ? 'Save changes' : 'Post announcement'}</Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    content: { padding: 18, paddingBottom: 120, gap: 14 },
    field: { gap: 6 },
    label: { fontSize: 13, fontWeight: '600', color: '#334155' },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        height: 38,
        paddingHorizontal: 14,
        justifyContent: 'center',
        borderRadius: 999,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        backgroundColor: '#FFFFFF',
    },
    chipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
    photoBtn: {
        height: 96,
        borderRadius: 10,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: '#94A3B8',
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    photoBtnText: { fontSize: 13, fontWeight: '600', color: '#0D9488' },
    preview: { width: '100%', aspectRatio: 16 / 9, borderRadius: 10, backgroundColor: '#1F2937' },
    removeBtn: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    hint: { fontSize: 12, color: '#64748B' },
    saveBtn: {
        marginTop: 4,
        height: 48,
        borderRadius: 10,
        backgroundColor: '#0D9488',
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveBtnDisabled: { backgroundColor: '#99D5CF' },
    saveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
    photoBtnActive: { backgroundColor: '#F0FDFA', borderColor: '#0D9488' },
});