import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FormField } from '@/components/dashboard/form-field';
import { useSocietyData } from '@/context/society-data-context';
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
    const { createSuAnnouncement } = useSocietyData();

    const [tag, setTag] = useState<SuTag>('Societies');
    const [campus, setCampus] = useState<SuCampus>('All Campuses');
    const [title, setTitle] = useState('');
    const [summary, setSummary] = useState('');
    const [url, setUrl] = useState('');
    const [error, setError] = useState<string | null>(null);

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

        createSuAnnouncement({
            tag,
            campus,
            title: title.trim(),
            summary: summary.trim(),
            url: link || undefined,
        });
        router.back();
    };

    return (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
                    <Text style={styles.saveText}>Post announcement</Text>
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
    error: { fontSize: 13, color: '#DC2626' },
    saveBtn: { marginTop: 4, height: 48, borderRadius: 10, backgroundColor: '#0D9488', alignItems: 'center', justifyContent: 'center' },
    saveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});