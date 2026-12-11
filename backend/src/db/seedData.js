export const DEFAULT_SETTINGS = {
  shop_name_primary: 'WAnTeD',
  shop_name_accent: 'SHOP',
  logo_url: '/logo.jpg',
  hero_title_primary: 'เกม Steam แท้',
  hero_title_accent: 'ราคาโดนใจ',
  hero_subtitle:
    'เลือกเกมที่ชอบ ดูราคาได้เลย สนใจซื้อกด "ทักแชทซื้อ" แล้วส่งข้อความมาทางแชทร้าน แอดมินตอบไว ส่งเกมเข้าบัญชีให้ทันที',
  trust_badge_1: 'ของแท้ 100%',
  trust_badge_2: 'ส่งไวภายในไม่กี่นาที',
  trust_badge_3: 'ซื้อง่ายผ่านแชทร้าน',
  contact_platform: 'TikTok',
  contact_handle: '@wanted_shop',
  contact_button_label: 'แชทกับร้าน @wanted_shop',
  contact_url: 'https://www.tiktok.com/@wanted_shop',
  contact_secondary_label: 'ทักแชทผ่าน Line Official (@wantedshop)',
  contact_secondary_url: 'https://line.me/R/ti/p/@wantedshop',
  buy_button_label: 'ทักแชทซื้อ',
  chat_message_template: 'สวัสดีครับ สนใจสั่งซื้อเกม {title} ราคา ฿{price}',
  footer_text:
    '© WAnTeD SHOP · ทักแชทได้ที่ TikTok @wanted_shop · ไม่ได้เป็นส่วนหนึ่งของ Valve Corporation',
  announcement_text: 'โปรโมชั่นเปิดร้านใหม่ WAnTeD SHOP ลดสูงสุด 58% · ทักแชทรับเกมแท้ทันที',
  monthly_top_title: '5 อันดับเกมขายดีประจำเดือน',
  monthly_top_month: 'ประจำเดือนธันวาคม 2569',
  monthly_top_subtitle: 'อัปเดตอันดับเกมที่ถูกซื้อมากที่สุดใหม่ทุกเดือน',
  site_theme: 'obsidian-gold'
};

export const DEFAULT_CATEGORIES = [
  { name: 'RPG', slug: 'rpg', sort_order: 1 },
  { name: 'Action', slug: 'action', sort_order: 2 },
  { name: 'Horror', slug: 'horror', sort_order: 3 },
  { name: 'Indie', slug: 'indie', sort_order: 4 },
  { name: 'Survival', slug: 'survival', sort_order: 5 },
  { name: 'Simulation', slug: 'simulation', sort_order: 6 }
];

export const DEFAULT_GAMES = [
  {
    title: 'Elden Ring',
    category_slug: 'rpg',
    price: 1290,
    original_price: 1590,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg',
    description: 'เกม Action RPG โลกเปิดระดับตำนานจาก FromSoftware ส่งเป็น Steam Gift แท้ 100%',
    platform: 'Steam',
    is_featured: 1,
    click_count: 48,
    sort_order: 1
  },
  {
    title: 'Cyberpunk 2077',
    category_slug: 'rpg',
    price: 890,
    original_price: 1290,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg',
    description: 'ผจญภัยใน Night City เมืองแห่งอนาคต กราฟิกจัดเต็ม เนื้อเรื่องเข้มข้น',
    platform: 'Steam',
    is_featured: 1,
    click_count: 37,
    sort_order: 2
  },
  {
    title: "Baldur's Gate 3",
    category_slug: 'rpg',
    price: 1350,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg',
    description: 'เกม RPG แห่งปี เล่นคนเดียวหรือ Co-op กับเพื่อนได้สูงสุด 4 คน',
    platform: 'Steam',
    is_featured: 0,
    click_count: 24,
    sort_order: 3
  },
  {
    title: 'Grand Theft Auto V',
    category_slug: 'action',
    price: 490,
    original_price: 1190,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/271590/header.jpg',
    description: 'GTA V Premium Edition พร้อมเล่น Online และรองรับ FiveM',
    platform: 'Steam',
    is_featured: 1,
    click_count: 42,
    sort_order: 4
  },
  {
    title: 'Red Dead Redemption 2',
    category_slug: 'action',
    price: 690,
    original_price: 1490,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/header.jpg',
    description: 'มหากาพย์คาวบอยโลกเปิดที่สมจริงที่สุดจาก Rockstar Games',
    platform: 'Steam',
    is_featured: 1,
    click_count: 29,
    sort_order: 5
  },
  {
    title: 'Resident Evil 4',
    category_slug: 'horror',
    price: 990,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/header.jpg',
    description: 'รีเมคระดับมาสเตอร์พีซ สยองขวัญเอาตัวรอดสุดมันส์',
    platform: 'Steam',
    is_featured: 0,
    click_count: 15,
    sort_order: 6
  },
  {
    title: 'Stardew Valley',
    category_slug: 'indie',
    price: 199,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/413150/header.jpg',
    description: 'เกมทำฟาร์มสุดอบอุ่น เล่นเพลินคนเดียวหรือชวนเพื่อนมาสร้างฟาร์มด้วยกัน',
    platform: 'Steam',
    is_featured: 0,
    click_count: 18,
    sort_order: 7
  },
  {
    title: 'Hades',
    category_slug: 'indie',
    price: 259,
    original_price: 359,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1145360/header.jpg',
    description: 'เกม Action Roguelike ภาพสวย ดนตรีมันส์ รางวัลเพียบ',
    platform: 'Steam',
    is_featured: 0,
    click_count: 11,
    sort_order: 8
  },
  {
    title: 'Hollow Knight',
    category_slug: 'indie',
    price: 149,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/367520/header.jpg',
    description: 'ผจญภัยใต้อาณาจักรแมลงสุดท้าทาย สไตล์ Metroidvania',
    platform: 'Steam',
    is_featured: 0,
    click_count: 14,
    sort_order: 9
  },
  {
    title: 'NARAKA: BLADEPOINT',
    category_slug: 'action',
    price: 390,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1203220/header.jpg',
    description: 'แบทเทิลรอยัลจอมยุทธ์ แอคชั่นฟันดาบสุดเดือด 60 ผู้เล่น',
    platform: 'Steam',
    is_featured: 0,
    click_count: 9,
    sort_order: 10
  },
  {
    title: 'Valheim',
    category_slug: 'survival',
    price: 259,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/892970/header.jpg',
    description: 'เอาตัวรอดสไตล์ไวกิ้ง สร้างฐาน ล่าบอส เล่นกับเพื่อนได้สูงสุด 10 คน',
    platform: 'Steam',
    is_featured: 0,
    click_count: 12,
    sort_order: 11
  },
  {
    title: 'Terraria',
    category_slug: 'survival',
    price: 139,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/105600/header.jpg',
    description: 'เกม Sandbox 2D ขุดแร่ สร้างบ้าน ล่าบอส คอนเทนต์แน่นมาก',
    platform: 'Steam',
    is_featured: 0,
    click_count: 10,
    sort_order: 12
  },
  {
    title: 'Palworld',
    category_slug: 'survival',
    price: 590,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1623730/header.jpg',
    description: 'จับมอนสเตอร์ สร้างฐาน ออกผจญภัยเอาตัวรอดในโลกกว้าง',
    platform: 'Steam',
    is_featured: 0,
    click_count: 21,
    sort_order: 13
  },
  {
    title: 'Black Myth: Wukong',
    category_slug: 'action',
    price: 1490,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2358720/header.jpg',
    description: 'สวมบทบาทผู้ถูกเลือก ผจญภัยตำนานไซอิ๋ว กราฟิกระดับ Next-Gen',
    platform: 'Steam',
    is_featured: 1,
    click_count: 34,
    sort_order: 14
  },
  {
    title: "Marvel's Spider-Man Remastered",
    category_slug: 'action',
    price: 1290,
    original_price: 1790,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1817070/header.jpg',
    description: 'โหนใยทั่วนิวยอร์ก ปกป้องเมืองในบทบาท Peter Parker',
    platform: 'Steam',
    is_featured: 0,
    click_count: 16,
    sort_order: 15
  },
  {
    title: 'The Sims 4 Bundle',
    category_slug: 'simulation',
    price: 590,
    original_price: null,
    image_url: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1222670/header.jpg',
    description: 'ชุดรวมภาคเสริม The Sims 4 สร้างบ้าน สร้างตัวละคร ใช้ชีวิตในฝัน',
    platform: 'Steam',
    is_featured: 0,
    click_count: 13,
    sort_order: 16
  }
];

export const DEFAULT_INQUIRY_LOGS = [
  { game_title: 'Elden Ring', minutes_ago: 6 },
  { game_title: 'Grand Theft Auto V', minutes_ago: 18 },
  { game_title: 'Black Myth: Wukong', minutes_ago: 32 },
  { game_title: 'Cyberpunk 2077', minutes_ago: 55 },
  { game_title: 'Red Dead Redemption 2', minutes_ago: 84 },
  { game_title: 'Palworld', minutes_ago: 112 },
  { game_title: "Baldur's Gate 3", minutes_ago: 145 },
  { game_title: 'Elden Ring', minutes_ago: 190 },
  { game_title: "Marvel's Spider-Man Remastered", minutes_ago: 240 },
  { game_title: 'Stardew Valley', minutes_ago: 310 }
];
