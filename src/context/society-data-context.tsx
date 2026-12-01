import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { CAMPUS_EVENTS, type CampusEvent } from '@/data/events';

import {
    EMPTY_DATA,
    loadPersistedData,
    savePersistedData,
    type EventPatch,
    type PersistedData,
    type SocietyPatch,
    type StoredEvent,
} from '@/data/persistence';

import { SOCIETIES, type Society } from '@/data/societies';

// Fallback image for societies without a specific image
const FALLBACK_IMAGE = require('../../assets/images/icon.png');

// What the event form passes in, id and hostName are filled in here
export type NewEventInput = Omit<StoredEvent, 'id' | 'hostName' | 'societyId'> &
{
    societyId: string;
};

// Context and provider for managing society and event data
type SocietyDataContextValue = {
    isReady: boolean;
    societies: Society[];
    events: CampusEvent[];
    getSociety: (id?: string) => Society | undefined;
    getEvent: (id?: string) => CampusEvent | undefined;
    getEventsForSociety: (societyId: string) => CampusEvent[];
    updateSociety: (id: string, patch: SocietyPatch) => void;
    createEvent: (input: NewEventInput) => string;
    updateEvent: (id: string, patch: EventPatch) => void;
    resetDemoData: () => void;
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

    // Original data + any patches = the final data used in the app
    const societies = useMemo(
        () =>
            SOCIETIES.map((s) => ({
                ...s,
                ...data.societyPatches[s.id]
            }))
                .sort((a, b) =>
                    a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })),
        [data.societyPatches]
    );

    const events = useMemo<CampusEvent[]>(() => {

        // Create a map for quick society lookup by ID
        const societyById = new Map(societies.map((s) => [s.id, s]));
        const all: (StoredEvent & { image?: CampusEvent['image'] })[] = [
            ...CAMPUS_EVENTS,
            ...data.createdEvents,
        ];
        return all.map((e) => {
            const merged = { ...e, ...data.eventPatches[e.id] };
            const society = merged.societyId ? societyById.get(merged.societyId) : undefined;

            return {
                ...merged,
                hostName: society?.name ?? merged.hostName,
                image: merged.image ?? society?.image ?? FALLBACK_IMAGE,
            };
        });
    }, [societies, data.createdEvents, data.eventPatches]);


    // Search and retrieval functions for societies and events
    const getSociety = (id?: string) => societies.find((s) => s.id === id);
    const getEvent = (id?: string) => events.find((e) => e.id === id);
    const getEventsForSociety = (societyId: string) =>
        events.filter((e) => e.societyId === societyId);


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

    const resetDemoData = () => setData(EMPTY_DATA);

    return (
        <SocietyDataContext.Provider
            value={{
                isReady,
                societies,
                events,
                getSociety,
                getEvent,
                getEventsForSociety,
                updateSociety,
                createEvent,
                updateEvent,
                resetDemoData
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

