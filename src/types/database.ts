export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus =
  | 'pending'
  | 'authorized'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

export type PaymentMethod = 'razorpay' | 'cod' | 'upi';
export type AdminRoleType = 'super_admin' | 'admin' | 'manager' | 'support';
export type DiscountType = 'percentage' | 'fixed';
export type BannerPlacement = 'hero' | 'promo_strip' | 'category_banner' | 'announcement';

export type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  marketing_opt_in: boolean;
  preferred_currency: string;
  created_at: string;
  updated_at: string;
}

export type AddressRow = {
  id: string;
  user_id: string;
  label: string;
  full_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
  is_featured: boolean;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export type ProductRow = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  base_price: number;
  compare_at_price: number | null;
  gst_rate: number;
  hsn_code: string | null;
  is_customizable: boolean;
  customization_config: Json;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_featured: boolean;
  is_active: boolean;
  avg_rating: number;
  review_count: number;
  tags: string[];
  specifications: Json;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export type ProductVariantRow = {
  id: string;
  product_id: string;
  sku: string;
  title: string;
  size: string | null;
  frame_material: string | null;
  frame_color: string | null;
  finish: string | null;
  price: number;
  compare_at_price: number | null;
  weight_grams: number;
  dimensions_cm: string | null;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type ProductImageRow = {
  id: string;
  product_id: string;
  variant_id: string | null;
  url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export type InventoryRow = {
  id: string;
  variant_id: string;
  quantity_available: number;
  quantity_reserved: number;
  low_stock_threshold: number;
  warehouse_location: string;
  updated_at: string;
}

export type ProductCustomizationRow = {
  id: string;
  user_id: string | null;
  session_id: string | null;
  product_id: string;
  variant_id: string | null;
  uploaded_image_path: string | null;
  uploaded_image_url: string | null;
  crop_data: Json;
  custom_text: string | null;
  font_family: string | null;
  text_color: string | null;
  mat_color: string | null;
  preview_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type CartRow = {
  id: string;
  user_id: string | null;
  session_id: string | null;
  coupon_code: string | null;
  currency: string;
  created_at: string;
  updated_at: string;
}

export type CartItemRow = {
  id: string;
  cart_id: string;
  product_id: string;
  variant_id: string;
  customization_id: string | null;
  quantity: number;
  unit_price: number;
  created_at: string;
  updated_at: string;
}

export type WishlistRow = {
  id: string;
  user_id: string;
  product_id: string;
  variant_id: string | null;
  created_at: string;
}

export type CouponRow = {
  id: string;
  code: string;
  description: string | null;
  discount_type: DiscountType;
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  usage_limit: number | null;
  used_count: number;
  per_user_limit: number;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type OrderRow = {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_email: string;
  customer_phone: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  currency: string;
  subtotal: number;
  discount_amount: number;
  gst_amount: number;
  shipping_amount: number;
  total_amount: number;
  coupon_id: string | null;
  coupon_code: string | null;
  shipping_address: Json;
  billing_address: Json | null;
  gift_message: string | null;
  notes: string | null;
  razorpay_order_id: string | null;
  created_at: string;
  updated_at: string;
}

export type OrderItemRow = {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  customization_id: string | null;
  product_name: string;
  variant_title: string;
  sku: string;
  quantity: number;
  unit_price: number;
  gst_rate: number;
  total_price: number;
  customization_snapshot: Json;
  created_at: string;
}

export type PaymentRow = {
  id: string;
  order_id: string;
  user_id: string | null;
  provider: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  amount: number;
  currency: string;
  status: 'created' | 'authorized' | 'captured' | 'failed' | 'refunded';
  method: string | null;
  error_code: string | null;
  error_description: string | null;
  raw_payload: Json;
  created_at: string;
  updated_at: string;
}

export type ShippingUpdateRow = {
  id: string;
  order_id: string;
  courier_name: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  status: string;
  location: string | null;
  description: string | null;
  event_time: string;
  created_at: string;
}

export type ReviewRow = {
  id: string;
  product_id: string;
  user_id: string | null;
  order_id: string | null;
  reviewer_name: string;
  reviewer_city: string | null;
  rating: number;
  title: string | null;
  comment: string;
  image_urls: string[];
  is_verified_purchase: boolean;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
}

export type AdminRoleRow = {
  id: string;
  user_id: string;
  role: AdminRoleType;
  permissions: Json;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type StoreSettingRow = {
  id: string;
  key: string;
  value: Json;
  description: string | null;
  is_public: boolean;
  updated_by: string | null;
  updated_at: string;
}

export type BannerRow = {
  id: string;
  title: string;
  subtitle: string | null;
  badge_text: string | null;
  cta_label: string | null;
  cta_href: string | null;
  image_url: string | null;
  mobile_image_url: string | null;
  placement: BannerPlacement;
  sort_order: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export type BlogPostRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  author_name: string;
  tags: string[];
  is_published: boolean;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export type NewsletterSubscriberRow = {
  id: string;
  email: string;
  source: string;
  is_active: boolean;
  subscribed_at: string;
  unsubscribed_at: string | null;
}

type TableDef<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<ProfileRow>;
      addresses: TableDef<AddressRow>;
      categories: TableDef<CategoryRow>;
      products: TableDef<ProductRow>;
      product_variants: TableDef<ProductVariantRow>;
      product_images: TableDef<ProductImageRow>;
      inventory: TableDef<InventoryRow>;
      product_customizations: TableDef<ProductCustomizationRow>;
      carts: TableDef<CartRow>;
      cart_items: TableDef<CartItemRow>;
      wishlists: TableDef<WishlistRow>;
      coupons: TableDef<CouponRow>;
      orders: TableDef<OrderRow>;
      order_items: TableDef<OrderItemRow>;
      payments: TableDef<PaymentRow>;
      shipping_updates: TableDef<ShippingUpdateRow>;
      reviews: TableDef<ReviewRow>;
      admin_roles: TableDef<AdminRoleRow>;
      store_settings: TableDef<StoreSettingRow>;
      banners: TableDef<BannerRow>;
      blog_posts: TableDef<BlogPostRow>;
      newsletter_subscribers: TableDef<NewsletterSubscriberRow>;
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      has_admin_role: {
        Args: { allowed_roles: string[] };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
  };
}

export interface ProductWithDetails extends ProductRow {
  category?: CategoryRow | null;
  variants: (ProductVariantRow & { inventory?: InventoryRow | null })[];
  images: ProductImageRow[];
  reviews?: ReviewRow[];
}
