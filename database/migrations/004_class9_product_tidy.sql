-- class9-premium: records that access_until was moved to 30 April 2027
-- (done in the dashboard before 2 Dec 2026, no file at the time), and
-- fixes the name/description capitalisation shown on the payment page.
-- Found on 2 Dec 2026: name 'class 9 premium 2027',
-- description 'complete premium access for class 9 student.'.
--
-- Applied: <write the date you run it>.

update products
set name = 'Class 9 Premium 2027',
    description = 'Complete premium access for Class 9 students.',
    access_until = '2027-04-30 23:59:59+05:30'
where product_code = 'class9-premium';
