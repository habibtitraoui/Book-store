export type Book = {
  id: number;
  slug: string;
  title: string;
  author: string;
  translator: string;
  publisher: string;
  isbn: string;
  pages: number;
  language: string;
  publication_date: string;
  short_description: string;
  description: string;
  category_id: number | null;
  category_name?: string | null;
  category_slug?: string | null;
  price_fils: number;
  compare_at_fils: number;
  stock: number;
  cover_style: string;
  cover_image: string;
  featured: number;
  bestseller: number;
  published: number;
  archived: number;
  popularity: number;
  created_at: string;
  updated_at: string;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  sort_order: number;
  book_count?: number;
};

export type CartLine = {
  bookId: number;
  quantity: number;
  id: number;
  slug: string;
  title: string;
  author: string;
  price_fils: number;
  compare_at_fils: number;
  stock: number;
  cover_style: string;
  cover_image: string;
  published: number;
  archived: number;
};

export type Coupon = {
  id: number;
  code: string;
  discount_type: 'PERCENT' | 'FIXED';
  value: number;
  min_order_fils: number;
  active: number;
  expires_at: string | null;
  usage_limit: number;
  used_count: number;
};

export type Totals = {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  freeShippingRemaining: number;
  freeShippingThreshold: number;
};

export type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_style: string;
  cover_image: string;
  category: string;
  author: string;
  seo_title: string;
  seo_description: string;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
  published_at: string | null;
  scheduled_at: string | null;
  related_book_ids: string;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  city: string;
  area: string;
  address: string;
  delivery_notes: string;
  payment_method: string;
  payment_status: string;
  status: string;
  subtotal_fils: number;
  discount_fils: number;
  coupon_code: string;
  shipping_fils: number;
  total_fils: number;
  internal_notes: string;
  created_at: string;
  updated_at: string;
};

export type AddressRow = {
  id: number;
  user_id: number;
  label: string;
  full_name: string;
  phone: string;
  city: string;
  area: string;
  details: string;
  notes: string;
  is_default: number;
  created_at: string;
};

export type OrderItem = {
  id: number;
  order_id: number;
  book_id: number | null;
  title_snapshot: string;
  author_snapshot: string;
  cover_snapshot: string;
  unit_price_fils: number;
  quantity: number;
  line_total_fils: number;
};
