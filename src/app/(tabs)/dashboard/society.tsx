import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { ActionSheetIOS, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { showAlert } from '@/components/app-alert';
import { useAuth } from '@/context/auth-context';
import { DEMO_USERS } from '@/data/auth';
import { AnnouncementCard, confirmDeleteAnnouncement } from '@/components/dashboard/announement-card';
import { useSocietyData, type SocietyStatus } from '@/context/society-data-context';
import { useMySociety } from '@/hooks/use-my-society';

type Tab = 'events' | 'announcements';


// Label and colours for the chip under the society name
const STATUS_CHIP: Record<SocietyStatus, {
    label: string; bg: string; fg: string;
    dot: string
}> = {
    active: { label: 'Accepting members', bg: '#F0FDFA', fg: '#0F766E', dot: '#0D9488' },
    closed: { label: 'Not accepting members', bg: '#FEF3C7', fg: '#92400E', dot: '#D97706' },
    archived: { label: 'Archived', bg: '#E2E8F0', fg: '#334155', dot: '#64748B' },
};


export default function StaffSocietyScreen() {
    const router = useRouter();
    const { society, events, announcements } = useMySociety();
    const { getSocietyStatus, deleteAnnouncement, setSocietyClosed, archiveSociety, restoreSociety, deleteSociety } = useSocietyData();
    const [tab, setTab] = useState<Tab>('events');
    const { presidentSocietyId, setPresidentSocietyId } = useAuth();

    if (!society) {
        return (
            <View style={styles.centered}>
                <Text style={styles.meta}>Society not found.</Text>
            </View>
        );
    }

    const status = getSocietyStatus(society.id);
    const isArchived = status === 'archived';
    const chip = STATUS_CHIP[status];

    // Every screen opened from here manages this society
    const params = { societyId: society.id };

    const isClosed = status === 'closed';

    const confirmArchive = () => {
        showAlert(
            `Archive ${society.name}?`,
            "Student won't see it, its events or its announcements. You can restore it anytime.",
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Archive', onPress:  () => archiveSociety(society.id) },
            ]
        );
    };

    // "1 event", "3 events"
    const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

    const confirmDelete= () => {
        showAlert(
            `Delete ${society.name}?`,
            `This permanently removes the society, its ${count(events.length, 'event')} and ${count(announcements.length, 'announcement')} for everyone. This can't be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', 
                    style: 'destructive', // The button is red
                    onPress:  () => {
                        router.back();
                        deleteSociety(society.id);
                    },
                    },
            ]
        );
    };

    const openStaffActions = () => {
        const toggleLabel = isClosed ? 'Start accepting new members' : 'Stop accepting new members';
        const toggle = () => setSocietyClosed(society.id, !isClosed);
        const title = `Staff actions · ${society.name}`;
        const message = 'Students see these changes right away.';

        // Demo: hand this society to the president account
        const isPresidentsSociety = presidentSocietyId === society.id;
        const presidentLabel = isPresidentsSociety
            ? `${DEMO_USERS.president.name} already runs this`
            : `Make ${DEMO_USERS.president.name} its president`;
        const makePresident = () => {
            if (isPresidentsSociety) return;
            setPresidentSocietyId(society.id);
            showAlert('President updated', `Log in as Society President to manage ${society.name}.`);
        };

        if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                { title, message, options: [toggleLabel, presidentLabel, 'Archive society', 'Cancel'],
                    cancelButtonIndex: 3 },
                    (index) => {
                        if (index === 0) toggle();
                        if (index === 1) makePresident();
                        if (index === 2) confirmArchive();
                }
            );
            return;
        }

        showAlert(title, message, [
            { text: toggleLabel, onPress: toggle},
            { text: presidentLabel, onPress: makePresident },
            {text: 'Archive society', onPress: confirmArchive},
            {text: 'Cancel', style: 'cancel'},
        ]);
    };

    return (
        <>
            { /* Header = society name */}
            <Stack.Screen options={{ title: society.name,
                // Archived societies use the restore/delete box instead
                headerRight: isArchived ? undefined : () => (
                    <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Staff actions for ${society.name}`}
                    hitSlop={10}
                    onPress={openStaffActions}
                    >
                        <Ionicons name="ellipsis-horizontal" size={24} color="#0D9488" />
                    </Pressable>
                ),
             }} 
             />
            <ScrollView style={styles.screen}
                contentContainerStyle={styles.content}
                contentInsetAdjustmentBehavior="automatic">
                { /* Profile */}
                <View style={styles.profileRow}>
                    <Image
                        source={society.image}
                        resizeMode="contain"
                        style={[styles.logo, { backgroundColor: society.bg }]}
                    />
                    <View style={styles.profileText}>
                        <Text style={styles.name}>{society.name}</Text>
                        <Text style={styles.meta}>{society.campus} · {society.price === 0 ? 'Free' : `£${society.price.toFixed(2)} / year`}
                        </Text>
                        <View style={[styles.chip, {
                            backgroundColor: chip.bg
                        }]}>
                            <View style={[styles.dot, { backgroundColor: chip.dot }]} />
                            <Text style={[styles.chipText, { color: chip.fg }]}>{chip.label}</Text>
                        </View>
                    </View>
                </View>
                <Text style={styles.about}>{society.about}
                </Text>

                { /* Archived societies are view-only */}
                {isArchived ? (
                    <View style={styles.archivedBox}>
                        <View style={styles.archivedHead}>
                            <Ionicons name="archive-outline" size={20} color="#334155" />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.archivedTitle}>Hidden from students</Text>
                                <Text style={styles.archivedSub}>
                                    Its events and announcements stay saved until you restore or delete it.
                                </Text>
                            </View>
                        </View>
                        <View style={styles.archivedBtns}>
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => restoreSociety(society.id)}
                                style={({ pressed }) => [styles.boxBtn, styles.restoreBtn, pressed && styles.pressed]}
                            >
                                <Ionicons name="arrow-undo-outline" size={18} color="#FFFFFF" />
                                <Text style={styles.restoreText}>Restore</Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                onPress={confirmDelete}
                                style={({ pressed }) => [styles.boxBtn, styles.deleteBtn, pressed && styles.pressed]}
                            >
                                <Ionicons name="trash-outline" size={18} color="#B91C1C" />
                                <Text style={styles.deleteText}>Delete</Text>
                            </Pressable>
                        </View>
                    </View>
                ) : (
                    <View style={styles.actions}>
                        <ActionButton
                            icon="pencil-outline"
                            label="Edit info"
                            onPress={() => router.push({
                                pathname: '/(tabs)/dashboard/edit-society',
                                params
                            })}
                        />
                        <ActionButton
                            icon="eye-outline"
                            label="Preview"
                            onPress={() => router.push({
                                pathname: '/(tabs)/dashboard/preview',
                                params: { id: society.id }
                            })}
                        />
                        <ActionButton
                            icon="megaphone-outline"
                            label="New post"
                            primary
                            onPress={() => router.push({
                                pathname: '/(tabs)/dashboard/announcement-new', params
                            })}
                        />
                        <ActionButton
                            icon="calendar-outline"
                            label="New event"
                            primary
                            onPress={() => router.push({
                                pathname: '/(tabs)/dashboard/event',
                                params
                            })}
                        />


                    </View>
                )}

                {/* Events / Announcements switch */}
                <View style={styles.segment}>
                    {(['events', 'announcements'] as const).map((t) => {
                        const selected = t === tab;
                        const label = t === 'events'
                            ? `Events (${events.length})`
                            : `Announcements (${announcements.length})`;
                        return (
                            <Pressable
                                key={t}
                                accessibilityRole="tab"
                                accessibilityState={{ selected }}
                                onPress={() => setTab(t)}
                                style={[styles.segmentBtn, selected && styles.segmentBtnSelected]}
                            >
                                <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
                                    {label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>

                {tab === 'events' ? (
                    events.length === 0 ? (
                        <Text style={styles.empty}>No events yet.</Text>
                    ) : (
                        events.map((ev) => (
                            <Pressable
                                key={ev.id}
                                disabled={isArchived}
                                onPress={() =>
                                    router.push({ pathname: '/(tabs)/dashboard/event', params: { ...params, eventId: ev.id } })
                                }
                                style={({ pressed }) => [styles.eventRow, pressed && styles.pressed]}
                            >
                                <Image source={ev.image} resizeMode="cover" style={styles.eventThumb} />
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.eventTitle}>{ev.title}</Text>
                                    <Text style={styles.meta}>{ev.dateLabel} · {ev.venue}</Text>
                                </View>
                                {!isArchived && <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />}
                            </Pressable>
                        ))
                    )
                ) : announcements.length === 0 ? (
                    <Text style={styles.empty}>No announcements yet.</Text>
                ) : (
                    <View style={styles.annList}>
                        {announcements.map((a) => (
                            <AnnouncementCard
                                key={a.id}
                                announcement={a}
                                layout="compact"
                                onEdit={
                                    isArchived
                                        ? undefined
                                        : () => router.push({
                                            pathname: '/(tabs)/dashboard/announcement-new',
                                            params: { ...params, announcementId: a.id },
                                        })
                                }
                                onDelete={
                                    isArchived
                                        ? undefined
                                        : () => confirmDeleteAnnouncement(a.title, () => deleteAnnouncement(a.id))
                                }
                            />
                        ))}
                    </View>
                )}
            </ScrollView>
        </>
    );
}


type ActionButtonProps = {
    icon: ComponentProps<typeof Ionicons>['name'];
    label: string;
    primary?: boolean;
    onPress: () => void;

};

function ActionButton({ icon, label, primary = false, onPress }: ActionButtonProps) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={onPress}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
            <View style={[styles.actionCircle, primary && styles.actionCirclePrimary]}>
                <Ionicons name={icon} size={22} color={primary ? '#FFFFFF' : '#0F172A'} />
            </View>
            <Text style={styles.actionLabel}>{label}</Text>
        </Pressable>
    );

}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#F8FAFC' },
    content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 120 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    pressed: { opacity: 0.85 },

    profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    logo: { width: 76, height: 76, borderRadius: 18, borderWidth: 1, borderColor: '#E2E8F0' },
    profileText: { flex: 1, alignItems: 'flex-start', gap: 4 },
    name: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
    meta: { fontSize: 13, color: '#64748B' },
    chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
    dot: { width: 7, height: 7, borderRadius: 4 },
    chipText: { fontSize: 12, fontWeight: '700' },
    about: { marginTop: 14, fontSize: 13.5, lineHeight: 19, color: '#475569' },

    actions: { flexDirection: 'row', marginTop: 18 },
    action: { flex: 1, alignItems: 'center', gap: 6 },
    actionCircle: {
        width: 54, height: 54, borderRadius: 27, backgroundColor: '#F1F5F9',
        alignItems: 'center', justifyContent: 'center',
    },
    actionCirclePrimary: { backgroundColor: '#0D9488' },
    actionLabel: { fontSize: 12, fontWeight: '600', color: '#334155' },

    segment: {
        flexDirection: 'row', gap: 4, backgroundColor: '#E2E8F0', borderRadius: 10,
        padding: 3, marginTop: 18, marginBottom: 12,
    },
    segmentBtn: { flex: 1, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    segmentBtnSelected: { backgroundColor: '#FFFFFF' },
    segmentText: { fontSize: 13, fontWeight: '600', color: '#475569' },
    segmentTextSelected: { color: '#0F172A' },

    eventRow: {
        flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF',
        borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 12, marginBottom: 10,
    },
    eventThumb: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#1F2937' },
    eventTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    annList: { gap: 10 },
    empty: { fontSize: 13, color: '#64748B', paddingVertical: 6 },
    archivedBox: {
        marginTop: 16, gap: 12, padding: 14, borderRadius: 14,
        backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#CBD5E1',
    },
    archivedHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    archivedTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
    archivedSub: { fontSize: 12.5, lineHeight: 17, color: '#475569', marginTop: 2 },
    archivedBtns: { flexDirection: 'row', gap: 10 },
    boxBtn: {
        flex: 1, height: 44, borderRadius: 10,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    },
    restoreBtn: { backgroundColor: '#0D9488' },
    restoreText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
    deleteBtn: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#FCA5A5' },
    deleteText: { fontSize: 14, fontWeight: '700', color: '#B91C1C' },
});