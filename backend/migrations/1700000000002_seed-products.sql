-- Up Migration
INSERT INTO products (name, description, price, inventory_count) VALUES
  ('Wireless Mouse', 'Compact 2.4 GHz mouse with silent buttons', 2499, 40),
  ('Mechanical Keyboard', 'Tenkeyless keyboard with brown switches', 7999, 15),
  ('USB-C Hub', '6-in-1 hub with HDMI, USB-A and card reader', 3950, 25),
  ('Laptop Stand', 'Adjustable aluminium stand for 11-16 inch laptops', 3299, 20),
  ('Webcam', '1080p webcam with a built-in microphone', 4599, 12),
  ('Desk Lamp', 'Dimmable LED lamp with a flexible arm', 2875, 18),
  ('Noise-Cancelling Headphones', 'Over-ear headphones with 30-hour battery life', 14900, 5),
  ('Notebook', 'A5 dotted notebook with 160 pages', 899, 500),
  ('Monitor Arm', 'Single monitor arm with a desk clamp', 6450, 1);

-- Down Migration
DELETE FROM products;
