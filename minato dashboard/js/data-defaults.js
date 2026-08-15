/**
 * MINATO SUSHI — data-defaults.js
 * Embedded default seed datasets for 100% offline & file:// instant auto-boot.
 */

const DEFAULT_DATA = {
  stock: [
    {
      "id": "STK-001",
      "name": "Fresh Atlantic Salmon (Sashimi Grade)",
      "category": "Fish & Seafood",
      "quantity": 4.8,
      "unit": "kg",
      "minThreshold": 2.0,
      "costPerUnit": 24.50,
      "supplier": "Nordic Seafood Express",
      "expiryDate": "2026-08-18",
      "status": "IN_STOCK",
      "location": "Cold Vault Drawer A1",
      "notes": "Delivered chilled daily at 2°C. Trimmed and deboned."
    },
    {
      "id": "STK-002",
      "name": "Yellowfin Tuna Loin",
      "category": "Fish & Seafood",
      "quantity": 1.2,
      "unit": "kg",
      "minThreshold": 1.5,
      "costPerUnit": 32.00,
      "supplier": "Ocean Harvest Ltd",
      "expiryDate": "2026-08-17",
      "status": "LOW_STOCK",
      "location": "Cold Vault Drawer A2",
      "notes": "Deep red color, pristine cut for nigiri and spicy tuna tartare."
    },
    {
      "id": "STK-003",
      "name": "Tiger Prawns / Ebi (Cooked & Butterfly)",
      "category": "Fish & Seafood",
      "quantity": 0.0,
      "unit": "kg",
      "minThreshold": 1.0,
      "costPerUnit": 19.80,
      "supplier": "Asian Market Direct",
      "expiryDate": "2026-08-20",
      "status": "OUT_OF_STOCK",
      "location": "Freezer Box 3",
      "notes": "Need to order 3kg before weekend rush."
    },
    {
      "id": "STK-004",
      "name": "Smoked Unagi (BBQ Eel Fillet)",
      "category": "Fish & Seafood",
      "quantity": 2.5,
      "unit": "kg",
      "minThreshold": 1.0,
      "costPerUnit": 28.00,
      "supplier": "Tokyo Gourmet Wholesalers",
      "expiryDate": "2026-09-15",
      "status": "IN_STOCK",
      "location": "Freezer Box 1",
      "notes": "Vacuum sealed frozen fillets. Defrost 2 hours prior."
    },
    {
      "id": "STK-005",
      "name": "Koshihikari Premium Sushi Rice",
      "category": "Rice & Dry Goods",
      "quantity": 18.5,
      "unit": "kg",
      "minThreshold": 10.0,
      "costPerUnit": 3.80,
      "supplier": "Nippon Grain Corp",
      "expiryDate": "2027-02-10",
      "status": "IN_STOCK",
      "location": "Dry Pantry Bin 1",
      "notes": "Short grain polished rice. Wash 4 times before cooking."
    },
    {
      "id": "STK-006",
      "name": "Gold Grade Yaki Nori Sheets (50 pcs/pack)",
      "category": "Rice & Dry Goods",
      "quantity": 6.0,
      "unit": "packs",
      "minThreshold": 3.0,
      "costPerUnit": 8.50,
      "supplier": "Tokyo Gourmet Wholesalers",
      "expiryDate": "2027-04-01",
      "status": "IN_STOCK",
      "location": "Dry Pantry Shelf 2",
      "notes": "Crisp toasted seaweed sheets."
    },
    {
      "id": "STK-007",
      "name": "Hass Avocados (Ripe & Ready)",
      "category": "Vegetables & Fruits",
      "quantity": 14,
      "unit": "pcs",
      "minThreshold": 8,
      "costPerUnit": 1.10,
      "supplier": "Fresh Valley Market",
      "expiryDate": "2026-08-19",
      "status": "IN_STOCK",
      "location": "Crisper Unit B",
      "notes": "Keep chilled to slow down softening."
    },
    {
      "id": "STK-008",
      "name": "Japanese English Cucumbers",
      "category": "Vegetables & Fruits",
      "quantity": 8,
      "unit": "pcs",
      "minThreshold": 5,
      "costPerUnit": 0.85,
      "supplier": "Fresh Valley Market",
      "expiryDate": "2026-08-22",
      "status": "IN_STOCK",
      "location": "Crisper Unit B",
      "notes": "Seedless, ultra crunchy for maki strips."
    },
    {
      "id": "STK-009",
      "name": "Philadelphia Cream Cheese Blocks",
      "category": "Dairy & Extras",
      "quantity": 1.8,
      "unit": "kg",
      "minThreshold": 1.0,
      "costPerUnit": 9.20,
      "supplier": "Metro Foodservice",
      "expiryDate": "2026-09-05",
      "status": "IN_STOCK",
      "location": "Dairy Chiller",
      "notes": "For Philadelphia and Dragon rolls."
    },
    {
      "id": "STK-010",
      "name": "Hon-Wasabi Paste Tube (300g)",
      "category": "Sauces & Seasonings",
      "quantity": 3,
      "unit": "tubes",
      "minThreshold": 2,
      "costPerUnit": 6.40,
      "supplier": "Tokyo Gourmet Wholesalers",
      "expiryDate": "2026-11-30",
      "status": "IN_STOCK",
      "location": "Condiment Rack",
      "notes": "Authentic grated Japanese horseradish blend."
    },
    {
      "id": "STK-011",
      "name": "Japanese Kewpie Spicy Mayo (500g)",
      "category": "Sauces & Seasonings",
      "quantity": 2,
      "unit": "bottles",
      "minThreshold": 2,
      "costPerUnit": 5.20,
      "supplier": "Asian Market Direct",
      "expiryDate": "2026-10-15",
      "status": "LOW_STOCK",
      "location": "Condiment Rack",
      "notes": "Signature blend with togarashi and sriracha."
    },
    {
      "id": "STK-012",
      "name": "Sweet Unagi Glaze / Kabayaki Sauce (1L)",
      "category": "Sauces & Seasonings",
      "quantity": 2.2,
      "unit": "L",
      "minThreshold": 1.0,
      "costPerUnit": 11.50,
      "supplier": "Asian Market Direct",
      "expiryDate": "2026-12-01",
      "status": "IN_STOCK",
      "location": "Condiment Rack",
      "notes": "Thick caramel soy glaze for torched rolls."
    },
    {
      "id": "STK-013",
      "name": "Rice Seasoning Vinegar (Mizkan Sushizu 1.8L)",
      "category": "Sauces & Seasonings",
      "quantity": 3.5,
      "unit": "L",
      "minThreshold": 2.0,
      "costPerUnit": 8.00,
      "supplier": "Asian Market Direct",
      "expiryDate": "2027-05-10",
      "status": "IN_STOCK",
      "location": "Prep Table Shelf",
      "notes": "Pre-balanced with sugar, salt and kombu extract."
    },
    {
      "id": "STK-014",
      "name": "Orange Tobiko (Flying Fish Roe 500g)",
      "category": "Fish & Seafood",
      "quantity": 0.8,
      "unit": "kg",
      "minThreshold": 0.5,
      "costPerUnit": 38.00,
      "supplier": "Tokyo Gourmet Wholesalers",
      "expiryDate": "2026-09-01",
      "status": "IN_STOCK",
      "location": "Cold Vault Drawer A3",
      "notes": "Crunchy popping topping for California and Rainbow rolls."
    },
    {
      "id": "STK-015",
      "name": "Eco Craft Sushi Takeout Boxes (Large - 24 pcs)",
      "category": "Packaging",
      "quantity": 85,
      "unit": "pcs",
      "minThreshold": 40,
      "costPerUnit": 0.65,
      "supplier": "EcoPack Supplies",
      "expiryDate": "2029-01-01",
      "status": "IN_STOCK",
      "location": "Packaging Bay Left",
      "notes": "Biodegradable with transparent window and moisture barrier."
    },
    {
      "id": "STK-016",
      "name": "Eco Craft Sushi Takeout Boxes (Medium - 12 pcs)",
      "category": "Packaging",
      "quantity": 25,
      "unit": "pcs",
      "minThreshold": 30,
      "costPerUnit": 0.45,
      "supplier": "EcoPack Supplies",
      "expiryDate": "2029-01-01",
      "status": "LOW_STOCK",
      "location": "Packaging Bay Left",
      "notes": "Used for individual lunch roll combos."
    },
    {
      "id": "STK-017",
      "name": "Bamboo Chopsticks in Minato Sleeve (Pair)",
      "category": "Packaging",
      "quantity": 210,
      "unit": "pairs",
      "minThreshold": 100,
      "costPerUnit": 0.12,
      "supplier": "EcoPack Supplies",
      "expiryDate": "2029-01-01",
      "status": "IN_STOCK",
      "location": "Packaging Bay Right",
      "notes": "Custom branded sleeves."
    },
    {
      "id": "STK-018",
      "name": "Soy Sauce Fish Droppers & Dipping Cups",
      "category": "Packaging",
      "quantity": 180,
      "unit": "pcs",
      "minThreshold": 80,
      "costPerUnit": 0.08,
      "supplier": "EcoPack Supplies",
      "expiryDate": "2028-01-01",
      "status": "IN_STOCK",
      "location": "Packaging Bay Right",
      "notes": "Leak-proof soy sauce containers."
    }
  ],
  menu: [
    {
      "id": "MENU-001",
      "name": "Minato Signature Salmon Roll (8 pcs)",
      "category": "Signature Rolls",
      "price": 14.50,
      "description": "Fresh Atlantic salmon, creamy avocado, cucumber, wrapped with seared salmon on top, drizzled with unagi glaze and spicy mayo.",
      "emoji": "🍣",
      "isAvailable": true,
      "prepTimeMin": 8,
      "recipeId": "REC-001"
    },
    {
      "id": "MENU-002",
      "name": "Spicy Maguro Tuna Roll (8 pcs)",
      "category": "Signature Rolls",
      "price": 15.00,
      "description": "Diced yellowfin tuna tossed with spicy kewpie mayo, shichimi togarashi, cucumber, topped with crunchy tempura flakes.",
      "emoji": "🌶️",
      "isAvailable": true,
      "prepTimeMin": 7,
      "recipeId": "REC-002"
    },
    {
      "id": "MENU-003",
      "name": "Philadelphia Classic (8 pcs)",
      "category": "Classic Rolls",
      "price": 13.00,
      "description": "Smoked salmon, Philadelphia cream cheese, Japanese cucumber, toasted sesame seeds.",
      "emoji": "🧀",
      "isAvailable": true,
      "prepTimeMin": 6,
      "recipeId": "REC-003"
    },
    {
      "id": "MENU-004",
      "name": "Dragon Unagi Roll (8 pcs)",
      "category": "Specialty Rolls",
      "price": 17.50,
      "description": "BBQ eel and cucumber rolled inside, topped with thinly sliced avocado, unagi glaze, and tobiko caviar.",
      "emoji": "🐉",
      "isAvailable": true,
      "prepTimeMin": 10,
      "recipeId": "REC-004"
    },
    {
      "id": "MENU-005",
      "name": "Salmon Nigiri Trio (3 pcs)",
      "category": "Nigiri & Sashimi",
      "price": 8.50,
      "description": "Classic raw salmon, aburi flamed salmon with unagi glaze, and salmon belly with yuzu kosho.",
      "emoji": "🍣",
      "isAvailable": true,
      "prepTimeMin": 4,
      "recipeId": "REC-005"
    },
    {
      "id": "MENU-006",
      "name": "Sashimi Deluxe Moriawase (12 pcs)",
      "category": "Nigiri & Sashimi",
      "price": 24.00,
      "description": "6x Fresh Salmon sashimi, 6x Yellowfin Tuna sashimi served over shredded daikon and shiso leaf.",
      "emoji": "🍱",
      "isAvailable": true,
      "prepTimeMin": 6,
      "recipeId": "REC-006"
    },
    {
      "id": "MENU-007",
      "name": "Minato Omakase Platter (28 pcs)",
      "category": "Sushi Sets & Platters",
      "price": 42.00,
      "description": "Chef's ultimate party platter: 8x Signature Salmon Roll, 8x Spicy Tuna, 4x Salmon Nigiri, 4x Tuna Nigiri, 4x Salmon Sashimi.",
      "emoji": "🍱",
      "isAvailable": true,
      "prepTimeMin": 20,
      "recipeId": "REC-007"
    },
    {
      "id": "MENU-008",
      "name": "Avocado Maki (6 pcs - Vegan)",
      "category": "Classic Rolls",
      "price": 6.50,
      "description": "Simple and pure ripe avocado wrapped in seasoned sushi rice and crisp nori seaweed.",
      "emoji": "🥑",
      "isAvailable": true,
      "prepTimeMin": 4,
      "recipeId": "REC-008"
    },
    {
      "id": "MENU-009",
      "name": "Steamed Sea Salt Edamame",
      "category": "Sides & Starters",
      "price": 5.00,
      "description": "Young soybeans in pod, steamed fresh and sprinkled with coarse Maldon sea salt flakes.",
      "emoji": "🫛",
      "isAvailable": true,
      "prepTimeMin": 3,
      "recipeId": "REC-009"
    },
    {
      "id": "MENU-010",
      "name": "Japanese Green Tea & Yuzu Soda",
      "category": "Beverages",
      "price": 3.50,
      "description": "Chilled sparkling citrus soda infused with organic Japanese green tea.",
      "emoji": "🍵",
      "isAvailable": true,
      "prepTimeMin": 1,
      "recipeId": "REC-010"
    }
  ],
  recipes: [
    {
      "id": "REC-001",
      "menuItemId": "MENU-001",
      "name": "Minato Signature Salmon Roll Recipe",
      "ingredients": [
        { "stockId": "STK-001", "name": "Fresh Atlantic Salmon", "quantity": 0.12, "unit": "kg" },
        { "stockId": "STK-005", "name": "Koshihikari Sushi Rice", "quantity": 0.14, "unit": "kg" },
        { "stockId": "STK-006", "name": "Gold Grade Yaki Nori", "quantity": 0.02, "unit": "packs" },
        { "stockId": "STK-007", "name": "Hass Avocado", "quantity": 0.33, "unit": "pcs" },
        { "stockId": "STK-008", "name": "Japanese Cucumber", "quantity": 0.25, "unit": "pcs" },
        { "stockId": "STK-011", "name": "Spicy Mayo", "quantity": 0.02, "unit": "bottles" },
        { "stockId": "STK-012", "name": "Unagi Glaze", "quantity": 0.015, "unit": "L" },
        { "stockId": "STK-016", "name": "Eco Craft Medium Box", "quantity": 1, "unit": "pcs" },
        { "stockId": "STK-017", "name": "Bamboo Chopsticks", "quantity": 1, "unit": "pairs" },
        { "stockId": "STK-018", "name": "Soy Sauce Dropper", "quantity": 1, "unit": "pcs" }
      ],
      "prepNotes": "Layer fresh salmon inside and thin cut salmon on outside. Torch for 3 seconds before slicing into 8 pieces."
    },
    {
      "id": "REC-002",
      "menuItemId": "MENU-002",
      "name": "Spicy Maguro Tuna Roll Recipe",
      "ingredients": [
        { "stockId": "STK-002", "name": "Yellowfin Tuna Loin", "quantity": 0.11, "unit": "kg" },
        { "stockId": "STK-005", "name": "Koshihikari Sushi Rice", "quantity": 0.14, "unit": "kg" },
        { "stockId": "STK-006", "name": "Gold Grade Yaki Nori", "quantity": 0.02, "unit": "packs" },
        { "stockId": "STK-008", "name": "Japanese Cucumber", "quantity": 0.25, "unit": "pcs" },
        { "stockId": "STK-011", "name": "Spicy Mayo", "quantity": 0.03, "unit": "bottles" },
        { "stockId": "STK-016", "name": "Eco Craft Medium Box", "quantity": 1, "unit": "pcs" },
        { "stockId": "STK-017", "name": "Bamboo Chopsticks", "quantity": 1, "unit": "pairs" }
      ],
      "prepNotes": "Dice tuna finely into 4mm cubes, fold gently with spicy kewpie mayo."
    },
    {
      "id": "REC-003",
      "menuItemId": "MENU-003",
      "name": "Philadelphia Classic Recipe",
      "ingredients": [
        { "stockId": "STK-001", "name": "Fresh Atlantic Salmon", "quantity": 0.09, "unit": "kg" },
        { "stockId": "STK-009", "name": "Philadelphia Cream Cheese", "quantity": 0.04, "unit": "kg" },
        { "stockId": "STK-005", "name": "Koshihikari Sushi Rice", "quantity": 0.13, "unit": "kg" },
        { "stockId": "STK-006", "name": "Gold Grade Yaki Nori", "quantity": 0.02, "unit": "packs" },
        { "stockId": "STK-008", "name": "Japanese Cucumber", "quantity": 0.25, "unit": "pcs" },
        { "stockId": "STK-016", "name": "Eco Craft Medium Box", "quantity": 1, "unit": "pcs" },
        { "stockId": "STK-017", "name": "Bamboo Chopsticks", "quantity": 1, "unit": "pairs" }
      ],
      "prepNotes": "Ensure cream cheese is chilled and sliced into uniform baton shapes."
    },
    {
      "id": "REC-004",
      "menuItemId": "MENU-004",
      "name": "Dragon Unagi Roll Recipe",
      "ingredients": [
        { "stockId": "STK-004", "name": "Smoked Unagi Fillet", "quantity": 0.09, "unit": "kg" },
        { "stockId": "STK-007", "name": "Hass Avocado", "quantity": 0.5, "unit": "pcs" },
        { "stockId": "STK-005", "name": "Koshihikari Sushi Rice", "quantity": 0.14, "unit": "kg" },
        { "stockId": "STK-006", "name": "Gold Grade Yaki Nori", "quantity": 0.02, "unit": "packs" },
        { "stockId": "STK-008", "name": "Japanese Cucumber", "quantity": 0.25, "unit": "pcs" },
        { "stockId": "STK-012", "name": "Unagi Glaze", "quantity": 0.02, "unit": "L" },
        { "stockId": "STK-014", "name": "Orange Tobiko", "quantity": 0.015, "unit": "kg" },
        { "stockId": "STK-016", "name": "Eco Craft Medium Box", "quantity": 1, "unit": "pcs" },
        { "stockId": "STK-017", "name": "Bamboo Chopsticks", "quantity": 1, "unit": "pairs" }
      ],
      "prepNotes": "Warm unagi gently before rolling. Fan sliced avocado over top in dragon scale pattern."
    },
    {
      "id": "REC-005",
      "menuItemId": "MENU-005",
      "name": "Salmon Nigiri Trio Recipe",
      "ingredients": [
        { "stockId": "STK-001", "name": "Fresh Atlantic Salmon", "quantity": 0.075, "unit": "kg" },
        { "stockId": "STK-005", "name": "Koshihikari Sushi Rice", "quantity": 0.06, "unit": "kg" },
        { "stockId": "STK-010", "name": "Wasabi Paste", "quantity": 0.01, "unit": "tubes" },
        { "stockId": "STK-017", "name": "Bamboo Chopsticks", "quantity": 1, "unit": "pairs" }
      ],
      "prepNotes": "Hand mould three 20g rice shari pillows. Dab wasabi on fish underside."
    },
    {
      "id": "REC-006",
      "menuItemId": "MENU-006",
      "name": "Sashimi Deluxe Moriawase Recipe",
      "ingredients": [
        { "stockId": "STK-001", "name": "Fresh Atlantic Salmon", "quantity": 0.14, "unit": "kg" },
        { "stockId": "STK-002", "name": "Yellowfin Tuna Loin", "quantity": 0.14, "unit": "kg" },
        { "stockId": "STK-010", "name": "Wasabi Paste", "quantity": 0.02, "unit": "tubes" },
        { "stockId": "STK-016", "name": "Eco Craft Medium Box", "quantity": 1, "unit": "pcs" },
        { "stockId": "STK-017", "name": "Bamboo Chopsticks", "quantity": 1, "unit": "pairs" }
      ],
      "prepNotes": "Angle cut 8mm thick uniform slices. Serve with lemon wheel and wasabi quenelle."
    },
    {
      "id": "REC-007",
      "menuItemId": "MENU-007",
      "name": "Minato Omakase Platter (28 pcs) Recipe",
      "ingredients": [
        { "stockId": "STK-001", "name": "Fresh Atlantic Salmon", "quantity": 0.32, "unit": "kg" },
        { "stockId": "STK-002", "name": "Yellowfin Tuna Loin", "quantity": 0.22, "unit": "kg" },
        { "stockId": "STK-005", "name": "Koshihikari Sushi Rice", "quantity": 0.45, "unit": "kg" },
        { "stockId": "STK-006", "name": "Gold Grade Yaki Nori", "quantity": 0.05, "unit": "packs" },
        { "stockId": "STK-007", "name": "Hass Avocado", "quantity": 0.66, "unit": "pcs" },
        { "stockId": "STK-008", "name": "Japanese Cucumber", "quantity": 0.5, "unit": "pcs" },
        { "stockId": "STK-015", "name": "Eco Craft Large Box", "quantity": 1, "unit": "pcs" },
        { "stockId": "STK-017", "name": "Bamboo Chopsticks", "quantity": 2, "unit": "pairs" },
        { "stockId": "STK-018", "name": "Soy Sauce Dropper", "quantity": 2, "unit": "pcs" }
      ],
      "prepNotes": "Arranged aesthetically in circular presentation in large biodegradable party platter box."
    },
    {
      "id": "REC-008",
      "menuItemId": "MENU-008",
      "name": "Avocado Maki Recipe",
      "ingredients": [
        { "stockId": "STK-007", "name": "Hass Avocado", "quantity": 0.5, "unit": "pcs" },
        { "stockId": "STK-005", "name": "Koshihikari Sushi Rice", "quantity": 0.10, "unit": "kg" },
        { "stockId": "STK-006", "name": "Gold Grade Yaki Nori", "quantity": 0.01, "unit": "packs" },
        { "stockId": "STK-017", "name": "Bamboo Chopsticks", "quantity": 1, "unit": "pairs" }
      ],
      "prepNotes": "Hosomaki small roll, tight roll with half nori sheet."
    }
  ],
  clients: [
    {
      "id": "CLI-001",
      "name": "Elena Rostova",
      "phone": "+1 (555) 234-8901",
      "address": "742 Evergreen Terrace, Apt 4B",
      "zone": "Downtown (Zone A)",
      "tags": ["VIP", "Regular"],
      "totalSpent": 348.50,
      "ordersCount": 9,
      "lastOrderDate": "2026-08-15",
      "notes": "Loves extra pickled ginger. Gate intercom code #4012. Extra crispy tempura flakes."
    },
    {
      "id": "CLI-002",
      "name": "Marcus Vance",
      "phone": "+1 (555) 876-5432",
      "address": "1208 Pine Crest Blvd, Suite 200",
      "zone": "North Hills (Zone B)",
      "tags": ["Regular"],
      "totalSpent": 215.00,
      "ordersCount": 5,
      "lastOrderDate": "2026-08-14",
      "notes": "NO WASABI EVER (mild allergy). Prefers delivery left at reception desk."
    },
    {
      "id": "CLI-003",
      "name": "Sophie Chen",
      "phone": "+1 (555) 432-1098",
      "address": "88 Sakura Garden Way, House #3",
      "zone": "East Suburbs (Zone C)",
      "tags": ["VIP"],
      "totalSpent": 580.00,
      "ordersCount": 12,
      "lastOrderDate": "2026-08-15",
      "notes": "Always orders Omakase platters for family dinner. Always tip cash."
    },
    {
      "id": "CLI-004",
      "name": "David Miller",
      "phone": "+1 (555) 654-7890",
      "address": "310 Harbor View St",
      "zone": "Downtown (Zone A)",
      "tags": ["New"],
      "totalSpent": 32.50,
      "ordersCount": 1,
      "lastOrderDate": "2026-08-15",
      "notes": "Call 5 minutes before arrival so he can come down to lobby."
    },
    {
      "id": "CLI-005",
      "name": "Amina & Tariq Al-Mansoor",
      "phone": "+1 (555) 901-2345",
      "address": "55 Magnolia Avenue",
      "zone": "North Hills (Zone B)",
      "tags": ["Regular"],
      "totalSpent": 182.00,
      "ordersCount": 4,
      "lastOrderDate": "2026-08-12",
      "notes": "Halal seafood only (no unagi eel/mirin if possible). Very polite."
    }
  ],
  orders: [
    {
      "id": "ORD-2026-104",
      "orderNumber": "#104",
      "createdAt": "2026-08-15T16:30:00",
      "clientId": "CLI-001",
      "clientName": "Elena Rostova",
      "clientPhone": "+1 (555) 234-8901",
      "deliveryAddress": "742 Evergreen Terrace, Apt 4B",
      "deliveryZone": "Downtown (Zone A)",
      "status": "PREPARING",
      "paymentMethod": "CARD_ONLINE",
      "paymentStatus": "PAID",
      "items": [
        {
          "menuId": "MENU-001",
          "name": "Minato Signature Salmon Roll (8 pcs)",
          "quantity": 2,
          "unitPrice": 14.50,
          "totalPrice": 29.00
        },
        {
          "menuId": "MENU-009",
          "name": "Steamed Sea Salt Edamame",
          "quantity": 1,
          "unitPrice": 5.00,
          "totalPrice": 5.00
        }
      ],
      "subtotal": 34.00,
      "deliveryFee": 3.50,
      "discount": 0.00,
      "total": 37.50,
      "notes": "Extra pickled ginger please! Intercom #4012.",
      "estimatedDeliveryTime": "17:35",
      "folderId": "orders-today"
    },
    {
      "id": "ORD-2026-105",
      "orderNumber": "#105",
      "createdAt": "2026-08-15T16:45:00",
      "clientId": "CLI-003",
      "clientName": "Sophie Chen",
      "clientPhone": "+1 (555) 432-1098",
      "deliveryAddress": "88 Sakura Garden Way, House #3",
      "deliveryZone": "East Suburbs (Zone C)",
      "status": "OUT_FOR_DELIVERY",
      "paymentMethod": "CASH_ON_DELIVERY",
      "paymentStatus": "UNPAID",
      "items": [
        {
          "menuId": "MENU-007",
          "name": "Minato Omakase Platter (28 pcs)",
          "quantity": 1,
          "unitPrice": 42.00,
          "totalPrice": 42.00
        },
        {
          "menuId": "MENU-010",
          "name": "Japanese Green Tea & Yuzu Soda",
          "quantity": 2,
          "unitPrice": 3.50,
          "totalPrice": 7.00
        }
      ],
      "subtotal": 49.00,
      "deliveryFee": 5.00,
      "discount": 4.00,
      "total": 50.00,
      "notes": "Family anniversary dinner. Bring change for $100 bill.",
      "estimatedDeliveryTime": "17:40",
      "folderId": "orders-in-progress"
    },
    {
      "id": "ORD-2026-106",
      "orderNumber": "#106",
      "createdAt": "2026-08-15T17:05:00",
      "clientId": "CLI-004",
      "clientName": "David Miller",
      "clientPhone": "+1 (555) 654-7890",
      "deliveryAddress": "310 Harbor View St",
      "deliveryZone": "Downtown (Zone A)",
      "status": "PENDING",
      "paymentMethod": "BANK_TRANSFER",
      "paymentStatus": "PAID",
      "items": [
        {
          "menuId": "MENU-002",
          "name": "Spicy Maguro Tuna Roll (8 pcs)",
          "quantity": 1,
          "unitPrice": 15.00,
          "totalPrice": 15.00
        },
        {
          "menuId": "MENU-003",
          "name": "Philadelphia Classic (8 pcs)",
          "quantity": 1,
          "unitPrice": 13.00,
          "totalPrice": 13.00
        }
      ],
      "subtotal": 28.00,
      "deliveryFee": 3.50,
      "discount": 0.00,
      "total": 31.50,
      "notes": "Call 5 mins before arrival to meet at lobby.",
      "estimatedDeliveryTime": "18:00",
      "folderId": "orders-today"
    },
    {
      "id": "ORD-2026-101",
      "orderNumber": "#101",
      "createdAt": "2026-08-15T12:15:00",
      "deliveredAt": "2026-08-15T13:02:00",
      "clientId": "CLI-002",
      "clientName": "Marcus Vance",
      "clientPhone": "+1 (555) 876-5432",
      "deliveryAddress": "1208 Pine Crest Blvd, Suite 200",
      "deliveryZone": "North Hills (Zone B)",
      "status": "DELIVERED",
      "paymentMethod": "CARD_ONLINE",
      "paymentStatus": "PAID",
      "items": [
        {
          "menuId": "MENU-001",
          "name": "Minato Signature Salmon Roll (8 pcs)",
          "quantity": 1,
          "unitPrice": 14.50,
          "totalPrice": 14.50
        },
        {
          "menuId": "MENU-005",
          "name": "Salmon Nigiri Trio (3 pcs)",
          "quantity": 2,
          "unitPrice": 8.50,
          "totalPrice": 17.00
        }
      ],
      "subtotal": 31.50,
      "deliveryFee": 4.00,
      "discount": 0.00,
      "total": 35.50,
      "notes": "NO WASABI! Delivered to reception.",
      "estimatedDeliveryTime": "13:00",
      "folderId": "orders-delivered"
    },
    {
      "id": "ORD-2026-098",
      "orderNumber": "#098",
      "createdAt": "2026-08-14T19:10:00",
      "deliveredAt": "2026-08-14T19:55:00",
      "clientId": "CLI-005",
      "clientName": "Amina & Tariq Al-Mansoor",
      "clientPhone": "+1 (555) 901-2345",
      "deliveryAddress": "55 Magnolia Avenue",
      "deliveryZone": "North Hills (Zone B)",
      "status": "DELIVERED",
      "paymentMethod": "CASH_ON_DELIVERY",
      "paymentStatus": "PAID",
      "items": [
        {
          "menuId": "MENU-006",
          "name": "Sashimi Deluxe Moriawase (12 pcs)",
          "quantity": 2,
          "unitPrice": 24.00,
          "totalPrice": 48.00
        },
        {
          "menuId": "MENU-008",
          "name": "Avocado Maki (6 pcs - Vegan)",
          "quantity": 2,
          "unitPrice": 6.50,
          "totalPrice": 13.00
        }
      ],
      "subtotal": 61.00,
      "deliveryFee": 4.00,
      "discount": 0.00,
      "total": 65.00,
      "notes": "No eel glaze. Delivered warm greetings.",
      "estimatedDeliveryTime": "19:50",
      "folderId": "orders-delivered"
    }
  ],
  finance: {
    transactions: [
      {
        "id": "TX-001",
        "date": "2026-08-15",
        "type": "INCOME",
        "category": "Sales & Deliveries",
        "amount": 239.00,
        "description": "Daily Sushi Sales (Orders #101, #104, #105, #106)",
        "paymentMethod": "Mixed (Card/Cash)",
        "referenceId": "DAY-2026-08-15"
      },
      {
        "id": "TX-002",
        "date": "2026-08-15",
        "type": "EXPENSE",
        "category": "Suppliers & Fish",
        "amount": 117.60,
        "description": "Nordic Seafood Express - 4.8kg Atlantic Salmon Restock",
        "supplier": "Nordic Seafood Express",
        "paymentMethod": "Card"
      },
      {
        "id": "TX-003",
        "date": "2026-08-14",
        "type": "INCOME",
        "category": "Sales & Deliveries",
        "amount": 340.50,
        "description": "Daily Sushi Sales (6 Completed Orders)",
        "paymentMethod": "Mixed (Card/Cash)",
        "referenceId": "DAY-2026-08-14"
      },
      {
        "id": "TX-004",
        "date": "2026-08-14",
        "type": "EXPENSE",
        "category": "Packaging",
        "amount": 65.00,
        "description": "EcoPack Supplies - 100x Large Boxes + 200 Chopsticks",
        "supplier": "EcoPack Supplies",
        "paymentMethod": "Bank Transfer"
      },
      {
        "id": "TX-005",
        "date": "2026-08-13",
        "type": "INCOME",
        "category": "Sales & Deliveries",
        "amount": 285.00,
        "description": "Daily Sushi Sales",
        "paymentMethod": "Card Online",
        "referenceId": "DAY-2026-08-13"
      },
      {
        "id": "TX-006",
        "date": "2026-08-12",
        "type": "EXPENSE",
        "category": "Delivery & Fuel",
        "amount": 42.00,
        "description": "Scooter Fuel & Delivery Bag Sanitizer",
        "supplier": "Shell Gas Station",
        "paymentMethod": "Card"
      },
      {
        "id": "TX-007",
        "date": "2026-08-11",
        "type": "EXPENSE",
        "category": "Utilities & Kitchen",
        "amount": 85.00,
        "description": "Monthly Commercial Rice Cooker Maintenance & Water Filter Cartridges",
        "supplier": "Kitchen Pro Tech",
        "paymentMethod": "Direct Debit"
      },
      {
        "id": "TX-008",
        "date": "2026-08-10",
        "type": "INCOME",
        "category": "Sales & Deliveries",
        "amount": 410.00,
        "description": "Weekend Catering Order (Party Platter Set)",
        "paymentMethod": "Bank Transfer",
        "referenceId": "CAT-2026-08-10"
      }
    ],
    budgetGoals: [
      {
        "id": "BG-001",
        "title": "August Monthly Revenue Target",
        "targetAmount": 7500.00,
        "currentAmount": 4850.00,
        "category": "Revenue",
        "period": "August 2026",
        "color": "salmon"
      },
      {
        "id": "BG-002",
        "title": "Raw Fish & Seafood Cost Cap (Max 32%)",
        "targetAmount": 2400.00,
        "currentAmount": 1390.00,
        "category": "Suppliers & Fish",
        "period": "August 2026",
        "color": "wasabi"
      },
      {
        "id": "BG-003",
        "title": "Packaging & Eco Supplies Budget",
        "targetAmount": 450.00,
        "currentAmount": 210.00,
        "category": "Packaging",
        "period": "August 2026",
        "color": "gold"
      },
      {
        "id": "BG-004",
        "title": "Delivery & Fuel Expense Cap",
        "targetAmount": 300.00,
        "currentAmount": 145.00,
        "category": "Delivery & Fuel",
        "period": "August 2026",
        "color": "blue"
      }
    ]
  },
  notes: [
    {
      "id": "NOTE-001",
      "title": "🥢 Perfect Sushi Rice Ratio (Summer)",
      "content": "For 1kg raw Koshihikari rice: wash 4 times until water is clear. Let soak 20 mins in summer. Cook with 1.1L purified water. Dressing: 160ml Sushizu vinegar folded gently with wooden hangiri while fanning until shiny.",
      "color": "yellow",
      "isPinned": true,
      "category": "Recipes & Prep",
      "updatedAt": "2026-08-15T10:00:00"
    },
    {
      "id": "NOTE-002",
      "title": "🐟 Fish Quality Check & Temperature",
      "content": "Always check core temperature on morning salmon arrival (must be <= 3°C). Filet immediately, remove pin bones with stainless tweezers, cure skin with sea salt for 12 mins before cold storing in vacuum drawer.",
      "color": "salmon",
      "isPinned": true,
      "category": "Quality & Hygiene",
      "updatedAt": "2026-08-14T08:30:00"
    },
    {
      "id": "NOTE-003",
      "title": "🛵 Weekend Delivery Route Optimization",
      "content": "Zone A (Downtown) orders can be batched together in 25-minute windows. For Zone C (East Suburbs), require minimum $40 order or add $5 zone surcharge.",
      "color": "blue",
      "isPinned": false,
      "category": "Logistics",
      "updatedAt": "2026-08-13T14:15:00"
    },
    {
      "id": "NOTE-004",
      "title": "📦 Supplier Contacts & Cut-off Times",
      "content": "Nordic Seafood: Call Ken before 21:00 for next morning 07:30 delivery (Tel: 555-0192). EcoPack Supplies: Orders take 48h to ship.",
      "color": "green",
      "isPinned": false,
      "category": "Suppliers",
      "updatedAt": "2026-08-12T16:40:00"
    }
  ],
  settings: {
    business: {
      name: "MINATO SUSHI",
      tagline: "Handcrafted Homemade Sushi & Express Delivery",
      owner: "Kenji Sato",
      phone: "+1 (555) 787-4460",
      address: "Kitchen Studio #14, 100 Artisan Way",
      currency: "$",
      currencyPosition: "before",
      taxRate: 0.0,
      defaultDeliveryFee: 3.50,
      freeDeliveryThreshold: 50.00
    },
    deliveryZones: [
      { id: "ZONE-A", name: "Downtown (Zone A)", fee: 3.50, estimatedMin: 25 },
      { id: "ZONE-B", name: "North Hills (Zone B)", fee: 4.00, estimatedMin: 35 },
      { id: "ZONE-C", name: "East Suburbs (Zone C)", fee: 5.00, estimatedMin: 45 },
      { id: "ZONE-D", name: "Pickup at Kitchen", fee: 0.00, estimatedMin: 15 }
    ],
    storage: {
      mode: "auto-file",
      folderConnected: false,
      lastSaved: "2026-08-15T17:15:00",
      autoBackupIntervalHours: 12,
      backupKeepCount: 10
    },
    appearance: {
      theme: "light",
      accentColor: "#FF6B6B",
      wasabiColor: "#2EC4B6",
      goldColor: "#F6AD55",
      compactSidebar: false,
      soundAlerts: true
    },
    customColumns: {
      stock: [
        { id: "location", label: "Storage Location", enabled: true, type: "text" },
        { id: "batch", label: "Batch Code", enabled: false, type: "text" }
      ],
      orders: [
        { id: "payment_ref", label: "Payment Ref", enabled: true, type: "text" },
        { id: "prep_priority", label: "Rush Priority", enabled: true, type: "badge" }
      ],
      clients: [
        { id: "allergies", label: "Allergy Alert", enabled: true, type: "text" }
      ]
    },
    categories: {
      stock: [
        "Fish & Seafood",
        "Rice & Dry Goods",
        "Vegetables & Fruits",
        "Sauces & Seasonings",
        "Dairy & Extras",
        "Packaging"
      ],
      menu: [
        "Signature Rolls",
        "Classic Rolls",
        "Specialty Rolls",
        "Nigiri & Sashimi",
        "Sushi Sets & Platters",
        "Sides & Starters",
        "Beverages"
      ],
      expenses: [
        "Suppliers & Fish",
        "Packaging",
        "Delivery & Fuel",
        "Utilities & Kitchen",
        "Marketing",
        "Equipment",
        "Other"
      ]
    }
  },
  dossiers: {
    root: {
      id: "root",
      name: "MINATO SUSHI",
      icon: "🍱",
      type: "cabinet",
      children: [
        {
          id: "dossier-stock",
          name: "STOCK",
          icon: "📦",
          type: "folder",
          moduleTarget: "stock",
          children: [
            {
              id: "stock-ingredients",
              name: "Ingredients",
              icon: "🥬",
              type: "folder",
              moduleTarget: "stock",
              filterCategory: "all",
              children: [
                { id: "stock-fish", name: "Fish & Seafood", icon: "🐟", type: "folder", moduleTarget: "stock", filterCategory: "Fish & Seafood" },
                { id: "stock-rice", name: "Rice & Dry Goods", icon: "🍚", type: "folder", moduleTarget: "stock", filterCategory: "Rice & Dry Goods" },
                { id: "stock-veg", name: "Vegetables & Fruits", icon: "🥑", type: "folder", moduleTarget: "stock", filterCategory: "Vegetables & Fruits" },
                { id: "stock-sauces", name: "Sauces & Seasonings", icon: "🥢", type: "folder", moduleTarget: "stock", filterCategory: "Sauces & Seasonings" },
                { id: "stock-packaging", name: "Packaging", icon: "📦", type: "folder", moduleTarget: "stock", filterCategory: "Packaging" }
              ]
            },
            { id: "stock-suppliers", name: "Suppliers", icon: "🏭", type: "folder", moduleTarget: "stock", viewMode: "suppliers" },
            { id: "stock-restocks", name: "Purchases & Restocks", icon: "🛒", type: "folder", moduleTarget: "stock", viewMode: "restocks" },
            { id: "stock-expiry", name: "Expiry & Waste", icon: "⚠️", type: "folder", moduleTarget: "stock", viewMode: "expiry" },
            { id: "stock-snapshots", name: "Inventory Snapshots", icon: "📋", type: "folder", moduleTarget: "stock", viewMode: "snapshots" }
          ]
        },
        {
          id: "dossier-orders",
          name: "ORDERS",
          icon: "📜",
          type: "folder",
          moduleTarget: "orders",
          children: [
            { id: "orders-today", name: "Today", icon: "⚡", type: "folder", moduleTarget: "orders", filterStatus: "TODAY" },
            { id: "orders-in-progress", name: "In Progress", icon: "⏳", type: "folder", moduleTarget: "orders", filterStatus: "IN_PROGRESS" },
            {
              id: "orders-delivered",
              name: "Delivered",
              icon: "✅",
              type: "folder",
              moduleTarget: "orders",
              filterStatus: "DELIVERED",
              children: [
                { id: "orders-archive-2026-08", name: "August 2026", icon: "📁", type: "folder", moduleTarget: "orders", filterMonth: "2026-08" },
                { id: "orders-archive-2026-07", name: "July 2026", icon: "📁", type: "folder", moduleTarget: "orders", filterMonth: "2026-07" }
              ]
            },
            { id: "orders-cancelled", name: "Cancelled & Refunds", icon: "❌", type: "folder", moduleTarget: "orders", filterStatus: "CANCELLED" },
            { id: "orders-slips", name: "Printable Slips", icon: "🖨️", type: "folder", moduleTarget: "orders", viewMode: "slips" }
          ]
        },
        {
          id: "dossier-clients",
          name: "CLIENTS",
          icon: "👥",
          type: "folder",
          moduleTarget: "clients",
          children: [
            { id: "clients-regulars", name: "Regulars", icon: "⭐", type: "folder", moduleTarget: "clients", filterTag: "Regular" },
            { id: "clients-new", name: "New Clients", icon: "🌱", type: "folder", moduleTarget: "clients", filterTag: "New" },
            { id: "clients-notes", name: "Client Notes & Prefs", icon: "📝", type: "folder", moduleTarget: "clients", viewMode: "notes" }
          ]
        },
        {
          id: "dossier-finance",
          name: "FINANCE",
          icon: "💰",
          type: "folder",
          moduleTarget: "finance",
          children: [
            { id: "finance-income", name: "Income", icon: "📈", type: "folder", moduleTarget: "finance", filterType: "INCOME" },
            { id: "finance-expenses", name: "Expenses", icon: "📉", type: "folder", moduleTarget: "finance", filterType: "EXPENSE" },
            { id: "finance-reports", name: "Monthly Reports", icon: "📊", type: "folder", moduleTarget: "reports" },
            { id: "finance-budget", name: "Budget Goals", icon: "🎯", type: "folder", moduleTarget: "finance", viewMode: "budget" }
          ]
        },
        {
          id: "dossier-menu",
          name: "MENU & RECIPES",
          icon: "🍱",
          type: "folder",
          moduleTarget: "menu",
          children: [
            { id: "menu-sushi-items", name: "Sushi Items", icon: "🍣", type: "folder", moduleTarget: "menu" },
            { id: "menu-recipes", name: "Recipes (BOM)", icon: "📖", type: "folder", moduleTarget: "recipes" }
          ]
        },
        {
          id: "dossier-notes",
          name: "NOTES & DOCS",
          icon: "📌",
          type: "folder",
          moduleTarget: "notes",
          children: [
            { id: "notes-recipes-prep", name: "Recipes & Prep Notes", icon: "🥢", type: "folder", moduleTarget: "notes", filterCategory: "Recipes & Prep" },
            { id: "notes-quality", name: "Quality & Hygiene", icon: "🧼", type: "folder", moduleTarget: "notes", filterCategory: "Quality & Hygiene" },
            { id: "notes-logistics", name: "Logistics & Delivery", icon: "🛵", type: "folder", moduleTarget: "notes", filterCategory: "Logistics" }
          ]
        }
      ]
    }
  }
};
