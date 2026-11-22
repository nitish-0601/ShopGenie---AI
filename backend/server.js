// server.js - ShopGenie Backend - FULL CODE + RAZORPAY INTEGRATED
// Chalane ke liye: cd backend -> npm install express cors razorpay dotenv -> node server.js
import express from "express";
import cors from "cors";
import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// ===== RAZORPAY SETUP - .env se Key lega =====
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});
console.log("🔑 Razorpay Key Loaded:", process.env.RAZORPAY_KEY_ID ? process.env.RAZORPAY_KEY_ID.slice(0, 12) + "****" : "❌ NOT FOUND - .env check karo");

// ===== MEMORY DATABASE =====
let CACHE = { products: [], lastUpdate: null };
let USERS = [];
let ORDERS = [];

// ===== 1. REAL PRODUCTS - DummyJSON + FakeStore =====
async function fetchAllProducts() {
  try {
    console.log("🔄 Fetching real products from API...");
    const [r1, r2] = await Promise.all([
      fetch("https://dummyjson.com/products?limit=100").then(r => r.json()),
      fetch("https://fakestoreapi.com/products").then(r => r.json())
    ]);

    const p1 = r1.products.map(p => ({
      id: p.id,
      name: p.title,
      price: Math.round(p.price * 83),
      oldPrice: Math.round(p.price * 83 * 1.4),
      rating: p.rating,
      emoji: p.category.includes("laptop") ? "💻" : p.category.includes("smartphones") ? "📱" : p.category.includes("audio") ? "🎧" : p.category.includes("fragrances") ? "🌸" : p.category.includes("beauty") ? "💄" : p.category.includes("skin") ? "🧴" : "🛒",
      tag: p.discountPercentage > 15 ? "BEST DEAL" : "HOT",
      inStock: p.stock > 0,
      category: p.category,
      image: p.thumbnail,
      description: p.description,
      brand: p.brand || "ShopGenie",
      compare: [
        { platform: "ShopGenie", price: Math.round(p.price * 83), delivery: "Free • 2 Days", link: "#", best: true },
        { platform: "Amazon", price: Math.round(p.price * 83 * 1.08), delivery: "₹120 • 3 Days", link: `https://www.amazon.in/s?k=${encodeURIComponent(p.title)}` },
        { platform: "Flipkart", price: Math.round(p.price * 83 * 1.12), delivery: "Free • 4 Days", link: `https://www.flipkart.com/search?q=${encodeURIComponent(p.title)}` },
        { platform: "Croma", price: Math.round(p.price * 83 * 1.15), delivery: "₹199 • 2 Days", link: `https://www.croma.com/search/?text=${encodeURIComponent(p.title)}` },
      ],
      whyBest: [`${p.brand || "Top Brand"} - Trusted Brand`, `Rating ${p.rating} - Top Rated`, `Free Delivery + Extra Warranty`],
      vsOthers: `${p.brand || "Is"} ka ye product ${p.category} me best hai kyuki iski rating ${p.rating} hai aur price sabse kam hai.`,
      stores: [
        { name: "Croma - Ambala", distance: "1.2 km", stock: "In Stock", map: "https://www.google.com/maps/search/Croma+Ambala" },
        { name: "Reliance Digital - Chandigarh", distance: "42 km", stock: "In Stock", map: "https://www.google.com/maps/search/Reliance+Digital+Chandigarh" },
      ]
    }));

    const p2 = r2.map((p, i) => ({
      id: 1000 + p.id,
      name: p.title,
      price: Math.round(p.price * 83),
      oldPrice: Math.round(p.price * 83 * 1.35),
      rating: p.rating.rate,
      emoji: p.category.includes("jewelery") ? "💍" : p.category.includes("electronics") ? "💻" : p.category.includes("clothing") ? "👕" : "🛍️",
      tag: "TRENDING",
      inStock: true,
      category: p.category,
      image: p.image,
      description: p.description,
      brand: "Generic",
      compare: [
        { platform: "ShopGenie", price: Math.round(p.price * 83), delivery: "Free • 2 Days", link: "#", best: true },
        { platform: "Amazon", price: Math.round(p.price * 83 * 1.09), delivery: "Free • 3 Days", link: `https://www.amazon.in/s?k=${encodeURIComponent(p.title)}` },
        { platform: "Flipkart", price: Math.round(p.price * 83 * 1.11), delivery: "Free • 3 Days", link: `https://www.flipkart.com/search?q=${encodeURIComponent(p.title)}` },
        { platform: "Croma", price: Math.round(p.price * 83 * 1.14), delivery: "₹99 • 2 Days", link: `https://www.croma.com/search/?text=${encodeURIComponent(p.title)}` },
      ],
      whyBest: ["Best Price in Category", "Top Rated by Users", "Free Delivery"],
      vsOthers: "Best deal in this category - Price + Rating dono me No. 1",
      stores: [
        { name: "Croma - Ambala", distance: "1.2 km", stock: "In Stock", map: "https://www.google.com/maps/search/Croma+Ambala" },
        { name: "Vijay Sales - Delhi", distance: "180 km", stock: "In Stock", map: "https://www.google.com/maps/search/Vijay+Sales+Delhi" },
      ]
    }));

    CACHE.products = [...p1, ...p2];
    CACHE.lastUpdate = new Date().toISOString();
    console.log(`✅ ${CACHE.products.length} products loaded!`);
  } catch (e) {
    console.log("❌ Fetch error:", e.message);
    if (CACHE.products.length === 0) {
      CACHE.products = [
        { id: 1, name: "Essence Mascara Lash Princess", price: 799, oldPrice: 1299, rating: 4.8, emoji: "💄", tag: "BEST DEAL", inStock: true, category: "beauty", image: "https://cdn.dummyjson.com/product-images/1/thumbnail.jpg", description: "Best mascara for long lashes.", brand: "Essence", compare: [{ platform: "ShopGenie", price: 799, delivery: "Free • 2 Days", link: "#", best: true }, { platform: "Amazon", price: 899, delivery: "₹120 • 3 Days", link: "https://www.amazon.in/s?k=mascara" }, { platform: "Flipkart", price: 949, delivery: "Free • 4 Days", link: "https://www.flipkart.com/search?q=mascara" }], whyBest: ["Long Lash Effect", "Waterproof", "Best for Behan Gift"], vsOthers: "Behan ke liye best gift - Sabse zyada pasand kiya jata hai.", stores: [{ name: "Croma - Ambala", distance: "1.2 km", stock: "In Stock", map: "https://www.google.com/maps/search/Croma+Ambala" }] },
        { id: 2, name: "Red Lipstick - Matte Finish", price: 499, oldPrice: 899, rating: 4.7, emoji: "💋", tag: "HOT", inStock: true, category: "beauty", image: "https://cdn.dummyjson.com/product-images/2/thumbnail.jpg", description: "Long lasting matte lipstick.", brand: "Maybelline", compare: [{ platform: "ShopGenie", price: 499, delivery: "Free • 2 Days", link: "#", best: true }, { platform: "Amazon", price: 599, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=lipstick" }, { platform: "Flipkart", price: 649, delivery: "Free • 3 Days", link: "https://www.flipkart.com/search?q=lipstick" }], whyBest: ["Long Lasting 12 Hours", "Matte Finish", "Best Gift"], vsOthers: "Best lipstick under 500.", stores: [{ name: "Croma - Ambala", distance: "1.2 km", stock: "In Stock", map: "https://www.google.com/maps/search/Croma+Ambala" }] },
        { id: 3, name: "Laptop Pro 14 - 16GB RAM", price: 54990, oldPrice: 79990, rating: 4.9, emoji: "💻", tag: "BEST DEAL", inStock: true, category: "laptops", image: "", description: "Fast laptop for work + study.", brand: "HP", compare: [{ platform: "ShopGenie", price: 54990, delivery: "Free • 2 Days", link: "#", best: true }, { platform: "Amazon", price: 59990, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=laptop" }, { platform: "Flipkart", price: 61990, delivery: "Free • 4 Days", link: "https://www.flipkart.com/search?q=laptop" }], whyBest: ["16GB RAM", "512GB SSD", "1 Year Warranty"], vsOthers: "Best laptop under 60000.", stores: [{ name: "Croma - Ambala", distance: "1.2 km", stock: "In Stock", map: "https://www.google.com/maps/search/Croma+Ambala" }] },
        { id: 4, name: "Wireless Earbuds Pro", price: 1799, oldPrice: 3999, rating: 4.6, emoji: "🎧", tag: "TRENDING", inStock: true, category: "audio", image: "", description: "Noise cancelling earbuds.", brand: "boAt", compare: [{ platform: "ShopGenie", price: 1799, delivery: "Free • 2 Days", link: "#", best: true }, { platform: "Amazon", price: 1999, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=earbuds" }, { platform: "Flipkart", price: 2099, delivery: "Free • 3 Days", link: "https://www.flipkart.com/search?q=earbuds" }], whyBest: ["30H Battery", "Noise Cancelling", "IPX5"], vsOthers: "Best earbuds under 2000.", stores: [{ name: "Croma - Ambala", distance: "1.2 km", stock: "In Stock", map: "https://www.google.com/maps/search/Croma+Ambala" }] },
        { id: 5, name: "Smart Watch - AMOLED", price: 2499, oldPrice: 5999, rating: 4.5, emoji: "⌚", tag: "HOT", inStock: true, category: "watches", image: "", description: "AMOLED display smartwatch.", brand: "Noise", compare: [{ platform: "ShopGenie", price: 2499, delivery: "Free • 2 Days", link: "#", best: true }, { platform: "Amazon", price: 2999, delivery: "Free • 3 Days", link: "https://www.amazon.in/s?k=smartwatch" }, { platform: "Flipkart", price: 3199, delivery: "Free • 3 Days", link: "https://www.flipkart.com/search?q=smartwatch" }], whyBest: ["AMOLED Display", "7 Days Battery", "Bluetooth Calling"], vsOthers: "Best watch under 3000.", stores: [{ name: "Croma - Ambala", distance: "1.2 km", stock: "In Stock", map: "https://www.google.com/maps/search/Croma+Ambala" }] },
      ];
      CACHE.lastUpdate = new Date().toISOString();
    }
  }
}

fetchAllProducts();
setInterval(fetchAllProducts, 60 * 60 * 1000);

// ===== PRICE FILTER HELPER =====
function parsePriceFilter(raw) {
  if (!raw) return null;
  const q = raw.toLowerCase().replace(/,/g, "").replace(/₹/g, "").replace(/rs\.?/g, "").replace(/rupees/g, "");
  let m = q.match(/(\d+)\s*(?:-|to|se|–)\s*(\d+)/);
  if (m) return { min: parseInt(m[1]), max: parseInt(m[2]), label: `₹${m[1]} - ₹${m[2]}` };
  m = q.match(/(?:under|below|less than|kam|andar|tak|se kam)\s*(\d+)/) || q.match(/(\d+)\s*(?:se kam|ke andar|tak|below|under)/);
  if (m) return { min: 0, max: parseInt(m[1]), label: `Under ₹${m[1]}` };
  m = q.match(/(?:above|over|more than|se upar|se zyada)\s*(\d+)/) || q.match(/(\d+)\s*(?:se upar|se zyada|\+|plus)/);
  if (m) return { min: parseInt(m[1]), max: 999999, label: `Above ₹${m[1]}` };
  return null;
}

// ===== FIXED SMART SEARCH - Product pehle, Gift baad me =====
function smartSearchWord(raw) {
  const q = raw.toLowerCase();
  // Pehle PRODUCT
  if (q.includes("mascara") || q.includes("kajal") || q.includes("lash")) return "mascara";
  if (q.includes("lipstick") || q.includes("lip ")) return "lipstick";
  if (q.includes("laptop") || q.includes("computer") || q.includes("macbook") || q.includes("notebook")) return "laptop";
  if (q.includes("phone") || q.includes("mobile") || q.includes("iphone")) return "phone";
  if (q.includes("earbud") || q.includes("headphone") || q.includes("earphone")) return "earbud";
  if (q.includes("watch") || q.includes("ghadi") || q.includes("smartwatch")) return "watch";
  if (q.includes("perfume") || q.includes("attar") || q.includes("fragrance")) return "fragrance";
  if (q.includes("cream") || q.includes("powder") || q.includes("makeup") || q.includes("beauty")) return "beauty";
  if (q.includes("camera")) return "camera";
  if (q.includes("tablet") || q.includes("ipad")) return "tablet";
  if (q.includes("tv") || q.includes("television")) return "tv";
  // Agar product nahi likha, TABHI gift se default lagao
  if (q.includes("behan") || q.includes("sister") || q.includes("didi")) return "mascara";
  if (q.includes("bhai") || q.includes("brother")) return "watch";
  if (q.includes("mummy") || q.includes("mother") || q.includes("mom")) return "cream";
  return raw;
}

// ============================================================
// ===== API ROUTES =====
// ============================================================

app.get("/", (req, res) => {
  res.json({ message: "🚀 ShopGenie Backend Running!", products: CACHE.products.length, lastUpdate: CACHE.lastUpdate, razorpay: process.env.RAZORPAY_KEY_ID ? "Connected" : "Key Missing - .env check karo", endpoints: ["/api/products", "/api/search?q=mascara", "/api/product/:id", "/api/payment/create-order", "/api/payment/verify", "/api/payment/confirm-order"] });
});

app.get("/api/products", (req, res) => {
  let list = [...CACHE.products];
  const min = req.query.min ? parseInt(req.query.min) : null;
  const max = req.query.max ? parseInt(req.query.max) : null;
  const sort = req.query.sort;
  if (min !== null) list = list.filter(p => p.price >= min);
  if (max !== null) list = list.filter(p => p.price <= max);
  if (req.query.category) list = list.filter(p => p.category.toLowerCase().includes(req.query.category.toLowerCase()));
  if (sort === "price_low") list.sort((a, b) => a.price - b.price);
  else if (sort === "price_high") list.sort((a, b) => b.price - a.price);
  else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  res.json({ total: list.length, lastUpdate: CACHE.lastUpdate, products: list });
});

app.get("/api/search", (req, res) => {
  const raw = req.query.q || "";
  const q = raw.toLowerCase();
  const priceFilter = parsePriceFilter(raw);
  const searchWord = smartSearchWord(raw);
  let filtered = [...CACHE.products];
  const hasProductWord = searchWord && searchWord !== raw && !["mascara","watch","cream"].includes(searchWord) || ["laptop","phone","mascara","lipstick","watch","earbud","fragrance","beauty","camera","tablet","tv"].some(w => q.includes(w));
  if (hasProductWord && searchWord) {
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(searchWord.toLowerCase()) ||
      p.category.toLowerCase().includes(searchWord.toLowerCase()) ||
      (p.brand && p.brand.toLowerCase().includes(searchWord.toLowerCase()))
    );
    if (filtered.length === 0) {
      filtered = CACHE.products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
  } else if (searchWord && searchWord !== raw) {
    filtered = filtered.filter(p => p.name.toLowerCase().includes(searchWord.toLowerCase()) || p.category.toLowerCase().includes(searchWord.toLowerCase()));
  }
  if (priceFilter) {
    filtered = filtered.filter(p => p.price >= priceFilter.min && p.price <= priceFilter.max);
  }
  filtered.sort((a, b) => a.price - b.price);
  res.json({ query: raw, searchWord, priceFilter, total: filtered.length, products: filtered });
});

app.get("/api/product/:id", (req, res) => {
  const p = CACHE.products.find(x => x.id == req.params.id);
  if (!p) return res.status(404).json({ error: "Product not found" });
  res.json(p);
});

app.get("/api/category/:cat", (req, res) => {
  const filtered = CACHE.products.filter(p => p.category.toLowerCase().includes(req.params.cat.toLowerCase()));
  res.json({ category: req.params.cat, total: filtered.length, products: filtered });
});

app.get("/api/compare/:id", (req, res) => {
  const p = CACHE.products.find(x => x.id == req.params.id);
  if (!p) return res.status(404).json({ error: "Product not found" });
  res.json({ product: p.name, price: p.price, compare: p.compare, cheapest: "ShopGenie", saving: p.compare[1] ? p.compare[1].price - p.price : 0 });
});

app.get("/api/deals", (req, res) => {
  const deals = CACHE.products.filter(p => p.oldPrice && ((1 - p.price / p.oldPrice) * 100) > 20).sort((a, b) => ((1 - b.price / b.oldPrice)) - ((1 - a.price / a.oldPrice)));
  res.json({ total: deals.length, products: deals });
});

app.get("/api/budget", (req, res) => {
  const min = req.query.min ? parseInt(req.query.min) : 0;
  const max = req.query.max ? parseInt(req.query.max) : 999999;
  let list = CACHE.products.filter(p => p.price >= min && p.price <= max);
  if (req.query.category) list = list.filter(p => p.category.toLowerCase().includes(req.query.category.toLowerCase()));
  list.sort((a, b) => a.price - b.price);
  res.json({ min, max, total: list.length, label: `₹${min} - ₹${max}`, products: list });
});

// ===== AUTH =====
app.post("/api/auth", (req, res) => {
  const { name, email, password, phone, mode } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, message: "Email + Password chahiye" });
  if (mode === "signup") {
    if (USERS.find(u => u.email === email)) return res.json({ success: false, message: "Ye email pehle se registered hai, Login karo" });
    const u = { id: Date.now(), name: name || email.split("@")[0], email, phone: phone || "", joined: new Date().toISOString() };
    USERS.push(u);
    console.log("✅ New User Signup:", email);
    return res.json({ success: true, message: "Account ban gaya!", user: u });
  } else {
    let u = USERS.find(x => x.email === email);
    if (!u) {
      u = { id: Date.now(), name: email.split("@")[0], email, phone: phone || "9876543210", joined: new Date().toISOString() };
      USERS.push(u);
      console.log("✅ Auto-created user on login:", email);
    }
    return res.json({ success: true, message: `Welcome back ${u.name}!`, user: u });
  }
});

app.get("/api/users", (req, res) => {
  res.json({ total: USERS.length, users: USERS });
});

// ===== ORDERS =====
app.post("/api/order", (req, res) => {
  const { items, total, method, paymentId, user } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ success: false, message: "Cart khali hai" });
  const order = { id: "SG" + Date.now().toString().slice(-6), paymentId: paymentId || "DEMO-" + Date.now(), items, total, method: method || "upi", user: user || { name: "Guest" }, status: "Confirmed", date: new Date().toISOString(), deliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN") };
  ORDERS.push(order);
  console.log(`🛒 New Order: ${order.id} | ₹${total} | ${method} | ${order.user.name || "Guest"}`);
  res.json({ success: true, message: "Order confirm!", order });
});

app.get("/api/orders", (req, res) => {
  res.json({ total: ORDERS.length, orders: ORDERS });
});

app.get("/api/orders/:email", (req, res) => {
  const list = ORDERS.filter(o => o.user && o.user.email === req.params.email);
  res.json({ email: req.params.email, total: list.length, orders: list });
});

// ============================================================
// ===== RAZORPAY - REAL PAYMENT =====
// ============================================================

// 1. Order banao - Frontend se pehle ye call hoga
app.post("/api/payment/create-order", async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount < 1) return res.status(400).json({ success: false, message: "Valid amount chahiye" });

    const options = {
      amount: Math.round(amount * 100), // Razorpay ko paise me chahiye: ₹2499 = 249900 paise
      currency: "INR",
      receipt: "SG_" + Date.now(),
      payment_capture: 1,
    };

    const order = await razorpay.orders.create(options);
    console.log(`💳 Razorpay Order Created: ${order.id} | ₹${amount}`);
    res.json({ success: true, orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (e) {
    console.log("❌ Razorpay Order Error:", e.message);
    res.status(500).json({ success: false, message: "Razorpay order nahi bana. Key sahi hai na? .env check karo.", error: e.message });
  }
});

// 2. Payment verify karo - Fraud rokne ke liye
app.post("/api/payment/verify", (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(body.toString()).digest("hex");

    if (expected === razorpay_signature) {
      console.log(`✅ Payment Verified: ${razorpay_payment_id} | Order: ${razorpay_order_id}`);
      return res.json({ success: true, message: "Payment verified!" });
    } else {
      console.log(`❌ Payment Verify FAIL: ${razorpay_payment_id}`);
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// 3. Payment ke baad Order save karo + Verify ek saath
app.post("/api/payment/confirm-order", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, items, total, method, user } = req.body;
    // Pehle verify karo
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(body.toString()).digest("hex");
    if (expected !== razorpay_signature) return res.status(400).json({ success: false, message: "Payment verification failed" });

    // Verify ho gaya to Order save karo
    const order = {
      id: "SG" + Date.now().toString().slice(-6),
      razorpayOrderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      items, total, method: method || "upi",
      user: user || { name: "Guest" },
      status: "Confirmed - Paid",
      date: new Date().toISOString(),
      deliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN")
    };
    ORDERS.push(order);
    console.log(`🛒 PAID Order: ${order.id} | ₹${total} | ${razorpay_payment_id}`);
    res.json({ success: true, message: "Order confirm!", order });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found", try: ["/api/products", "/api/search?q=mascara", "/api/auth", "/api/order", "/api/payment/create-order"] });
});

app.listen(PORT, () => {
  console.log(`🚀 ShopGenie Backend running on http://localhost:${PORT}`);
  console.log(`📦 Products: /api/products`);
  console.log(`🔍 Search: /api/search?q=mascara`);
  console.log(`💰 Budget: /api/budget?max=3000`);
  console.log(`💳 Razorpay: /api/payment/create-order`);
  console.log(`🔐 Auth: POST /api/auth`);
  console.log(`🛒 Orders: POST /api/order`);
});