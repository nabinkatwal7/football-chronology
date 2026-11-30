export type Category =
  | "founded" | "trophy" | "stadium" | "manager" | "player"
  | "record" | "rebrand" | "financial" | "historic";

export interface TimelineEvent {
  id: string;
  year: number;
  date?: string; // ISO date, optional
  title: string;
  description: string;
  category: Category;
  icon: string;
  image?: string;
  link?: string;
}

export interface CategoryMeta {
  label: string;
  icon: string;
  color: string; // hex, used for badges and glow
}

export interface Club {
  name: string;
  shortName: string;
  founded: number;
  tagline: string;
  nickname: string;
  city: string;
  stadium: string;
  capacity: number;
  colors: string;
  about: string;
}
