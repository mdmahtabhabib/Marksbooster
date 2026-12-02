-- class10-premium: switches the product OFF until Class 10 launches.
-- This row was added in the dashboard (no migration file) and was found on
-- 2 Dec 2026: name 'class 10 premium 2027', description NULL,
-- access_until 2028-06-06 17:40:57+00.
-- Class 10 has no paid content yet. While the row is active, anyone can open
-- /payment/class10-premium and, once Razorpay is live, pay for an empty class.
-- is_active = false hides it (RLS policy "read active products") without
-- deleting anything. When Class 10 launches: fix its name, description and
-- access_until, then set is_active = true in a new migration.
--
-- Applied: NOT YET. Run this before Razorpay payments go live.

update products
set is_active = false
where product_code = 'class10-premium';
