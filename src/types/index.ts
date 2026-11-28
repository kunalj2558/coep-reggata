export type EventCategory = 'Signature Climax' | 'Artistry' | 'Olympic Racing' | 'Tradition' | 'Competitive' | 'Display';

export interface BoatSpec {
  length: string;
  weight: string;
  crew: string;
  material: string;
  strokeRate: string;
  oarLength?: string;
}

export interface RegattaEvent {
  id: string;
  title: string;
  category: EventCategory;
  shortDesc: string;
  fullDesc: string;
  timing: string;
  period: 'Day' | 'Night';
  venue: string;
  specs: BoatSpec;
  image: string;
  rules?: string[];
  historyNote: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  endTime?: string;
  title: string;
  category: string;
  venue: string;
  period: 'Day' | 'Night';
  status: 'upcoming' | 'live' | 'completed';
  description: string;
}

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  department: string;
  departmentId: string;
  email?: string;
  instagram?: string;
  linkedin?: string;
  image?: string;
}

export interface Sponsor {
  id: string;
  name: string;
  tier: 'Title Partner' | 'Chief Partner' | 'Associate Partner' | 'Excellence Partner' | 'Stability Partner' | 'Sustainability Partner' | 'Media Partner';
  logoText: string;
  description: string;
  website?: string;
}

export interface Landmark {
  id: string;
  name: string;
  category: 'Racing' | 'Spectator' | 'Facility' | 'Historic';
  x: number; // percentage coordinates on map 0-100
  y: number;
  description: string;
  accessInfo: string;
  amenities: string[];
}

export interface BoatModel {
  id: string;
  name: string;
  category: string;
  description: string;
  lengthMeters: number;
  weightKg: number;
  crewCount: number;
  speedKmh: number;
  historicalContext: string;
  components: { name: string; desc: string }[];
}

export interface LogbookChapter {
  id: number;
  year: string;
  title: string;
  subtitle: string;
  text: string;
  author: string;
  highlights: string[];
}

export interface SpectatorPassData {
  passId: string;
  fullName: string;
  affiliation: 'Student' | 'Alumni' | 'Faculty' | 'Guest' | 'VIP';
  email: string;
  phone: string;
  enclosure: string;
  gate: string;
  issuedAt: string;
  qrPayload: string;
  status: 'valid' | 'revoked' | 'used';
}

export interface VolunteerSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  initiative: 'River Cleanup' | 'Crowd Safety' | 'Para-Rowing Support' | 'Tree Plantation';
  notes?: string;
  status: 'pending' | 'approved';
  date: string;
}

export interface CommunityMemory {
  id: string;
  author: string;
  batchOrRole: string;
  year: string;
  story: string;
  likes: number;
  approved: boolean;
  date: string;
}
