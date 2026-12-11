import AnnouncementFormScreen from '@/app/(tabs)/dashboard/announcement-new';

// Same edit form as the dashboard, but kept in the Clubs stack so Save and Back
// return to the announcements list instead of jumping to the Dashboard tab.
export default function ClubsAnnouncementEdit() {
    return <AnnouncementFormScreen />;
}
