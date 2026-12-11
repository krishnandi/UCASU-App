export const SU_TAGS = ['Societies', 'Campus', 'Elections', 'Support'] as const;
export type SuTag = (typeof SU_TAGS)[number];

export const SU_CAMPUSES = ['All Campuses', 'Farnham', 'Epsom', 'Canterbury'] as const;
export type SuCampus = (typeof SU_CAMPUSES)[number];

// A post from the SU, shown on the Home feed
export type SuAnnouncement = {
    id: string;
    tag: SuTag;
    title: string;
    summary: string;
    campus: SuCampus;
    url?: string;
    date?: string; // fixed format for display, e.g. "Today", "Yesterday", "Nov 23"
    createdAt?: string; // ISO 8601 format, e.g. "2023-11-23T15:30:00Z"
};

export const SU_ANNOUNCEMENTS: SuAnnouncement[] = [
    {
    id: '1',
    tag: 'Societies',
    title: 'Society Registrations & Committee Sign-Ups Open',
    summary:
      'Browse active creative societies or register your committee details for the term via the Societies tab.',
    date: 'Today',
    campus: 'All Campuses',
    url: 'https://www.ucasu.com',
  },
  {
    id: '2',
    tag: 'Campus',
    title: 'Farnham Studio & SU Hub Evening Session',
    summary:
      'Drop by for cross-course meetups, project showcases, and student union updates.',
    date: 'Yesterday',
    campus: 'Farnham',
  },
  {
    id: '3',
    tag: 'Elections',
    title: 'Student Representation & Officer Updates',
    summary:
      'See how student representatives advocate for studio access, events, and campus support.',
    date: '2 days ago',
    campus: 'All Campuses',
    url: 'https://www.ucasu.com',
  },
  {
    id: '4',
    tag: 'Support',
    title: 'SU Advice & Student Support Drop-In',
    summary:
      'Confidential guidance on academic appeals, wellbeing resources, and student life.',
    date: 'This week',
    campus: 'All Campuses',
  },
  {
    id: '5',
    tag: 'Campus',
    title: 'Course Changes',
    summary:
      'New course modules and changes to take place.',
    date: 'This week',
    campus: 'Canterbury',
    url: 'https://www.ucasu.com',
  },
];

export const SU_HOST_NAME = "UCA Students' Union";

// SU events have no society and the SU as host
// evt-2 also has no society, but it's hosted by Print & Editorial, so it isn't one
export function isSuEvent(event: { societyId?: string; hostName: string}) {
    return !event.societyId && event.hostName === SU_HOST_NAME;
}