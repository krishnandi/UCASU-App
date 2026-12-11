import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { SocietyAnnouncement } from '@/data/announcement';
import { CAMPUS_EVENTS, type CampusEvent } from '@/data/events';

import {
    EMPTY_DATA,
    loadPersistedData,
    savePersistedData,
    type EventPatch,
    type PersistedData,
    type SocietyPatch,
    type StoredEvent,
    type SuAnnouncementPatch,
} from '@/data/persistence';

import { SOCIETIES, type Society } from '@/data/societies';

import { isSuEvent, SU_ANNOUNCEMENTS, SU_HOST_NAME, type SuAnnouncement } from '@/data/su-announcements';

// Fallback image for societies without a specific image
const FALLBACK_IMAGE = require('../../assets/images/icon.png');

const SU_LOGO = require('../../assets/images/808.png');


export type SocietyStatus = 'active' | 'closed' | 'archived';

// What the event form passes in, id and hostName are filled in here
export type NewEventInput = Omit<StoredEvent, 'id' | 'hostName' | 'societyId'> &
{
    societyId: string;
};

// SU events - SU is the host and there is no society
export type NewSuEventInput = Omit<StoredEvent, 'id' | 'hostName' | 'societyId' >;

export type NewAnnouncementInput = Omit<SocietyAnnouncement, 'id' | 'createdAt'>;

// What can change on a posted announcement (it stays on the same society)
export type AnnouncementPatch = Partial<Pick<SocietyAnnouncement, 'tag' | 'title' | 'message' | 'imageUri'>>;

export type NewSuAnnouncementInput = Omit<SuAnnouncement, 'id' | 'createdAt' | 'date'>;

// Context and provider for managing society and event data
type SocietyDataContextValue = {
    isReady: boolean;
    societies: Society[];
    events: CampusEvent[];
    announcements: SocietyAnnouncement[];
    getSociety: (id?: string) => Society | undefined;
    getEvent: (id?: string) => CampusEvent | undefined;
    getEventsForSociety: (societyId: string) => CampusEvent[];
    updateSociety: (id: string, patch: SocietyPatch) => void;
    createEvent: (input: NewEventInput) => string;
    updateEvent: (id: string, patch: EventPatch) => void;
    deleteEvent: (id: string) => void;
    resetDemoData: () => void;

    getAnnouncementsForSociety: (societyId: string) => SocietyAnnouncement[];
    createAnnouncement: (input: NewAnnouncementInput) => string;
    deleteAnnouncement: (id: string) => void;
    getAnnouncement: (id?: string) => SocietyAnnouncement | undefined;
    updateAnnouncement: (id: string, patch: AnnouncementPatch) => void;
    allSocieties: Society[];
    isSocietyClosed: (id: string) => boolean;
    isSocietyArchived: (id: string) => boolean;
    setSocietyClosed: (id: string, closed: boolean) => void;
    archiveSociety: (id: string) => void;
    restoreSociety: (id: string) => void;
    deleteSociety: (id: string) => void;
    suAnnouncements: SuAnnouncement[];
    createSuAnnouncement: (input: NewSuAnnouncementInput) => string;
    deleteSuAnnouncement: (id: string) => void;
    getSuAnnouncement: (id?: string) => SuAnnouncement | undefined;
    updateSuAnnouncement: (id: string, patch: SuAnnouncementPatch) => void;
    getSocietyStatus: (id: string) => SocietyStatus;
    createSuEvent: (input: NewSuEventInput) => string;
};

const SocietyDataContext = createContext<SocietyDataContextValue | null>(null);

export function SocietyDataProvider({ children }: { children: ReactNode }) {
    // Only store the differences from the default data, not the entire dataset, and status if the data is ready
    const [data, setData] = useState<PersistedData>(EMPTY_DATA);
    const [isReady, setIsReady] = useState(false);

    // Load persisted data only once when initializing
    useEffect(() => {

        let cancelled = false;
        // Load persisted data on mount
        loadPersistedData().then((loaded) => {
            if (!cancelled) {
                setData(loaded);
                setIsReady(true);
            }
        });

        return () => {
            cancelled = true;
        };
    }, []);


    // Save data whenever it changes, but only after the initial load
    useEffect(() => {
        if (!isReady) return;
        savePersistedData(data);
    }, [data, isReady]);

    // Everything except deleted societies, sorted by name. Staff see archived societies.
    const allSocieties = useMemo(() =>
        SOCIETIES.filter((s) => !data.deletedSocietyIds.includes(s.id))
            .map((s) => ({
                ...s,
                ...data.societyPatches[s.id]
            }))
            .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })),
        [data.societyPatches, data.deletedSocietyIds]
    );

    // What students see
    const societies = useMemo(
        () =>
            allSocieties.filter((s) => !data.archivedSocietyIds.includes(s.id)),
        [allSocieties, data.archivedSocietyIds]
    );

    const allEvents = useMemo<CampusEvent[]>(() => {

        // Create a map for quick society lookup by ID
        const societyById = new Map(allSocieties.map((s) => [s.id, s]));
        const all: (StoredEvent & { image?: CampusEvent['image'] })[] = [
            ...CAMPUS_EVENTS,
            ...data.createdEvents,
        ];
        return all
            .filter((e) => !data.deletedEventIds.includes(e.id))
            .filter((e) => !e.societyId || !data.deletedSocietyIds.includes(e.societyId))
            .map((e) => {
                const merged = { ...e, ...data.eventPatches[e.id] };
                const society = merged.societyId ? societyById.get(merged.societyId) : undefined;

                return {
                    ...merged,
                    hostName: society?.name ?? merged.hostName,
                    // A picked photo wins, then the event's own image, then the society logo, then the app icon
                    image: merged.imageUri
                    ? { uri: merged.imageUri }
                    : merged.image ?? society?.image ?? (isSuEvent(merged) ? SU_LOGO : FALLBACK_IMAGE),
                };
            });
    }, [allSocieties, data.createdEvents, data.eventPatches, data.deletedEventIds, data.deletedSocietyIds]);


    // What students see: events from archived societies are hidden, and events from deleted societies are hidden too
    const events = useMemo(
        () => allEvents.filter((e) => !e.societyId || !data.archivedSocietyIds.includes(e.societyId)),
        [allEvents, data.archivedSocietyIds]
    );


    const allAnnouncements = useMemo(
        () => [...data.announcements].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        [data.announcements]
    );


    // Newest staff posts first
    const suAnnouncements = useMemo(
        () => [
            ...[...data.suAnnouncements].sort((a, b) => 
            (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
        // Seed posts get any staff edits applied on top
        ...SU_ANNOUNCEMENTS.map((a) => ({ ...a, ...data.suAnnouncementPatches[a.id] })),
].filter((a) => !data.deletedSuAnnouncementIds.includes(a.id)),
        [data.suAnnouncements, data.deletedSuAnnouncementIds, data.suAnnouncementPatches]
    );

    const createSuAnnouncement = (input: NewSuAnnouncementInput) => {
        const id = `su-${Date.now()}`;
        const createdAt = new Date().toISOString();
        setData((prev) => ({ ...prev, suAnnouncements: 
            [...prev.suAnnouncements, { ...input, id, createdAt }] }));
            return id;
    };

    const getSuAnnouncement = (id?: string) => suAnnouncements.find((a) => a.id === id);

    // Posts staff made are edited in place, seed posts are edited through patches
    const updateSuAnnouncement = (id: string, patch: SuAnnouncementPatch) => {
        setData((prev) => {
            const isCreated = prev.suAnnouncements.some((a) => a.id === id);
            if (isCreated) {
                return {
                    ...prev,
                    suAnnouncements: prev.suAnnouncements.map((a) => (a.id === id ? { ...a, ...patch } : a)),
                };
            }
            return {
                ...prev,
                suAnnouncementPatches: {
                    ...prev.suAnnouncementPatches,
                    [id]: { ...prev.suAnnouncementPatches[id], ...patch },
                },
            };
        });
    };

    const deleteSuAnnouncement = (id: string) => {
        setData((prev) => {
            const isCreated = prev.suAnnouncements.some((a) => a.id === id);
            return {
                ...prev,
                suAnnouncements: 
                prev.suAnnouncements.filter((a) => a.id !== id),
                deletedSuAnnouncementIds: isCreated

                ? prev.deletedSuAnnouncementIds
                : addId(prev.deletedSuAnnouncementIds, id),
            };
        });
    };

    // Home feed: posts from archived societies are hidden, and posts from deleted societies are hidden too
    const announcements = useMemo(
        () => allAnnouncements.filter((a) => !data.archivedSocietyIds.includes(a.societyId)),
        [allAnnouncements, data.archivedSocietyIds]
    );

    // Search and retrieval functions for societies and events
    const getSociety = (id?: string) => allSocieties.find((s) => s.id === id);
    const getEvent = (id?: string) => allEvents.find((e) => e.id === id);
    const getEventsForSociety = (societyId: string) =>
        allEvents.filter((e) => e.societyId === societyId);

    const getAnnouncementsForSociety = (societyId: string) =>
        allAnnouncements.filter((a) => a.societyId === societyId);

    const isSocietyClosed = (id: string) => data.closedSocietyIds.includes(id);
    const isSocietyArchived = (id: string) => data.archivedSocietyIds.includes(id);

     // Archived wins over closed, closed wins over active.
    const getSocietyStatus = (id: string): SocietyStatus => 
        isSocietyArchived(id) ? 'archived' : isSocietyClosed(id) ? 'closed' : 'active';

    // Every change goes through setData(prev => ...) based on the latest state
    const updateSociety = (id: string, patch: SocietyPatch) => {
        setData((prev) => ({
            ...prev,
            societyPatches: {
                ...prev.societyPatches,
                [id]: { ...prev.societyPatches[id], ...patch },

            },
        }));
    };


    const createEvent = (input: NewEventInput) => {
        const id = `evt-${Date.now()}`;
        const hostName = getSociety(input.societyId)?.name ?? '';
        setData((prev) => ({
            ...prev,
            createdEvents: [...prev.createdEvents, { ...input, id, hostName }],

        }));
        return id;
    };

    const createSuEvent = (input: NewSuEventInput) => {
        const id = `evt-${Date.now()}`;
        setData((prev) => ({
            ...prev,
            createdEvents: [...prev.createdEvents, { ...input, id, hostName: SU_HOST_NAME}],
        }));
        return id;
    }

    // Seed events and created events are both edited through eventPatches
    const updateEvent = (id: string, patch: EventPatch) => {
        setData((prev) => ({
            ...prev,
            eventPatches: {
                ...prev.eventPatches,
                [id]: { ...prev.eventPatches[id], ...patch },
            },
        }));
    };

    const deleteEvent = (id: string) => {
        setData((prev) => {
            const isCreated = prev.createdEvents.some((e) => e.id === id);
            return {
                ...prev,
                createdEvents: prev.createdEvents.filter((e) => e.id !== id),
                deletedEventIds: isCreated
                    ? prev.deletedEventIds : [...prev.deletedEventIds, id],
            };
        });
    };

    const createAnnouncement = (input: NewAnnouncementInput) => {
        const id = `ann-${Date.now()}`;
        const createdAt = new Date().toISOString();
        setData((prev) => ({
            ...prev,
            announcements: [...prev.announcements, { ...input, id, createdAt }],
        }));
        return id;
    };

    const getAnnouncement = (id?: string) => data.announcements.find((a) => a.id === id);

    const updateAnnouncement = (id: string, patch: AnnouncementPatch) => {
        setData((prev) => ({
            ...prev,
            announcements: prev.announcements.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        }));
    };

    const deleteAnnouncement = (id: string) => {
        setData((prev) => ({
            ...prev,
            announcements: prev.announcements.filter((a) => a.id !== id),
        }));
    };

    const addId = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);
    const removeId = (list: string[], id: string) => list.filter((x) => x !== id);

    const setSocietyClosed = (id: string, closed: boolean) => {
        setData((prev) => ({
            ...prev,
            closedSocietyIds: closed 
            ? addId(prev.closedSocietyIds, id) 
            : removeId(prev.closedSocietyIds, id),
        }));
    };

    const archiveSociety = (id: string) => {
        setData((prev) => ({
            ...prev,
            archivedSocietyIds: 
            addId(prev.archivedSocietyIds, id),
        }));
    };

    const restoreSociety = (id: string) => {
        setData((prev) => ({
            ...prev,
            archivedSocietyIds: removeId(prev.archivedSocietyIds, id),
        }));
    };

    const deleteSociety = (id: string) => {
        setData((prev) => {

            if (!prev.archivedSocietyIds.includes(id)) 
            return prev; // SAFETY NET: Only archived societies can be deleted

            return {
                ...prev,
                deletedSocietyIds: addId(prev.deletedSocietyIds, id),
                archivedSocietyIds: removeId(prev.archivedSocietyIds, id),
                closedSocietyIds: removeId(prev.closedSocietyIds, id),
                createdEvents: prev.createdEvents.filter((e) => e.societyId !== id),
                announcements: prev.announcements.filter((a) => a.societyId !== id),
            };
        });
    };



    const resetDemoData = () => setData(EMPTY_DATA);

    return (
        <SocietyDataContext.Provider
            value={{
                isReady,
                societies,
                events,
                announcements,
                allSocieties,
                getSociety,
                getEvent,
                getEventsForSociety,
                getAnnouncementsForSociety,
                updateSociety,
                createEvent,
                updateEvent,
                createAnnouncement,
                deleteAnnouncement,
                getAnnouncement,
                updateAnnouncement,
                resetDemoData,
                deleteEvent,
                isSocietyClosed,
                isSocietyArchived,
                setSocietyClosed,
                archiveSociety,
                restoreSociety,
                deleteSociety,
                suAnnouncements,
                createSuAnnouncement,
                deleteSuAnnouncement,
                getSuAnnouncement,
                updateSuAnnouncement,
                getSocietyStatus,
                createSuEvent,
            }}
        >
            {children}
        </SocietyDataContext.Provider>
    );
}


// Custom hook to access the SocietyDataContext
export function useSocietyData() {
    const context = useContext(SocietyDataContext);
    if (!context) {
        throw new Error('useSocietyData must be used within a SocietyDataProvider');
    }
    return context;
}

