-- Adds the Class 8 course to the products catalog (Class 8 + 9 launch).
-- This file only RECORDS what was already run. Do NOT run it again:
-- the product_code already exists, so it would fail anyway.
--
-- Applied: 16 November 2026.

insert into products (
  product_code,
  name,
  description,
  price,
  unlocks_class,
  access_until
)
values (
  'class8-premium',
  'Class 8 Premium 2027',
  'Complete premium access for class 8 students',
  499.00,
  'class8',
  '2027-04-30 23:59:59+05:30'
);
