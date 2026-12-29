-- ============================================================================
-- KalaFrame E-Commerce Platform — Row Level Security & Storage Policies
-- Migration: 002_rls_policies.sql
-- ============================================================================

-- ============================================================================
-- Admin Helper Functions (SECURITY DEFINER to avoid RLS recursion)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_roles ar
    WHERE ar.user_id = auth.uid()
      AND ar.is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.has_admin_role(allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_roles ar
    WHERE ar.user_id = auth.uid()
      AND ar.is_active = TRUE
      AND ar.role = ANY(allowed_roles)
  );
$$;

-- ============================================================================
-- Enable RLS on all 22 tables
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_customizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 1. profiles
-- ============================================================================
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- ============================================================================
-- 2. addresses
-- ============================================================================
CREATE POLICY "addresses_all_own"
  ON public.addresses FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ============================================================================
-- 3. Public Catalog: categories, products, product_variants, product_images, inventory
-- ============================================================================
CREATE POLICY "categories_public_read"
  ON public.categories FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "categories_admin_write"
  ON public.categories FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "products_public_read"
  ON public.products FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "products_admin_write"
  ON public.products FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "product_variants_public_read"
  ON public.product_variants FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "product_variants_admin_write"
  ON public.product_variants FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "product_images_public_read"
  ON public.product_images FOR SELECT
  USING (TRUE);

CREATE POLICY "product_images_admin_write"
  ON public.product_images FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "inventory_public_read"
  ON public.inventory FOR SELECT
  USING (TRUE);

CREATE POLICY "inventory_admin_write"
  ON public.inventory FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']));

-- ============================================================================
-- 4. product_customizations
-- ============================================================================
CREATE POLICY "customizations_select_own_or_admin"
  ON public.product_customizations FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "customizations_insert_own"
  ON public.product_customizations FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "customizations_update_own_or_admin"
  ON public.product_customizations FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "customizations_delete_own_or_admin"
  ON public.product_customizations FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin());

-- ============================================================================
-- 5. carts & cart_items
-- ============================================================================
CREATE POLICY "carts_own_or_admin"
  ON public.carts FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "cart_items_own_or_admin"
  ON public.cart_items FOR ALL
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 6. wishlists
-- ============================================================================
CREATE POLICY "wishlists_own"
  ON public.wishlists FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ============================================================================
-- 7. coupons
-- ============================================================================
CREATE POLICY "coupons_public_active_read"
  ON public.coupons FOR SELECT
  USING (
    (is_active = TRUE AND (expires_at IS NULL OR expires_at > NOW()))
    OR public.is_admin()
  );

CREATE POLICY "coupons_admin_write"
  ON public.coupons FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']));

-- ============================================================================
-- 8. orders, order_items, payments, shipping_updates
-- ============================================================================
CREATE POLICY "orders_select_own_or_admin"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "orders_insert_own_or_admin"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "orders_admin_update"
  ON public.orders FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "order_items_select_own_or_admin"
  ON public.order_items FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "order_items_admin_write"
  ON public.order_items FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "payments_select_own_or_admin"
  ON public.payments FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "payments_admin_write"
  ON public.payments FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "shipping_updates_select_own_or_admin"
  ON public.shipping_updates FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = shipping_updates.order_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "shipping_updates_admin_write"
  ON public.shipping_updates FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 9. reviews
-- ============================================================================
CREATE POLICY "reviews_public_read"
  ON public.reviews FOR SELECT
  USING (is_approved = TRUE OR auth.uid() = user_id OR public.is_admin());

CREATE POLICY "reviews_authenticated_insert"
  ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "reviews_update_own_or_admin"
  ON public.reviews FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "reviews_delete_admin"
  ON public.reviews FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 10. admin_roles
-- ============================================================================
CREATE POLICY "admin_roles_read_own_or_super"
  ON public.admin_roles FOR SELECT
  USING (auth.uid() = user_id OR public.has_admin_role(ARRAY['super_admin', 'admin']));

CREATE POLICY "admin_roles_super_admin_write"
  ON public.admin_roles FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- ============================================================================
-- 11. store_settings, banners, blog_posts, newsletter_subscribers
-- ============================================================================
CREATE POLICY "store_settings_public_or_admin_read"
  ON public.store_settings FOR SELECT
  USING (is_public = TRUE OR public.is_admin());

CREATE POLICY "store_settings_admin_write"
  ON public.store_settings FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin', 'admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'admin']));

CREATE POLICY "banners_public_read"
  ON public.banners FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "banners_admin_write"
  ON public.banners FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "blog_posts_public_read"
  ON public.blog_posts FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "blog_posts_admin_write"
  ON public.blog_posts FOR ALL
  USING (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "newsletter_public_insert"
  ON public.newsletter_subscribers FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "newsletter_admin_manage"
  ON public.newsletter_subscribers FOR SELECT
  USING (public.is_admin());

CREATE POLICY "newsletter_admin_update_delete"
  ON public.newsletter_subscribers FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 12. Storage Buckets & Policies (product-images, custom-uploads)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'product-images',
    'product-images',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
  ),
  (
    'custom-uploads',
    'custom-uploads',
    FALSE,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read for product-images
CREATE POLICY "product_images_bucket_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

-- Admin write for product-images
CREATE POLICY "product_images_bucket_admin_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images'
    AND public.has_admin_role(ARRAY['super_admin', 'admin', 'manager'])
  );

CREATE POLICY "product_images_bucket_admin_update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'product-images'
    AND public.has_admin_role(ARRAY['super_admin', 'admin', 'manager'])
  );

CREATE POLICY "product_images_bucket_admin_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images'
    AND public.has_admin_role(ARRAY['super_admin', 'admin', 'manager'])
  );

-- Authenticated user-scoped access for custom-uploads: folder = auth.uid()::text
CREATE POLICY "custom_uploads_bucket_own_read"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'custom-uploads'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

CREATE POLICY "custom_uploads_bucket_own_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'custom-uploads'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "custom_uploads_bucket_own_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'custom-uploads'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );
