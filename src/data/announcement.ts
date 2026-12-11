// Tags a president can put on a post

export const ANNOUNCEMENT_TAGS = ['Event', 'Session', 'General', 'Other'] as const;
export type AnnouncementTag = (typeof ANNOUNCEMENT_TAGS) [number];

// 
export type SocietyAnnouncement = {
    id: string;
    societyId: string;
    tag: AnnouncementTag;
    title: string;
    message: string;
    imageUri?: string;
    createdAt: string;
}
