import { useAuth } from '@/context/auth-context';
import { useSocietyData } from '@/context/society-data-context';

import { useLocalSearchParams } from 'expo-router';

export function useMySociety() {
    const { currentUser } = useAuth();
    const { societyId: paramId } = useLocalSearchParams<{ societyId?: string }>();
    const { getSociety, getEventsForSociety, getAnnouncementsForSociety } = useSocietyData();


    // Presidents manage their own society, staff manage whichever society

const id = currentUser.role === 'staff' ? paramId : currentUser.societyId; 
    const society = getSociety(id) ;
    const events = society ? getEventsForSociety(society.id) : [];
    const announcements = society ? getAnnouncementsForSociety(society.id) : [];

    return { society, events, announcements };
}