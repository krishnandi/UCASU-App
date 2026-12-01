import { useAuth } from '@/context/auth-context';
import { useSocietyData } from '@/context/society-data-context';

export function useMySociety() {
    const { currentUser } = useAuth();
    const { getSociety, getEventsForSociety } = useSocietyData();


    // The society the signed-in user belongs to, and its associated events. 
    // If the user doesn't belong to a society, society will be undefined and events will be an empty array.
    const society = getSociety(currentUser.societyId) ;
    const events = society ? getEventsForSociety(society.id) : [];

    return { society, events };
}