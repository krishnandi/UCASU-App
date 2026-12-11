import { useAuth } from '@/context/auth-context';
import { isSuEvent, SU_HOST_NAME } from '@/data/su-announcements';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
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
import { EventDateTimeField } from '@/components/EventDateTimeField';
import { useSocietyData } from '@/context/society-data-context';
import type { CampusEvent } from '@/data/events';
import { useMySociety } from '@/hooks/use-my-society';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

const CATEGORIES: CampusEvent['category'][] = ['Social', 'Workshop', 'Showcase'];
const EVENT_CAMPUSES: CampusEvent['campus'][] = ['Farnham', 'Epsom', 'Canterbury'];

// true when the society's campus is one of the three event campuses
function isEventCampus(value: string): value is CampusEvent['campus'] {
    return (EVENT_CAMPUSES as string[]).includes(value);
}

function nextFullHour(from: Date = new Date()): Date {
    const next = new Date(from);
    next.setMinutes(0, 0, 0);
    next.setHours(next.getHours() + 1);
    return next;
}

// New event when there is no eventId in the URL, edit otherwise
export default function EventFormScreen() {
    const { eventId, su } = useLocalSearchParams<{ eventId?: string; su?: string }>();
    const router = useRouter();
    const { currentUser } = useAuth();
    const { society } = useMySociety();
    const { getEvent, createEvent, createSuEvent, updateEvent, deleteEvent } = useSocietyData();

    const existing = getEvent(eventId);

    // Staff post SU events from the hub (su=1) or edit one that already exists
    const isSu = currentUser.role === 'staff' && (existing ? isSuEvent(existing) : su === '1');

    const [campus, setCampus] = useState<CampusEvent['campus']>(existing?.campus ?? 'Farnham');
    const [imageUri, setImageUri] = useState<string | undefined>(existing?.imageUri || undefined);
    const [isPicking, setIsPicking] = useState(false);
    const [description, setDescription] = useState(existing?.description ?? '');
    const [error, setError] =useState<string | null>(null);

    const [title, setTitle] = useState(existing?.title ?? '');
    const [venue, setVenue] = useState(existing?.venue ?? '');
    const [startsAt, setStartsAt] = useState<Date>(() => {
        const saved = existing ? new Date(existing.startsAt) : null;
        return saved && !Number.isNaN(saved.getTime()) ? saved : nextFullHour();
    });
    const [price, setPrice] = useState(existing ? String(existing.price) : '0');
    const [category, setCategory] = useState<CampusEvent['category']>(
        existing?.category ?? 'Social'
    );
  

    if (!isSu && !society) return null;

    if (eventId && !existing) {
        return <Text style={styles.message}>Event not found.</Text>;
    }

    // Presidents can only edit their own society's events
    if (!isSu && existing && existing.societyId !== society?.id) {
        return <Text style={styles.message}>You can only edit your own society&apos;s events.
        </Text>;
    }

    const pickImage = async () => {
            if (isPicking) return; // ignore extra taps while the library is opening
            setIsPicking(true);
            try {
                const result = await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ['images'],
                    allowsEditing: true,
                    aspect: [16, 9],
                    quality: 0.8,
                });
                if (!result.canceled) {
                    setImageUri(result.assets[0].uri);
                }
            } finally {
                setIsPicking(false);
            }
        };

    const handleSave = () => {
        console.log('save pressed', { title, venue, startsAt, price });

        const priceNum = Number(price);
        if (!title.trim() || !venue.trim()) {
            setError('Title and venue are required.');
            return;
        }
        if (price.trim() === '' || Number.isNaN(priceNum) || priceNum < 0) {
            setError('Price must be a number, 0 or more.');
            return;
        }

        const fields = {
            title: title.trim(),
            venue: venue.trim(),
            startsAt: startsAt.toISOString(),
            price: priceNum,
            category,
            description: description.trim(),
        };

        if (existing) {
            const patch = { ...fields, imageUri: imageUri ?? '' };
            updateEvent(existing.id, isSu ? {...patch, campus } : patch);
        } else if (isSu) {
            createSuEvent({ ...fields, campus, imageUri });
        } else if (society) {
            createEvent({
                ...fields,
                imageUri,
                societyId: society.id,
                campus: isEventCampus(society.campus) ? society.campus : 'Farnham',
            });
        }
        router.back();
    };

    const handleDelete = () => {
        if (!existing) return;

        const remove = () => {
            router.back();
            deleteEvent(existing.id);
        };

        // Use the brower's confirm for web
        if (Platform.OS === 'web') { 
            if (window.confirm(`Delete "${existing.title}"?`)) remove();
            return;
        }

        Alert.alert('Delete event?', `"${existing.title}" will be removed for everyone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: remove },
            ]);
    };

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Stack.Screen options={{ title: existing ? 'Edit event' : isSu ? 'New SU event' : 'New event' }} />

            <ScrollView
                contentInsetAdjustmentBehavior="automatic"
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled">
                <FormField label="Title" value={title} onChangeText={setTitle} />
                <FormField
                    label="Venue"
                    value={venue}
                    onChangeText={setVenue}
                    placeholder="e.g. Glasshouse"
                    hint={existing && venue !== existing.venue ? `Was: ${existing.venue}` : undefined}
                />

                <View style={styles.row}>
                    <View style={styles.dateCol}>
                        <EventDateTimeField
                            label="Date and time"
                            value={startsAt}
                            onChange={setStartsAt}
                        />
                    </View>
                    <View style={styles.flex}>
                        <FormField
                            label="Price (£)"
                            value={price}
                            onChangeText={setPrice}
                            keyboardType="decimal-pad"
                        />
                    </View>
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Category</Text>
                    <View style={styles.chipRow}>
                        {CATEGORIES.map((c) => {
                            const active = c === category;
                            return (
                                <Pressable
                                    key={c}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    onPress={() => setCategory(c)}
                                    style={[styles.chip, active && styles.chipActive]}
                                >
                                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                        {c}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                {isSu && (
                    <View style={styles.field}>
                        <Text style={styles.label}>Campus · hosted by {SU_HOST_NAME}</Text>
                        <View style={styles.chipRow}>
                            {EVENT_CAMPUSES.map((c) => {
                                const active = c === campus;
                                return (
                                    <Pressable
                                    key={c}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    onPress={() => setCampus(c)}
                                    style={[styles.chip, active && styles.chipActive]}
                                    >
                                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </View>
                )}

                                {/* Photo: every event, society or SU */}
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
                            style={({ pressed }) => [styles.photoBtn, (pressed || isPicking) && styles.photoBtnActive]}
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
                    label="Description"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                />

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <Pressable accessibilityRole="button" style={styles.saveBtn} onPress={handleSave}>
                    <Text style={styles.saveText}>{existing ? 'Save changes' : 'Create Event'}
                    </Text>
                </Pressable>

                {existing ? (
                    <Pressable accessibilityRole="button" style={styles.deleteBtn}
                    onPress={handleDelete}>
                        <Text style={styles.deleteText}>Delete event</Text>
                    </Pressable>
                    ) : null}
            </ScrollView>
        </KeyboardAvoidingView>
    );



}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    content: { padding: 18, paddingBottom: 120, gap: 14 },
    message: { padding: 18, fontSize: 14, color: '#334155' },
    row: { flexDirection: 'row', gap: 10 },
    dateCol: { flex: 2 }, // wider than price so the full date fits
    field: { gap: 6 },
    label: { fontSize: 13, fontWeight: '600', color: '#334155' },
    chipRow: { flexDirection: 'row', gap: 8 },
    chip: {
        height: 38,
        paddingHorizontal: 14,
        justifyContent: 'center',
        borderRadius: 999,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        backgroundColor: '#FFFFFF',
    },
    chipActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
    chipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
    chipTextActive: { color: '#FFFFFF' },
    error: { fontSize: 13, color: '#DC2626' },
    saveBtn: {
        marginTop: 4,
        height: 48,
        borderRadius: 10,
        backgroundColor: '#0D9488',
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

    deleteBtn: {
        height: 48,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#FCA5A5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteText: { fontSize: 15, fontWeight: '700', color: '#DC2626' },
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
    photoBtnActive: { backgroundColor: '#F0FDFA', borderColor: '#0D9488' },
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
});

