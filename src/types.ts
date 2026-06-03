export type Language = 'fr' | 'en' | 'th' | 'de' | 'es' | 'it' | 'pt' | 'zh' | 'ja' | 'ko';

export type Theme = 'light' | 'dark';

export interface MenuItem {
  id: string;
  name: { [key in Language]: string };
  description: { [key in Language]: string };
  price: number; // in THB or converted if needed, let's keep in THB (฿) or display equivalent
  image: string;
  spicy: boolean;
  vegetarian: boolean;
  vegan: boolean;
  glutenFree: boolean;
  category: 'starter' | 'soup' | 'main' | 'dessert' | 'drink';
  rating: number;
  reviewsCount: number;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}

export interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  tableNumber?: number;
  status: 'pending' | 'confirmed';
  specialRequests?: string;
  dateCreated: string;
}

export interface Review {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  date: string;
  comment: { [key in Language]: string };
  image?: string;
  isGoogle?: boolean;
}

export interface BlogPost {
  id: string;
  title: { [key in Language]: string };
  summary: { [key in Language]: string };
  content: { [key in Language]: string };
  date: string;
  image: string;
  author: string;
  tags: string[];
}

export interface EventItem {
  id: string;
  title: { [key in Language]: string };
  date: string;
  description: { [key in Language]: string };
  image: string;
  price?: string;
}

export interface FAQItem {
  question: { [key in Language]: string };
  answer: { [key in Language]: string };
  category: 'restaurant' | 'delivery' | 'ingredients' | 'events';
}

export interface Partner {
  name: string;
  logo: string;
  type: string;
}

export interface CareerPosition {
  id: string;
  title: { [key in Language]: string };
  department: string;
  location: string;
  type: { [key in Language]: string };
  description: { [key in Language]: string };
}

export interface UserMember {
  name: string;
  email: string;
  membershipId: string;
  points: number;
  joinedDate: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  orderHistory: {
    id: string;
    date: string;
    items: { name: string; quantity: number; price: number }[];
    total: number;
    status: string;
    pointsEarned: number;
  }[];
  reservationHistory: {
    id: string;
    date: string;
    time: string;
    guests: number;
    status: string;
  }[];
}
