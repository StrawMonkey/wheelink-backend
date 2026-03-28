export type PlaceReview = {
  content: string;
  value: number;
  status: "approved" | "new";
  userId?: string;
  placeId: string;
  foreignId?: string;
};

export type OnboardingStatus = "name" | "birthday" | "media" | "done";

export type User = {
  id: string;
  name: string;
  created: Date;
  updated: Date;
  active: Date;
  onboarding: OnboardingStatus;
  status: "removed" | "active";
  summary?: string;
  isSpam: boolean;
};
export type Follow = {
  id: string;
  created: Date;
  userId: string;
  user2Id: string;
};
export type Vehicle = {
  id: string;
  name: string;
  type: string; //car, caravan etc.
  visibility: "visible" | "private" | "hidden";
  created: Date;
  updated: Date;
  active: Date;
  location: any; //Location data
  pets: string[]; // Dog, cat etc.
  summary?: string;
  interests?: string[]; //Festivals, hike, mtb etc.
  travelersType: string; //Solo, couple etc.
};

export type PlaceService = {
  type: ServiceType;
  summary?: string;
  price: number;
  currency?: string;
};

export type Place = {
  id: string;
  name?: string;
  summary?: string;
  services: PlaceService[];
  activities: string[];
  capacity?: number;
  price?: number;
  currency?: string;
  widthLimit?: number;
  openHours?: {
    mo: string | null;
    tu: string | null;
    we: string | null;
    th: string | null;
    fr: string | null;
    sa: string | null;
    su: string | null;
  };
  openMonths?: number[];
  heightLimit?: number;
  type: PlaceType;
  rating?: number;
  reviewsCount: number;
  updated: Date;
  location: any;
};

export const RATING_MAX = 5;

export const placeTypes = [
  "camping",
  "parking",
  "nature",
  "picnic",
  "motorhome",
  "service",
  "rest",
  "off-road",
  "private-land",
] as const;
export type PlaceType = (typeof placeTypes)[number];

export const placeActivities = [
  "playground",
  "view",
  "bathing",
  "climbing",
  "canoe-kayak",
  "fishing",
  "hike",
  "monument",
  "mtb",
  "surf",
] as const;
export type PlaceActivity = (typeof placeActivities)[number];

export const placeServices = [
  "electricity",
  "drinking-water",
  "black-water",
  "grey-water",
  "waste",
  "toilet",
  "shower",
  "winter-caravaning",
  "pets",
  "pool",
  "laundry",
  "lpg",
  "gas",
  "wash",
  "reception",
  "public-transport",
  "wifi-connection",
  "mobile-connection",
  "bakery",
] as const;
export type ServiceType = (typeof placeServices)[number];

export type Media = {
  url: string;
  preview?: string;
  width: number;
  height: number;
  type?: string;
  name?: string;
};
