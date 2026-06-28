export interface Property {
  id: string;
  title: string;
  description: string;
  location: string;
  property_type: 'Duplex' | 'Apartment' | 'Land' | 'Penthouse' | 'Villa';
  price: number; // in Naira NGN
  facilities: string[];
  images: string[];
  status: 'Available' | 'Sold';
  specifications: {
    bedrooms?: number;
    bathrooms?: number;
    area: string; // e.g., "450 sqm" or "4 Bedrooms"
    floors?: number;
  };
  landmarks: string[];
  agent: {
    name: string;
    phone: string;
    email: string;
    avatar: string;
  };
  created_at: string;
}

export interface Customer {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  notes?: string;
  password?: string;
  security_question?: string;
  security_answer?: string;
  status?: 'Active' | 'Locked';
  login_attempts?: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  property_id: string;
  property_title: string;
  amount: number;
  payment_status: 'Successful' | 'Pending' | 'Failed' | 'Refunded';
  transaction_reference: string;
  receipt_url?: string;
  created_at: string;
}

export interface Inquiry {
  id: string;
  customer_name: string;
  email: string;
  phone?: string;
  message: string;
  property_id: string;
  property_title: string;
  created_at: string;
}

export interface Inspection {
  id: string;
  customer_name: string;
  email: string;
  phone: string;
  property_id: string;
  property_title: string;
  date: string;
  time: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  date: string;
  author: string;
  readTime: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatar: string;
  quote: string;
  rating: number;
}
