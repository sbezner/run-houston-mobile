export type Race = {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  start_time: string | null; // HH:MM, 24h
  tz: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  latitude: number | null;
  longitude: number | null;
  distance: string[];
  surface: 'road' | 'trail' | 'track' | 'virtual' | 'other';
  kid_run: boolean;
  official_website_url: string;
  source_url: string;
  description: string;
};

export type Club = {
  id: string;
  club_name: string;
  location: string;
  website_url: string | null;
  description: string;
  latitude: number | null;
  longitude: number | null;
};
