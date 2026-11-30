import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { CAMPUS_EVENTS, type CampusEvent } from '@/data/events';

import {
    EMPTY_DATA,
    loadPersistedData,
    savePersistedData,
    type PersistedData,
    type StoredEvent,
} from '@/data/persistence';
import { SOCIETIES, type Society } from '@/data/societies';

// Fallback image for societies without a specific image
const FALLBACK_IMAGE = require('../../assets/images/icon.png');


// Context and provider for managing society and event data
type SocietyDataContextValue = {
    isReady: boolean;
    societies: Society[];
    events: CampusEvent[];
    getSociety: (id?: string) => Society | undefined;
    getEvent: (id?: string) => CampusEvent | undefined;
    getEventsForSociety: (societyId: string) => CampusEvent[];

};

const SocietyDataContext = createContext<SocietyDataContextValue | null > (null);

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

    return (
        <SocietyDataContext.Provider
            value={{ isReady, societies, events, getSociety, getEvent, getEventsForSociety }}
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

