import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { FormField } from '@/components/dashboard/form-field';
import { useSocietyData } from '@/context/society-data-context';
import { pickPhoto } from '@/utils/pick-photo';
import { SU_CAMPUSES, SU_HOST_NAME, SU_TAGS, type SuCampus, type SuTag } from '@/data/su-announcements';

// Row of pill buttons where exactly one is selected
function ChoiceChips<T extends string>({ options, value, onChange }: {
    options: readonly T[];
    value: T;
    onChange: (next: T) => void;
}) {
    return (
        <View style={styles.chipRow}>
            {options.map((o) => {
                const active = o === value;
                return (
                    <Pressable
                        key={o}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => onChange(o)}
                        style={[styles.chip, active && styles.chipActive]}
                    >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{o}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

export default function NewSuPostScreen() {
    const router = useRouter();
    const { createSuAnnouncement, getSuAnnouncement, updateSuAnnouncement } = useSocietyData();

    // Pass postId to edit an existing SU post instead of making a new one
    const { postId } = useLocalSearchParams<{ postId?: string }>();
    const existing = getSuAnnouncement(postId);

    const [tag, setTag] = useState<SuTag>(existing?.tag ?? 'Societies');
    const [campus, setCampus] = useState<SuCampus>(existing?.campus ?? 'All Campuses');
    const [title, setTitle] = useState(existing?.title ?? '');
    const [summary, setSummary] = useState(existing?.summary ?? '');
    const [url, setUrl] = useState(existing?.url ?? '');
    const [imageUri, setImageUri] = useState<string | undefined>(existing?.imageUri);
    const [isPicking, setIsPicking] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const pickImage = async () => {
        if (isPicking) return;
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
        if (!title.trim() || !summary.trim()) {
            setError('Title and message are required.');
            return;
        }
        // Linking.openURL on Home only opens full web addresses
        const link = url.trim();
        if (link && !/^https?:\/\//.test(link)) {
            setError('Link must start with https://');
            return;
        }

        if (existing) {
            updateSuAnnouncement(existing.id, {
                tag,
                campus,
                title: title.trim(),
                summary: summary.trim(),
                url: link || undefined,
                imageUri,
            });
            router.back();
            return;
        }

        createSuAnnouncement({
            tag,
            campus,
            title: title.trim(),
            summary: summary.trim(),
            url: link || undefined,
            imageUri,
        });
        router.back();
    };

    return (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <Stack.Screen options={{ title: existing ? 'Edit SU post' : 'New SU post' }} />
            <ScrollView
                contentInsetAdjustmentBehavior="automatic"
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.postingAs}>
                    <View style={styles.suBadge}><Text style={styles.suBadgeText}>SU</Text></View>
                    <View>
                        <Text style={styles.postingLabel}>Posting as</Text>
                        <Text style={styles.postingName}>{SU_HOST_NAME}</Text>
                    </View>
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Type</Text>
                    <ChoiceChips options={SU_TAGS} value={tag} onChange={setTag} />
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Who sees it</Text>
                    <ChoiceChips options={SU_CAMPUSES} value={campus} onChange={setCampus} />
                </View>

                <FormField label="Title" value={title} onChangeText={setTitle} placeholder="Winter Social tickets on sale" />
                <FormField label="Message" value={summary} onChangeText={setSummary} multiline />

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

                <FormField
                    label="Link (optional)"
                    value={url}
                    onChangeText={setUrl}
                    placeholder="https://www.ucasu.com/…"
                    keyboardType="url"
                    autoCapitalize="none"
                    autoCorrect={false}
                    hint="Shows at the top of Home for students at the chosen campus."
                />

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <Pressable accessibilityRole="button" style={styles.saveBtn} onPress={handlePost}>
                    <Text style={styles.saveText}>{existing ? 'Save changes' : 'Post announcement'}</Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    content: { padding: 18, paddingBottom: 120, gap: 14 },
    postingAs: {
        flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12,
        backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
    },
    suBadge: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#0D9488', alignItems: 'center', justifyContent: 'center' },
    suBadgeText: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },
    postingLabel: { fontSize: 12, color: '#64748B' },
    postingName: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    field: { gap: 6 },
    label: { fontSize: 13, fontWeight: '600', color: '#334155' },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        height: 38, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 999,
        borderWidth: 1, borderColor: '#CBD5E1', backgroundColor: '#FFFFFF',
    },
    chipActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
    chipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
    chipTextActive: { color: '#FFFFFF' },
    photoBtn: {
        height: 96, borderRadius: 10, borderWidth: 1, borderStyle: 'dashed',
        borderColor: '#94A3B8', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', gap: 4,
    },
    photoBtnActive: { backgroundColor: '#F0FDFA', borderColor: '#0D9488' },
    photoBtnText: { fontSize: 13, fontWeight: '600', color: '#0D9488' },
    preview: { width: '100%', aspectRatio: 16 / 9, borderRadius: 10, backgroundColor: '#1F2937' },
    removeBtn: {
        position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: 14,
        backgroundColor: 'rgba(15, 23, 42, 0.7)', alignItems: 'center', justifyContent: 'center',
    },
    error: { fontSize: 13, color: '#DC2626' },
    saveBtn: { marginTop: 4, height: 48, borderRadius: 10, backgroundColor: '#0D9488', alignItems: 'center', justifyContent: 'center' },
    saveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});