"""
Database Seeder — Seeds sample products, categories, and an admin user
Run with: python seed.py
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine
from app import models
from app.auth import hash_password
from app.recommendation import update_all_popularity_scores

models.Base.metadata.create_all(bind=engine)

CATEGORIES = [
    {"name": "Electronics", "slug": "electronics", "icon": "🖥️", "description": "Gadgets and electronic devices"},
    {"name": "Mobiles", "slug": "mobiles", "icon": "📱", "description": "Smartphones and accessories"},
    {"name": "Laptops", "slug": "laptops", "icon": "💻", "description": "Laptops and notebooks"},
    {"name": "Audio", "slug": "audio", "icon": "🎧", "description": "Headphones, earbuds, speakers"},
    {"name": "Cameras", "slug": "cameras", "icon": "📷", "description": "DSLRs, mirrorless and action cameras"},
    {"name": "Clothing", "slug": "clothing", "icon": "👕", "description": "Men and women fashion"},
    {"name": "Footwear", "slug": "footwear", "icon": "👟", "description": "Shoes, sneakers and sandals"},
    {"name": "Home & Kitchen", "slug": "home-kitchen", "icon": "🏠", "description": "Home appliances and kitchenware"},
    {"name": "Books", "slug": "books", "icon": "📚", "description": "Academic, fiction and non-fiction books"},
    {"name": "Sports", "slug": "sports", "icon": "⚽", "description": "Sporting goods and fitness equipment"},
]

PRODUCTS = [
    # ── MOBILES ──────────────────────────────────────
    {
        "name": "Samsung Galaxy S24 Ultra",
        "slug": "samsung-galaxy-s24-ultra",
        "sku": "SAM-S24U-001",
        "brand": "Samsung",
        "category": "Mobiles",
        "price": 124999,
        "original_price": 134999,
        "discount_percent": 7.4,
        "stock": 45,
        "rating": 4.7,
        "review_count": 2183,
        "view_count": 85000,
        "purchase_count": 3200,
        "cart_add_count": 6900,
        "short_description": "200MP camera, Snapdragon 8 Gen 3, 5000mAh battery",
        "image_url": "https://images.samsung.com/is/image/samsung/s24ultra.jpg",
        "features": ["200MP Camera", "S Pen Included", "7 Years OS Updates", "Titanium Frame", "5000mAh Battery"],
        "specifications": {"Display": "6.8\" QHD+ 120Hz", "Processor": "Snapdragon 8 Gen 3", "RAM": "12GB", "Storage": "256GB", "Battery": "5000mAh", "OS": "Android 14"},
        "tags": ["flagship", "samsung", "5g", "amoled", "s-pen"],
        "is_featured": True, "is_trending": True,
    },
    {
        "name": "iPhone 15 Pro Max",
        "slug": "iphone-15-pro-max",
        "sku": "APL-IP15PM-001",
        "brand": "Apple",
        "category": "Mobiles",
        "price": 159900,
        "original_price": 164900,
        "discount_percent": 3.0,
        "stock": 32,
        "rating": 4.8,
        "review_count": 4521,
        "view_count": 120000,
        "purchase_count": 5100,
        "cart_add_count": 9200,
        "short_description": "A17 Pro chip, Titanium design, 48MP ProRAW camera",
        "image_url": "https://www.apple.com/newsroom/images/2023/09/apple-iphone-15-pro.jpg",
        "features": ["A17 Pro Chip", "48MP Main Camera", "Titanium Body", "Action Button", "USB-C"],
        "specifications": {"Display": "6.7\" Super Retina XDR OLED", "Chip": "A17 Pro", "RAM": "8GB", "Storage": "256GB", "Battery": "4422mAh", "OS": "iOS 17"},
        "tags": ["flagship", "apple", "iphone", "ios", "titanium"],
        "is_featured": True, "is_trending": True,
    },
    {
        "name": "OnePlus 12",
        "slug": "oneplus-12",
        "sku": "OP-12-001",
        "brand": "OnePlus",
        "category": "Mobiles",
        "price": 64999,
        "original_price": 69999,
        "discount_percent": 7.1,
        "stock": 78,
        "rating": 4.5,
        "review_count": 1432,
        "view_count": 48000,
        "purchase_count": 2100,
        "cart_add_count": 4300,
        "short_description": "Snapdragon 8 Gen 3, Hasselblad camera, 100W fast charging",
        "image_url": "https://oasis.opstatics.com/content/dam/oneplus-web/oneplus-12.jpg",
        "features": ["100W SuperVOOC Charging", "Hasselblad Tuning", "Snapdragon 8 Gen 3", "5400mAh Battery", "Alert Slider"],
        "specifications": {"Display": "6.82\" LTPO AMOLED 120Hz", "Processor": "Snapdragon 8 Gen 3", "RAM": "12GB", "Storage": "256GB", "Battery": "5400mAh", "OS": "OxygenOS 14"},
        "tags": ["oneplus", "fast-charging", "flagship"],
        "is_featured": True, "is_trending": False,
    },
    {
        "name": "Redmi Note 13 Pro+",
        "slug": "redmi-note-13-pro-plus",
        "sku": "RDM-N13PP-001",
        "brand": "Xiaomi",
        "category": "Mobiles",
        "price": 29999,
        "original_price": 34999,
        "discount_percent": 14.3,
        "stock": 150,
        "rating": 4.3,
        "review_count": 3200,
        "view_count": 95000,
        "purchase_count": 7800,
        "cart_add_count": 15000,
        "short_description": "200MP camera, 120W HyperCharge, Dimensity 7200 Ultra",
        "image_url": "https://i01.appmifile.com/redminote13.jpg",
        "features": ["200MP OIS Camera", "120W HyperCharge", "IP68 Water Resistant", "5000mAh Battery"],
        "specifications": {"Display": "6.67\" AMOLED 120Hz", "Processor": "Dimensity 7200 Ultra", "RAM": "8GB", "Storage": "256GB", "Battery": "5000mAh"},
        "tags": ["budget", "redmi", "camera-phone", "fast-charging"],
        "is_featured": False, "is_trending": True,
    },
    # ── LAPTOPS ──────────────────────────────────────
    {
        "name": "MacBook Pro 14\" M3 Pro",
        "slug": "macbook-pro-14-m3-pro",
        "sku": "APL-MBP14-M3P",
        "brand": "Apple",
        "category": "Laptops",
        "price": 198900,
        "original_price": 208900,
        "discount_percent": 4.8,
        "stock": 20,
        "rating": 4.9,
        "review_count": 872,
        "view_count": 62000,
        "purchase_count": 1200,
        "cart_add_count": 3100,
        "short_description": "M3 Pro chip, 18GB RAM, Liquid Retina XDR, 18h battery",
        "image_url": "https://www.apple.com/newsroom/images/2023/10/macbook-pro-m3.jpg",
        "features": ["M3 Pro Chip", "18GB Unified Memory", "18-Hour Battery", "Liquid Retina XDR Display", "MagSafe 3"],
        "specifications": {"Display": "14.2\" Liquid Retina XDR", "Chip": "Apple M3 Pro", "RAM": "18GB", "Storage": "512GB SSD", "Battery": "Up to 18 hours", "OS": "macOS Sonoma"},
        "tags": ["macbook", "apple", "professional", "m3", "laptops"],
        "is_featured": True, "is_trending": True,
    },
    {
        "name": "Dell XPS 15 (2024)",
        "slug": "dell-xps-15-2024",
        "sku": "DEL-XPS15-24",
        "brand": "Dell",
        "category": "Laptops",
        "price": 149990,
        "original_price": 164990,
        "discount_percent": 9.1,
        "stock": 18,
        "rating": 4.6,
        "review_count": 543,
        "view_count": 38000,
        "purchase_count": 890,
        "cart_add_count": 2100,
        "short_description": "Intel Core Ultra 7, OLED 3.5K touch display, RTX 4060",
        "image_url": "https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/notebooks/xps-notebooks/xps-15/xps-15-9530.jpg",
        "features": ["Intel Core Ultra 7 155H", "RTX 4060 8GB", "3.5K OLED Touchscreen", "32GB DDR5 RAM", "1TB NVMe SSD"],
        "specifications": {"Display": "15.6\" 3.5K OLED 60Hz Touch", "Processor": "Intel Core Ultra 7 155H", "GPU": "NVIDIA RTX 4060 8GB", "RAM": "32GB DDR5", "Storage": "1TB SSD"},
        "tags": ["dell", "xps", "oled", "gaming", "professional"],
        "is_featured": True, "is_trending": False,
    },
    {
        "name": "HP Pavilion 15 (AMD Ryzen 5)",
        "slug": "hp-pavilion-15-ryzen5",
        "sku": "HP-PAV15-R5",
        "brand": "HP",
        "category": "Laptops",
        "price": 54990,
        "original_price": 62990,
        "discount_percent": 12.7,
        "stock": 65,
        "rating": 4.2,
        "review_count": 1890,
        "view_count": 72000,
        "purchase_count": 4300,
        "cart_add_count": 8900,
        "short_description": "Ryzen 5 7530U, FHD IPS display, 8GB RAM, 512GB SSD",
        "image_url": "https://ssl-product-images.www8-hp.com/digmedialib/prodimg/knivel/c08303890.png",
        "features": ["AMD Ryzen 5 7530U", "FHD IPS Anti-Glare", "Fast Charge", "8GB DDR4 RAM", "Backlit Keyboard"],
        "specifications": {"Display": "15.6\" FHD IPS", "Processor": "AMD Ryzen 5 7530U", "RAM": "8GB DDR4", "Storage": "512GB SSD", "Battery": "Up to 8 hours"},
        "tags": ["budget", "hp", "student", "ryzen"],
        "is_featured": False, "is_trending": True,
    },
    # ── AUDIO ──────────────────────────────────────
    {
        "name": "Sony WH-1000XM5",
        "slug": "sony-wh-1000xm5",
        "sku": "SNY-WH1000XM5",
        "brand": "Sony",
        "category": "Audio",
        "price": 24990,
        "original_price": 29990,
        "discount_percent": 16.7,
        "stock": 120,
        "rating": 4.8,
        "review_count": 5643,
        "view_count": 180000,
        "purchase_count": 12000,
        "cart_add_count": 25000,
        "short_description": "Industry-leading ANC, 30hr battery, multipoint connection",
        "image_url": "https://www.sony.com/image/wh1000xm5.jpg",
        "features": ["Industry-Best ANC", "30-Hour Battery", "Multipoint Connection", "8 Mics", "Quick Charge"],
        "specifications": {"Driver": "30mm", "Frequency": "4Hz-40kHz", "Battery": "30 hours", "Weight": "250g", "Connectivity": "Bluetooth 5.2"},
        "tags": ["headphones", "anc", "sony", "wireless", "premium"],
        "is_featured": True, "is_trending": True,
    },
    {
        "name": "Apple AirPods Pro (2nd Gen)",
        "slug": "airpods-pro-2nd-gen",
        "sku": "APL-APP-2G",
        "brand": "Apple",
        "category": "Audio",
        "price": 24900,
        "original_price": 26990,
        "discount_percent": 7.7,
        "stock": 95,
        "rating": 4.7,
        "review_count": 8921,
        "view_count": 210000,
        "purchase_count": 15000,
        "cart_add_count": 32000,
        "short_description": "Advanced ANC, Transparency mode, Adaptive Audio, H2 chip",
        "image_url": "https://www.apple.com/newsroom/images/product/audio/standard/apple_airpods-pro-2nd-gen.jpg",
        "features": ["H2 Chip", "Up to 2× Noise Cancellation", "Adaptive Audio", "30H Total Battery", "USB-C Charging"],
        "specifications": {"Chip": "Apple H2", "ANC": "Yes", "Transparency": "Yes", "Battery": "6h earbuds + 24h case", "Water Resistance": "IPX4"},
        "tags": ["airpods", "apple", "tws", "anc", "ios"],
        "is_featured": True, "is_trending": True,
    },
    {
        "name": "boAt Airdopes 141",
        "slug": "boat-airdopes-141",
        "sku": "BOT-AD141",
        "brand": "boAt",
        "category": "Audio",
        "price": 1299,
        "original_price": 2499,
        "discount_percent": 48.0,
        "stock": 500,
        "rating": 4.0,
        "review_count": 125000,
        "view_count": 650000,
        "purchase_count": 85000,
        "cart_add_count": 180000,
        "short_description": "42H playtime, ENx tech, BEAST mode, budget TWS",
        "image_url": "https://www.boat-lifestyle.com/cdn/shop/products/airdopes141.jpg",
        "features": ["42H Total Playtime", "ENx Environmental Noise Cancellation", "BEAST Mode Low Latency", "IPX4 Water Resistant"],
        "specifications": {"Driver": "6mm", "Battery": "7h + 35h case", "Connectivity": "Bluetooth 5.2", "Latency": "60ms BEAST Mode"},
        "tags": ["budget", "boat", "tws", "earbuds", "india"],
        "is_featured": False, "is_trending": True,
    },
    # ── HOME & KITCHEN ──────────────────────────────
    {
        "name": "Instant Pot Duo 7-in-1",
        "slug": "instant-pot-duo-7in1",
        "sku": "IP-DUO-7IN1",
        "brand": "Instant Pot",
        "category": "Home & Kitchen",
        "price": 8499,
        "original_price": 12999,
        "discount_percent": 34.6,
        "stock": 85,
        "rating": 4.6,
        "review_count": 3450,
        "view_count": 67000,
        "purchase_count": 4200,
        "cart_add_count": 8900,
        "short_description": "Pressure cooker, slow cooker, rice cooker, steamer all-in-one",
        "image_url": "https://instantpot.com/images/duo.jpg",
        "features": ["7-in-1 Multi-Use", "6-Quart Capacity", "14 Smart Programs", "Stainless Steel Inner Pot", "Energy Saving"],
        "specifications": {"Capacity": "6 Quart", "Wattage": "1000W", "Material": "Stainless Steel", "Programs": "14"},
        "tags": ["kitchen", "instant-pot", "pressure-cooker", "home", "cooking"],
        "is_featured": False, "is_trending": True,
    },
    # ── BOOKS ────────────────────────────────────────
    {
        "name": "Clean Code by Robert C. Martin",
        "slug": "clean-code-robert-martin",
        "sku": "BK-CC-001",
        "brand": "Pearson",
        "category": "Books",
        "price": 649,
        "original_price": 999,
        "discount_percent": 35.0,
        "stock": 300,
        "rating": 4.7,
        "review_count": 21000,
        "view_count": 145000,
        "purchase_count": 32000,
        "cart_add_count": 58000,
        "short_description": "A handbook of agile software craftsmanship for developers",
        "image_url": "https://m.media-amazon.com/images/I/515iEcDr1GL.jpg",
        "features": ["Best Practices", "Real-world Code Examples", "Refactoring Techniques", "SOLID Principles"],
        "specifications": {"Pages": "431", "Language": "English", "Publisher": "Prentice Hall", "Edition": "1st"},
        "tags": ["programming", "software", "best-practices", "coding"],
        "is_featured": True, "is_trending": False,
    },
    # ── SPORTS ───────────────────────────────────────
    {
        "name": "Nivia Storm Football",
        "slug": "nivia-storm-football",
        "sku": "NIV-STM-FB",
        "brand": "Nivia",
        "category": "Sports",
        "price": 699,
        "original_price": 1199,
        "discount_percent": 41.7,
        "stock": 200,
        "rating": 4.3,
        "review_count": 5600,
        "view_count": 42000,
        "purchase_count": 8900,
        "cart_add_count": 17000,
        "short_description": "Size 5 football, 32-panel design, water-resistant PVC",
        "image_url": "https://nivia.com/images/storm-football.jpg",
        "features": ["Size 5", "32-Panel Design", "Water-Resistant PVC", "Machine Stitched", "Butyl Bladder"],
        "specifications": {"Size": "5", "Weight": "410g", "Material": "PVC", "Panels": "32"},
        "tags": ["football", "sports", "outdoor", "nivia"],
        "is_featured": False, "is_trending": False,
    },
    # ── CAMERAS ──────────────────────────────────────
    {
        "name": "Sony Alpha ZV-E10 II",
        "slug": "sony-alpha-zv-e10-ii",
        "sku": "SNY-ZVE10II",
        "brand": "Sony",
        "category": "Cameras",
        "price": 74990,
        "original_price": 82990,
        "discount_percent": 9.6,
        "stock": 28,
        "rating": 4.5,
        "review_count": 492,
        "view_count": 31000,
        "purchase_count": 780,
        "cart_add_count": 1900,
        "short_description": "APS-C mirrorless vlog camera, 26MP, 4K 60p, AI subject recognition",
        "image_url": "https://www.sony.com/image/zv-e10-II.jpg",
        "features": ["26MP APS-C Sensor", "4K 60p Video", "AI Subject Recognition AF", "Directional 3-Capsule Mic", "Vari-angle LCD"],
        "specifications": {"Sensor": "26.1MP APS-C Exmor R", "Video": "4K 60fps", "AF": "AI Subject Recognition", "Connectivity": "USB-C + Wi-Fi + BT"},
        "tags": ["camera", "vlog", "sony", "mirrorless", "4k"],
        "is_featured": True, "is_trending": True,
    },
]


def seed():
    db = SessionLocal()
    try:
        # ── Admin User ──
        admin = db.query(models.User).filter(models.User.email == "admin@shopsmart.ai").first()
        if not admin:
            admin = models.User(
                email="admin@shopsmart.ai",
                username="admin",
                full_name="Yogi Admin (VRSCET)",
                hashed_password=hash_password("Admin@1234"),
                is_admin=True
            )
            db.add(admin)
            print("✅ Admin user created: admin@shopsmart.ai / Admin@1234")

        # ── Demo User ──
        demo = db.query(models.User).filter(models.User.email == "demo@shopsmart.ai").first()
        if not demo:
            demo = models.User(
                email="demo@shopsmart.ai",
                username="demouser",
                full_name="Demo User",
                hashed_password=hash_password("Demo@1234"),
            )
            db.add(demo)
            print("✅ Demo user created: demo@shopsmart.ai / Demo@1234")

        db.flush()

        # ── Categories ──
        cat_map = {}
        for cat_data in CATEGORIES:
            existing = db.query(models.Category).filter(models.Category.slug == cat_data["slug"]).first()
            if not existing:
                cat = models.Category(**cat_data)
                db.add(cat)
                db.flush()
                cat_map[cat_data["name"]] = cat.id
                print(f"  📁 Category: {cat_data['name']}")
            else:
                cat_map[cat_data["name"]] = existing.id

        # ── Products ──
        for prod_data in PRODUCTS:
            existing = db.query(models.Product).filter(models.Product.sku == prod_data["sku"]).first()
            if existing:
                continue

            cat_id = cat_map.get(prod_data.pop("category"))
            prod = models.Product(**prod_data, category_id=cat_id)
            db.add(prod)
            print(f"  📦 Product: {prod.name}")

        db.commit()

        # Update popularity scores
        update_all_popularity_scores(db)
        print("\n✅ Popularity scores updated.")
        print("\n🎉 Database seeded successfully!")

    except Exception as e:
        db.rollback()
        print(f"❌ Seeding failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
