export const PRODUCTS = [
  {
    id: 1, name: "Laptop Pro i5 16GB", price: 59999, oldPrice: 89999, rating: 4.9, emoji: "💻", tag: "BEST DEAL", inStock: true, category: "Laptop",
    stores: [
      { name: "Croma - Ambala", distance: "1.2 km", stock: "In Stock", map: "https://www.google.com/maps/search/Croma+Ambala" },
      { name: "Reliance Digital - Chandigarh", distance: "42 km", stock: "In Stock", map: "https://www.google.com/maps/search/Reliance+Digital+Chandigarh" },
      { name: "Vijay Sales - Delhi", distance: "190 km", stock: "Only 2 left", map: "https://www.google.com/maps/search/Vijay+Sales+Delhi" },
    ],
    whyBest: ["16GB RAM vs Others 8GB", "512GB SSD - 2x Faster", "Extra 1 Year Warranty Free", "Best Battery - 10 Hours"],
    vsOthers: "Others give 8GB RAM at same price. Clara picked this because it gives double RAM + extra warranty.",
    compare: [
      { platform: "ShopGenie", price: 59999, delivery: "Free • 2 Days", link: "#", best: true },
      { platform: "Amazon", price: 62499, delivery: "₹120 • 3 Days", link: "https://www.amazon.in/s?k=Laptop+Pro+i5+16GB" },
      { platform: "Flipkart", price: 63999, delivery: "Free • 4 Days", link: "https://www.flipkart.com/search?q=Laptop+Pro+i5+16GB" },
      { platform: "Croma", price: 65999, delivery: "₹199 • 2 Days", link: "https://www.croma.com/search/?text=Laptop+Pro+i5+16GB" },
    ]
  },
  {
    id: 2, name: "Phone X 108MP 5G", price: 27999, oldPrice: 34999, rating: 4.8, emoji: "📱", tag: "HOT", inStock: true, category: "Phone",
    stores: [
      { name: "Samsung Store - Ambala", distance: "0.8 km", stock: "In Stock", map: "https://www.google.com/maps/search/Samsung+Store+Ambala" },
      { name: "Mi Home - Chandigarh", distance: "40 km", stock: "In Stock", map: "https://www.google.com/maps/search/Mi+Home+Chandigarh" },
    ],
    whyBest: ["108MP Camera vs 50MP", "120Hz AMOLED vs 60Hz LCD", "5000mAh Battery"],
    vsOthers: "Competitors give 50MP camera at this price. This gives 108MP + AMOLED, so it's clear winner.",
    compare: [
      { platform: "ShopGenie", price: 27999, delivery: "Free • 2 Days", link: "#", best: true },
      { platform: "Amazon", price: 28999, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=Phone+108MP+5G" },
      { platform: "Flipkart", price: 29499, delivery: "Free • 3 Days", link: "https://www.flipkart.com/search?q=Phone+108MP+5G" },
      { platform: "Croma", price: 30999, delivery: "₹99 • 2 Days", link: "https://www.croma.com/search/?text=Phone+108MP+5G" },
    ]
  },
  {
    id: 3, name: "Earbuds Pro ANC", price: 1799, oldPrice: 3999, rating: 4.7, emoji: "🎧", tag: "55% OFF", inStock: false, category: "Audio",
    stores: [
      { name: "boAt Store - Ambala", distance: "1.5 km", stock: "Out of Stock", map: "https://www.google.com/maps/search/boAt+Store+Ambala" },
      { name: "Croma - Chandigarh", distance: "41 km", stock: "Coming Soon", map: "https://www.google.com/maps/search/Croma+Chandigarh" },
    ],
    whyBest: ["Active Noise Cancellation", "32 Hours Battery", "IPX5 Water Resistant"],
    vsOthers: "Only one with ANC + 32H battery under 2000. Others have no ANC at this price.",
    compare: [
      { platform: "ShopGenie", price: 1799, delivery: "Free • 2 Days", link: "#", best: true },
      { platform: "Amazon", price: 1999, delivery: "₹40 • 3 Days", link: "https://www.amazon.in/s?k=Earbuds+Pro+ANC" },
      { platform: "Flipkart", price: 2099, delivery: "Free • 4 Days", link: "https://www.flipkart.com/search?q=Earbuds+Pro+ANC" },
      { platform: "Croma", price: 2299, delivery: "₹99 • 2 Days", link: "https://www.croma.com/search/?text=Earbuds+Pro+ANC" },
    ]
  },
  {
    id: 4, name: "Smart Watch Ultra", price: 3499, oldPrice: 6999, rating: 4.8, emoji: "⌚", tag: "NEW", inStock: true, category: "Watch",
    stores: [
      { name: "Apple Store - Chandigarh", distance: "41 km", stock: "In Stock", map: "https://www.google.com/maps/search/Apple+Store+Chandigarh" },
      { name: "Croma - Ambala", distance: "1.2 km", stock: "In Stock", map: "https://www.google.com/maps/search/Croma+Ambala" },
    ],
    whyBest: ["AMOLED Display", "Bluetooth Calling", "7 Days Battery"],
    vsOthers: "Best display in this price. Others give LCD, this gives AMOLED + Calling.",
    compare: [
      { platform: "ShopGenie", price: 3499, delivery: "Free • 2 Days", link: "#", best: true },
      { platform: "Amazon", price: 3799, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=Smart+Watch+Ultra+AMOLED" },
      { platform: "Flipkart", price: 3899, delivery: "Free • 3 Days", link: "https://www.flipkart.com/search?q=Smart+Watch+Ultra" },
      { platform: "Croma", price: 4199, delivery: "₹99 • 2 Days", link: "https://www.croma.com/search/?text=Smart+Watch+Ultra" },
    ]
  },
  {
    id: 5, name: "MacBook Air M2 8GB", price: 89999, oldPrice: 99900, rating: 4.9, emoji: "💻", tag: "PREMIUM", inStock: true, category: "Laptop",
    stores: [{ name: "Apple Store - Chandigarh", distance: "41 km", stock: "In Stock", map: "https://www.google.com/maps/search/Apple+Store+Chandigarh" }],
    whyBest: ["Apple M2 Chip - Super Fast", "18 Hours Battery", "Light Weight 1.24kg"],
    vsOthers: "M2 chip is 1.5x faster than M1 and Windows laptops at same price. Best for coding + editing.",
    compare: [
      { platform: "ShopGenie", price: 89999, delivery: "Free • 2 Days", link: "#", best: true },
      { platform: "Amazon", price: 92990, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=MacBook+Air+M2" },
      { platform: "Flipkart", price: 93990, delivery: "Free • 4 Days", link: "https://www.flipkart.com/search?q=MacBook+Air+M2" },
      { platform: "Croma", price: 94900, delivery: "₹199 • 2 Days", link: "https://www.croma.com/search/?text=MacBook+Air+M2" },
    ]
  },
  {
    id: 6, name: "iPhone 15 128GB", price: 69999, oldPrice: 79900, rating: 4.9, emoji: "📱", tag: "BEST SELLER", inStock: true, category: "Phone",
    stores: [{ name: "Apple Store - Chandigarh", distance: "41 km", stock: "In Stock", map: "https://www.google.com/maps/search/Apple+Store+Chandigarh" }],
    whyBest: ["48MP Camera", "Dynamic Island", "A16 Bionic Chip"],
    vsOthers: "Best camera + longest software support (5+ years). Android phones lose value faster.",
    compare: [
      { platform: "ShopGenie", price: 69999, delivery: "Free • 1 Day", link: "#", best: true },
      { platform: "Amazon", price: 71999, delivery: "Free • 2 Days", link: "https://www.amazon.in/s?k=iPhone+15+128GB" },
      { platform: "Flipkart", price: 72999, delivery: "Free • 2 Days", link: "https://www.flipkart.com/search?q=iPhone+15+128GB" },
      { platform: "Croma", price: 74999, delivery: "₹199 • 1 Day", link: "https://www.croma.com/search/?text=iPhone+15" },
    ]
  },
  {
    id: 7, name: "Sony Headphones WH-1000XM5", price: 24990, oldPrice: 34990, rating: 4.9, emoji: "🎧", tag: "PRO", inStock: true, category: "Audio",
    stores: [{ name: "Sony Center - Chandigarh", distance: "40 km", stock: "In Stock", map: "https://www.google.com/maps/search/Sony+Center+Chandigarh" }],
    whyBest: ["Best ANC in World", "30 Hours Battery", "Crystal Clear Calls"],
    vsOthers: "No other headphone beats Sony's noise cancellation. Best for work + travel.",
    compare: [
      { platform: "ShopGenie", price: 24990, delivery: "Free • 2 Days", link: "#", best: true },
      { platform: "Amazon", price: 26990, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=Sony+WH-1000XM5" },
      { platform: "Flipkart", price: 27490, delivery: "Free • 3 Days", link: "https://www.flipkart.com/search?q=Sony+WH-1000XM5" },
      { platform: "Croma", price: 28990, delivery: "₹199 • 2 Days", link: "https://www.croma.com/search/?text=Sony+WH-1000XM5" },
    ]
  },
  {
    id: 8, name: "Samsung 55 inch 4K Smart TV", price: 42999, oldPrice: 79999, rating: 4.7, emoji: "📺", tag: "BIG DEAL", inStock: true, category: "TV",
    stores: [{ name: "Samsung Store - Ambala", distance: "0.8 km", stock: "In Stock", map: "https://www.google.com/maps/search/Samsung+Store+Ambala" }],
    whyBest: ["4K Ultra HD", "Crystal Display", "Built-in OTT Apps"],
    vsOthers: "Same panel as premium models but 40% cheaper. Best value 55 inch TV.",
    compare: [
      { platform: "ShopGenie", price: 42999, delivery: "Free Installation", link: "#", best: true },
      { platform: "Amazon", price: 45999, delivery: "Free • 4 Days", link: "https://www.amazon.in/s?k=Samsung+55+inch+4K+TV" },
      { platform: "Flipkart", price: 46999, delivery: "Free • 4 Days", link: "https://www.flipkart.com/search?q=Samsung+55+inch+4K+TV" },
      { platform: "Croma", price: 48999, delivery: "Free Installation", link: "https://www.croma.com/search/?text=Samsung+55+4K+TV" },
    ]
  },
  {
    id: 9, name: "Nike Air Running Shoes", price: 2999, oldPrice: 5999, rating: 4.6, emoji: "👟", tag: "50% OFF", inStock: true, category: "Fashion",
    stores: [{ name: "Nike Store - Chandigarh", distance: "41 km", stock: "In Stock", map: "https://www.google.com/maps/search/Nike+Store+Chandigarh" }],
    whyBest: ["Air Cushion - Super Comfort", "Light Weight", "Original with Box"],
    vsOthers: "100% original with Nike warranty. Local market gives copy at same price.",
    compare: [
      { platform: "ShopGenie", price: 2999, delivery: "Free • 2 Days", link: "#", best: true },
      { platform: "Amazon", price: 3299, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=Nike+Air+Running+Shoes" },
      { platform: "Flipkart", price: 3399, delivery: "Free • 3 Days", link: "https://www.flipkart.com/search?q=Nike+Air+Running+Shoes" },
      { platform: "Myntra", price: 3599, delivery: "₹99 • 3 Days", link: "https://www.myntra.com/nike-running-shoes" },
    ]
  },
  {
    id: 10, name: "Canon DSLR 200D Camera", price: 45999, oldPrice: 58999, rating: 4.8, emoji: "📷", tag: "CREATOR PICK", inStock: true, category: "Camera",
    stores: [{ name: "Canon Store - Delhi", distance: "190 km", stock: "In Stock", map: "https://www.google.com/maps/search/Canon+Store+Delhi" }],
    whyBest: ["24.1MP Sensor", "4K Video", "Flip Screen for Vlogging"],
    vsOthers: "Best beginner DSLR. Flip screen makes it perfect for YouTube + Reels.",
    compare: [
      { platform: "ShopGenie", price: 45999, delivery: "Free • 3 Days", link: "#", best: true },
      { platform: "Amazon", price: 47999, delivery: "Free • 4 Days", link: "https://www.amazon.in/s?k=Canon+200D+DSLR" },
      { platform: "Flipkart", price: 48999, delivery: "Free • 4 Days", link: "https://www.flipkart.com/search?q=Canon+200D" },
      { platform: "Croma", price: 50999, delivery: "₹199 • 3 Days", link: "https://www.croma.com/search/?text=Canon+200D" },
    ]
  },
  {
    id: 11, name: "JBL Party Speaker 320W", price: 12999, oldPrice: 21999, rating: 4.7, emoji: "🔊", tag: "PARTY", inStock: false, category: "Audio",
    stores: [{ name: "JBL Store - Chandigarh", distance: "40 km", stock: "Out of Stock", map: "https://www.google.com/maps/search/JBL+Store+Chandigarh" }],
    whyBest: ["320W Loud Sound", "RGB Lights", "12 Hours Battery"],
    vsOthers: "Loudest speaker in this price. Others give 100W, this gives 320W.",
    compare: [
      { platform: "ShopGenie", price: 12999, delivery: "Free • 2 Days", link: "#", best: true },
      { platform: "Amazon", price: 13999, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=JBL+Party+Speaker+320W" },
      { platform: "Flipkart", price: 14499, delivery: "Free • 3 Days", link: "https://www.flipkart.com/search?q=JBL+Party+Speaker" },
      { platform: "Croma", price: 14999, delivery: "₹199 • 2 Days", link: "https://www.croma.com/search/?text=JBL+Party+Speaker" },
    ]
  },
  {
    id: 12, name: "HP Gaming Laptop RTX 3050", price: 74999, oldPrice: 99999, rating: 4.8, emoji: "🎮", tag: "GAMING", inStock: true, category: "Laptop",
    stores: [{ name: "HP World - Ambala", distance: "1.4 km", stock: "In Stock", map: "https://www.google.com/maps/search/HP+World+Ambala" }],
    whyBest: ["RTX 3050 Graphics", "144Hz Display", "16GB RAM + 512GB SSD"],
    vsOthers: "RTX graphics at this price is rare. Best for Gaming + Video Editing both.",
    compare: [
      { platform: "ShopGenie", price: 74999, delivery: "Free • 2 Days", link: "#", best: true },
      { platform: "Amazon", price: 77999, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=HP+Gaming+Laptop+RTX+3050" },
      { platform: "Flipkart", price: 78999, delivery: "Free • 3 Days", link: "https://www.flipkart.com/search?q=HP+Gaming+Laptop+RTX+3050" },
      { platform: "Croma", price: 80999, delivery: "₹199 • 2 Days", link: "https://www.croma.com/search/?text=HP+Gaming+RTX+3050" },
    ]
  },
];