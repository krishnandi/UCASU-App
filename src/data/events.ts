import type { ImageSourcePropType } from 'react-native';

export type CampusEvent = {
  id: string;
  societyId?: string; // The hosting society's ID, if applicable
  title: string;
  hostName: string;
  campus: 'Farnham' | 'Epsom' | 'Canterbury';
  venue: string;
  startsAt: string; // ISO date-time, e.g. '2026-11-27T21:00:00'
  price: number;
  category: 'Social' | 'Workshop' | 'Showcase';
  image: ImageSourcePropType;
  imageUri?: string;
  description: string;
};

export const CAMPUS_EVENTS: CampusEvent[] = [
  {
    id: 'evt-1',
    societyId: 'soc-1',
    title: 'Cirque De Slay',
    hostName: 'Drag Society',
    campus: 'Farnham',
    venue: 'Glasshouse',
    startsAt: '2026-11-27T21:00:00', // Fri 27 Nov · 9:00 PM
    price: 4.5,
    category: 'Social',
    image: require('../../assets/images/dragevent.jpg'),
    description: 'Live performances, themed drinks, and a late-night social hosted at Glasshouse.',
  },
  {
    id: 'evt-2',
    title: 'Screenprinting & Zine Jam',
    hostName: 'Print & Editorial',
    campus: 'Epsom',
    venue: 'Print Studio B',
    startsAt: '2026-12-08T14:00:00', // Tue 08 Dec · 2:00 PM
    price: 0,
    category: 'Workshop',
    image: require('../../assets/images/screen.jpg'),
    description: 'Bring sketches or collaborate on a shared campus zine with guided screen setup.',
  },
];