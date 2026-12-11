import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SocietyAnnouncement } from './announcement';
import type { CampusEvent } from './events';
import type { Society } from './societies';

import type { SuAnnouncement } from './su-announcements';

// The key name used to store and retrieve society data from AsyncStorage
const STORAGE_KEY = 'ucasu:society-data';

// Types for storing and patching data
export type StoredEvent = Omit<CampusEvent, 'image'>;
export type SocietyPatch = Partial<Pick<Society, 'name' | 'about' | 'price'>>;
export type EventPatch = Partial<Omit<StoredEvent, 'id' | 'societyId'>>;
// Fields staff can change on an SU post. Seed posts are edited through patches, like events.
export type SuAnnouncementPatch = Partial<Pick<SuAnnouncement, 'tag' | 'campus' | 'title' | 'summary' | 'url' | 'imageUri'>>;

export type PersistedData = {
    societyPatches: Record<string, SocietyPatch>;
    eventPatches: Record<string, EventPatch>;
    createdEvents: StoredEvent[];
    deletedEventIds: string[];
    announcements: SocietyAnnouncement[];
    suAnnouncements: SuAnnouncement[]; // posts from the SU
    deletedSuAnnouncementIds: string[]; // seed posts staff removed
    suAnnouncementPatches: Record<string, SuAnnouncementPatch>; // edits to seed SU posts
    closedSocietyIds: string[]; // not accepting new members
    archivedSocietyIds: string[]; // no longer active, but still viewable
    deletedSocietyIds: string[]; // removed from the app entirely
};

// Default empty data structure for persistence
export const EMPTY_DATA: PersistedData = {
    societyPatches: {},
    eventPatches: {},
    createdEvents: [],
    deletedEventIds: [],
    announcements: [],
    suAnnouncements: [],
    deletedSuAnnouncementIds: [],
    suAnnouncementPatches: {},
    closedSocietyIds: [],
    archivedSocietyIds: [],
    deletedSocietyIds: []
};

// Loading persisted data from AsyncStorage
export async function loadPersistedData(): Promise<PersistedData> {
    try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return EMPTY_DATA;
        return { ...EMPTY_DATA, ...JSON.parse(raw) };
    } catch (error) {
        console.warn('Failed to load society data:', error);
        return EMPTY_DATA;
    }
}

// Saving persisted data to AsyncStorage
export async function savePersistedData(data: PersistedData): Promise<void> {
    try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.warn('Failed to save society data:', error);
    }
}