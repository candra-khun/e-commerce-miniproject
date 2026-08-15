
-- 15 dummy products across different categories
insert into public.products (id, admin_id, name, stok, deskription, price, img, created_at)
values
  -- Elektronik
  (
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Wireless Bluetooth Headphone',
    50,
    'Headphone nirkabel dengan noise cancelling aktif, baterai tahan 30 jam, dan kualitas suara Hi-Fi premium.',
    349000.00,
    'https://placehold.co/400x400/1a1a2e/e94560?text=Headphone',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'Mechanical Keyboard RGB',
    35,
    'Keyboard mekanikal dengan switch Cherry MX Blue, backlight RGB per-key, dan frame aluminium.',
    599000.00,
    'https://placehold.co/400x400/16213e/0f3460?text=Keyboard',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'USB-C Hub 7-in-1',
    80,
    'Hub USB-C dengan HDMI 4K, 3x USB 3.0, SD/TF card reader, dan PD charging 100W.',
    275000.00,
    'https://placehold.co/400x400/533483/e94560?text=USB+Hub',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000001',
    'Portable SSD 1TB',
    25,
    'SSD eksternal 1TB dengan kecepatan baca 1050MB/s, tahan air dan debu IP65.',
    1250000.00,
    'https://placehold.co/400x400/0f3460/e94560?text=SSD',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000005',
    'a0000000-0000-0000-0000-000000000001',
    'Webcam Full HD 1080p',
    40,
    'Webcam 1080p 30fps dengan auto-focus, built-in microphone, dan clip mount universal.',
    425000.00,
    'https://placehold.co/400x400/1a1a2e/16213e?text=Webcam',
    now()
  ),
  -- Fashion & Aksesoris
  (
    'b0000000-0000-0000-0000-000000000006',
    'a0000000-0000-0000-0000-000000000001',
    'Tas Ransel Anti-Air',
    60,
    'Tas ransel 25L dengan bahan waterproof, kompartemen laptop 15.6", dan port USB charging.',
    289000.00,
    'https://placehold.co/400x400/e94560/ffffff?text=Ransel',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000007',
    'a0000000-0000-0000-0000-000000000001',
    'Kacamata Anti Blue Light',
    100,
    'Kacamata dengan lensa anti sinar biru, ringan dan nyaman untuk pemakaian seharian.',
    149000.00,
    'https://placehold.co/400x400/533483/ffffff?text=Kacamata',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000008',
    'a0000000-0000-0000-0000-000000000001',
    'Jam Tangan Digital Sport',
    30,
    'Jam tangan digital tahan air 50M, fitur stopwatch, alarm, dan backlight LED.',
    199000.00,
    'https://placehold.co/400x400/0f3460/ffffff?text=Jam+Tangan',
    now()
  ),
  -- Rumah & Dapur
  (
    'b0000000-0000-0000-0000-000000000009',
    'a0000000-0000-0000-0000-000000000001',
    'Tumbler Stainless 750ml',
    120,
    'Tumbler vacuum insulated, tahan panas 12 jam dan dingin 24 jam, BPA free.',
    159000.00,
    'https://placehold.co/400x400/16213e/e94560?text=Tumbler',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000010',
    'a0000000-0000-0000-0000-000000000001',
    'LED Desk Lamp Touch',
    45,
    'Lampu meja LED dengan 3 mode warna, dimmer sentuh, dan port USB charging.',
    235000.00,
    'https://placehold.co/400x400/1a1a2e/533483?text=Desk+Lamp',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000011',
    'a0000000-0000-0000-0000-000000000001',
    'Aroma Diffuser Ultrasonic',
    55,
    'Diffuser aromaterapi 300ml dengan 7 warna LED, timer otomatis, dan operasi senyap.',
    185000.00,
    'https://placehold.co/400x400/e94560/1a1a2e?text=Diffuser',
    now()
  ),
  -- Olahraga
  (
    'b0000000-0000-0000-0000-000000000012',
    'a0000000-0000-0000-0000-000000000001',
    'Resistance Band Set (5pcs)',
    70,
    'Set 5 resistance band dengan tingkat resistensi berbeda, dilengkapi tas penyimpanan.',
    99000.00,
    'https://placehold.co/400x400/533483/16213e?text=Resistance+Band',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000013',
    'a0000000-0000-0000-0000-000000000001',
    'Yoga Mat Premium 6mm',
    40,
    'Matras yoga tebal 6mm, anti-slip, bahan TPE ramah lingkungan, dengan strap.',
    179000.00,
    'https://placehold.co/400x400/0f3460/533483?text=Yoga+Mat',
    now()
  ),
  -- Stationery
  (
    'b0000000-0000-0000-0000-000000000014',
    'a0000000-0000-0000-0000-000000000001',
    'Notebook A5 Hardcover',
    200,
    'Buku catatan A5 hardcover, 200 halaman kertas acid-free 100gsm, lay flat binding.',
    75000.00,
    'https://placehold.co/400x400/1a1a2e/e94560?text=Notebook',
    now()
  ),
  (
    'b0000000-0000-0000-0000-000000000015',
    'a0000000-0000-0000-0000-000000000001',
    'Pen Set Premium (3pcs)',
    150,
    'Set 3 pena gel premium 0.5mm (hitam, biru, merah), smooth writing, cepat kering.',
    45000.00,
    'https://placehold.co/400x400/16213e/533483?text=Pen+Set',
    now()
  )
on conflict (id) do nothing;
