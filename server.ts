import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

type UserRole = 'buyer' | 'seller';
type CraftCategory = 'Ceramics' | 'Textiles' | 'Woodwork' | 'Brass & Metal' | 'Basketry';
type ArtworkId =
  | 'stoneware-pitcher'
  | 'indigo-throw'
  | 'teak-platter'
  | 'brass-lamp'
  | 'cane-basket'
  | 'terracotta-planters';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  studioName?: string;
  city?: string;
  artisanId?: string;
  passwordHash: string;
  createdAt: string;
}

interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  studioName?: string;
  city?: string;
  artisanId?: string;
}

interface ProductVariant {
  id: string;
  label: string;
  swatchHex: string;
  priceDelta: number;
}

interface ProductRecord {
  id: string;
  sku: string;
  name: string;
  category: CraftCategory;
  artisanId: string;
  artisanName: string;
  studioCity: string;
  ownerUserId?: string;
  price: number;
  availability: 'Ready to Ship' | 'Made to Order';
  stock: number;
  leadTime: string;
  dimensions: string;
  materials: string;
  careNote: string;
  description: string;
  artworkId: ArtworkId;
  variants: ProductVariant[];
}

interface ArtisanRecord {
  id: string;
  name: string;
  studioName: string;
  city: string;
  craftFocus: CraftCategory;
  yearsActive: number;
  responseTime: string;
  isOnline: boolean;
  verified: boolean;
  bio: string;
  initials: string;
  accentBg: string;
  ownerUserId?: string;
}

interface QuoteAttachment {
  quoteId: string;
  itemTitle: string;
  dimensions: string;
  finish: string;
  budgetInr: number;
  quotedPriceInr?: number;
  status: 'Pending Quote' | 'Quote Sent' | 'Confirmed';
  notes: string;
}

interface ChatMessageRecord {
  id: string;
  artisanId: string;
  sender: 'buyer' | 'artisan';
  senderName?: string;
  text: string;
  timestamp: string;
  quote?: QuoteAttachment;
}

interface OrderRecord {
  orderId: string;
  userId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  pinCode: string;
  paymentMethod: 'UPI / Card' | 'Cash on Delivery';
  items: Array<{
    productId: string;
    variantId: string;
    variantLabel: string;
    name: string;
    artisanName: string;
    price: number;
    quantity: number;
    artworkId: ArtworkId;
  }>;
  subtotal: number;
  shippingFee: number;
  total: number;
}

// --- In-memory stores ---
const users: UserRecord[] = [];
const orders: OrderRecord[] = [];

const artisans: ArtisanRecord[] = [
  {
    id: 'art-meera',
    name: 'Meera Kumari',
    studioName: 'Kiln & Ochre Studio',
    city: 'Jaipur',
    craftFocus: 'Ceramics',
    yearsActive: 12,
    responseTime: '~5 min',
    isOnline: true,
    verified: true,
    bio: 'Wheel-thrown stoneware and raw terracotta tableware fired in small wood-ash batches.',
    initials: 'MK',
    accentBg: '#893315',
  },
  {
    id: 'art-raghav',
    name: 'Raghav Nair',
    studioName: 'Kutch Loom Collective',
    city: 'Bhuj',
    craftFocus: 'Textiles',
    yearsActive: 16,
    responseTime: '~8 min',
    isOnline: true,
    verified: true,
    bio: 'Pit-loom organic Kala cotton throws dyed with natural indigo vat and carved teak blocks.',
    initials: 'RN',
    accentBg: '#005764',
  },
  {
    id: 'art-ananya',
    name: 'Ananya Deshmukh',
    studioName: 'Narmada Grain & Brass',
    city: 'Saharanpur',
    craftFocus: 'Woodwork',
    yearsActive: 9,
    responseTime: '~12 min',
    isOnline: false,
    verified: true,
    bio: 'Reclaimed Burma teak serving ware and hand-hammered bell-metal oil lamps.',
    initials: 'AD',
    accentBg: '#835242',
  },
  {
    id: 'art-kabir',
    name: 'Kabir Das',
    studioName: 'Brahmaputra Cane Works',
    city: 'Guwahati',
    craftFocus: 'Basketry',
    yearsActive: 14,
    responseTime: '~6 min',
    isOnline: true,
    verified: true,
    bio: 'Tightly plaited smoked cane baskets and split-bamboo storage vessels.',
    initials: 'KD',
    accentBg: '#2E6B47',
  },
];

const products: ProductRecord[] = [
  {
    id: 'prod-pitcher',
    sku: 'CL-CER-104',
    name: 'Ash-Glazed Stoneware Pitcher',
    category: 'Ceramics',
    artisanId: 'art-meera',
    artisanName: 'Meera Kumari',
    studioCity: 'Jaipur',
    price: 2450,
    availability: 'Ready to Ship',
    stock: 7,
    leadTime: 'Dispatches in 2 days',
    dimensions: '22 cm H × 13 cm W · 1.2 L capacity',
    materials: 'High-fired speckled stoneware clay, wood-ash glaze',
    careNote: 'Hand wash with mild soap; food and microwave safe.',
    description:
      'Thrown on a kick wheel and dipped in a mineral wood-ash glaze that pools warm amber along the throwing ribs. Ideal for water, buttermilk, or wildflower stems.',
    artworkId: 'stoneware-pitcher',
    variants: [
      { id: 'v-ochre', label: 'Warm Ochre Glaze', swatchHex: '#A84A2A', priceDelta: 0 },
      { id: 'v-celadon', label: 'Peacock Ash Glaze', swatchHex: '#005764', priceDelta: 150 },
      { id: 'v-raw', label: 'Raw Matte Linen', swatchHex: '#DCC1B8', priceDelta: 0 },
    ],
  },
  {
    id: 'prod-throw',
    sku: 'CL-TEX-209',
    name: 'Indigo Block-Printed Kala Cotton Throw',
    category: 'Textiles',
    artisanId: 'art-raghav',
    artisanName: 'Raghav Nair',
    studioCity: 'Bhuj',
    price: 3600,
    availability: 'Ready to Ship',
    stock: 5,
    leadTime: 'Dispatches in 2 days',
    dimensions: '210 cm × 140 cm with hand-knotted tassels',
    materials: '100% rain-fed Kala cotton, fermented natural indigo dye',
    careNote: 'Cold gentle wash separately; line dry in shade.',
    description:
      'Spun and woven on a traditional pit loom, then hand-stamped with carved rosewood blocks using fermented natural indigo.',
    artworkId: 'indigo-throw',
    variants: [
      { id: 'v-deep-indigo', label: 'Deep Vat Indigo', swatchHex: '#005764', priceDelta: 0 },
      { id: 'v-madder', label: 'Madder Terracotta', swatchHex: '#893315', priceDelta: 200 },
    ],
  },
  {
    id: 'prod-platter',
    sku: 'CL-WOD-312',
    name: 'Turned Reclaimed Teak Serving Platter',
    category: 'Woodwork',
    artisanId: 'art-ananya',
    artisanName: 'Ananya Deshmukh',
    studioCity: 'Saharanpur',
    price: 2890,
    availability: 'Ready to Ship',
    stock: 4,
    leadTime: 'Dispatches in 3 days',
    dimensions: '36 cm diameter × 3.5 cm rim height',
    materials: 'Seasoned reclaimed teakwood, cold-pressed beeswax finish',
    careNote: 'Wipe with damp cloth; nourish monthly with food-grade oil.',
    description:
      'Lathe-turned from salvaged architectural teak beams, finished by hand with raw beeswax to reveal tight golden grain.',
    artworkId: 'teak-platter',
    variants: [
      { id: 'v-honey', label: 'Beeswax Natural', swatchHex: '#9A5B00', priceDelta: 0 },
      { id: 'v-smoked', label: 'Smoked Walnut Stain', swatchHex: '#56423C', priceDelta: 150 },
    ],
  },
  {
    id: 'prod-lamp',
    sku: 'CL-BRS-418',
    name: 'Hammered Brass & Clay Table Diya Lamp',
    category: 'Brass & Metal',
    artisanId: 'art-ananya',
    artisanName: 'Ananya Deshmukh',
    studioCity: 'Saharanpur',
    price: 4200,
    availability: 'Made to Order',
    stock: 3,
    leadTime: 'Crafted in 6–8 days',
    dimensions: '26 cm H × 16 cm shade diameter',
    materials: 'Hand-raised solid brass sheet, unglazed terracotta collar',
    careNote: 'Dust softly; allow natural patina or polish with tamarind.',
    description:
      'Hundreds of fine planishing hammer marks diffuse warm amber light across dining tables and reading corners.',
    artworkId: 'brass-lamp',
    variants: [
      { id: 'v-antique', label: 'Brushed Antique Brass', swatchHex: '#9A5B00', priceDelta: 0 },
      { id: 'v-matte', label: 'Oxide Terracotta Collar', swatchHex: '#893315', priceDelta: 250 },
    ],
  },
  {
    id: 'prod-basket',
    sku: 'CL-BSK-507',
    name: 'Smoked Cane Double-Weave Market Basket',
    category: 'Basketry',
    artisanId: 'art-kabir',
    artisanName: 'Kabir Das',
    studioCity: 'Guwahati',
    price: 1750,
    availability: 'Ready to Ship',
    stock: 9,
    leadTime: 'Dispatches in 1–2 days',
    dimensions: '38 cm L × 28 cm W × 24 cm H',
    materials: 'Wild-harvested Assam cane, heat-cured over hearth smoke',
    careNote: 'Keep in dry space; brush gently with dry soft bristles.',
    description:
      'Double-walled hexagonal weave reinforced with braided rim bindings for carrying fresh produce or storing linens.',
    artworkId: 'cane-basket',
    variants: [
      { id: 'v-smoked-cane', label: 'Hearth-Smoked Amber', swatchHex: '#835242', priceDelta: 0 },
      { id: 'v-natural-cane', label: 'Sun-Dried Straw', swatchHex: '#C9A882', priceDelta: 0 },
    ],
  },
  {
    id: 'prod-planters',
    sku: 'CL-CER-119',
    name: 'Fluted Terracotta Planter Trio',
    category: 'Ceramics',
    artisanId: 'art-meera',
    artisanName: 'Meera Kumari',
    studioCity: 'Jaipur',
    price: 1980,
    availability: 'Made to Order',
    stock: 6,
    leadTime: 'Crafted in 4–5 days',
    dimensions: '10 cm, 14 cm & 18 cm diameters with drainage saucers',
    materials: 'Porous red clay terracotta, white slip brushwork',
    careNote: 'Soak briefly before first potting to regulate soil moisture.',
    description:
      'Breathable unglazed red clay vessels hand-fluted on the wheel with matching catch saucers for indoor herbs and ferns.',
    artworkId: 'terracotta-planters',
    variants: [
      { id: 'v-terracotta', label: 'Red Clay & White Slip', swatchHex: '#893315', priceDelta: 0 },
      { id: 'v-charcoal', label: 'Carbon Smoke Fired', swatchHex: '#392E2B', priceDelta: 220 },
    ],
  },
];

const messages: ChatMessageRecord[] = [
  {
    id: 'msg-1',
    artisanId: 'art-meera',
    sender: 'artisan',
    text: 'Namaste! Welcome to Kiln & Ochre Studio. I just unloaded a fresh firing of Ash-Glazed Pitchers today—happy to share exact glaze photos or discuss custom dinnerware sets.',
    timestamp: '10:14 AM',
  },
  {
    id: 'msg-2',
    artisanId: 'art-raghav',
    sender: 'artisan',
    text: 'Hello from Bhuj. All our Kala cotton throws are woven on family pit looms. Let me know if you need custom table-runner lengths or specific indigo shades.',
    timestamp: '09:45 AM',
  },
  {
    id: 'msg-3',
    artisanId: 'art-ananya',
    sender: 'artisan',
    text: 'Greetings from Narmada Grain & Brass. We can engrave subtle initials underneath teak platters or adjust lamp cord lengths for your space.',
    timestamp: 'Yesterday',
  },
  {
    id: 'msg-4',
    artisanId: 'art-kabir',
    sender: 'artisan',
    text: 'Hello! Our smoked cane baskets are cured naturally over bamboo embers for insect resistance and rich tone. Happy to weave custom pantry sizes.',
    timestamp: 'Yesterday',
  },
];

// --- Auth Helpers ---
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function createToken(userId: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7;
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!parsed.sub || !parsed.exp || parsed.exp < Date.now()) return null;
    return parsed.sub;
  } catch {
    return null;
  }
}

function toPublicUser(u: UserRecord): PublicUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    studioName: u.studioName,
    city: u.city,
    artisanId: u.artisanId,
  };
}

function getAuthUser(req: express.Request): UserRecord | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const userId = verifyToken(token);
  if (!userId) return null;
  return users.find((u) => u.id === userId) ?? null;
}

const VALID_CATEGORIES: CraftCategory[] = [
  'Ceramics',
  'Textiles',
  'Woodwork',
  'Brass & Metal',
  'Basketry',
];

const VALID_ARTWORKS: ArtworkId[] = [
  'stoneware-pitcher',
  'indigo-throw',
  'teak-platter',
  'brass-lamp',
  'cane-basket',
  'terracotta-planters',
];

const app = express();
app.use(express.json({ limit: '1mb' }));

// --- Auth Routes ---
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role, studioName, city } = req.body ?? {};
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    (role !== 'buyer' && role !== 'seller')
  ) {
    res.status(400).json({ error: 'Name, email, password, and role (buyer or seller) are required.' });
    return;
  }
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'Please enter a valid name and email address.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }
  if (users.some((u) => u.email === cleanEmail)) {
    res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    return;
  }

  const userId = `usr-${crypto.randomUUID().slice(0, 8)}`;
  let artisanId: string | undefined;
  const cleanStudio = typeof studioName === 'string' && studioName.trim() ? studioName.trim() : `${cleanName}'s Studio`;
  const cleanCity = typeof city === 'string' && city.trim() ? city.trim() : 'Jaipur';

  if (role === 'seller') {
    artisanId = `art-${crypto.randomUUID().slice(0, 6)}`;
    const initials = cleanName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
    artisans.unshift({
      id: artisanId,
      name: cleanName,
      studioName: cleanStudio,
      city: cleanCity,
      craftFocus: 'Ceramics',
      yearsActive: 1,
      responseTime: '~5 min',
      isOnline: true,
      verified: true,
      bio: `Independent workshop joined via CraftLoom Seller Studio in ${cleanCity}.`,
      initials: initials || 'CL',
      accentBg: '#893315',
      ownerUserId: userId,
    });
    messages.push({
      id: `msg-welcome-${Date.now()}`,
      artisanId,
      sender: 'artisan',
      text: `Welcome to ${cleanStudio}! Ask ${cleanName} directly about ready-to-ship crafts or custom commissions.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  }

  const newUser: UserRecord = {
    id: userId,
    name: cleanName,
    email: cleanEmail,
    role,
    studioName: role === 'seller' ? cleanStudio : undefined,
    city: role === 'seller' ? cleanCity : undefined,
    artisanId,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  const token = createToken(newUser.id);
  res.status(201).json({ token, user: toPublicUser(newUser) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }
  const cleanEmail = email.trim().toLowerCase();
  const user = users.find((u) => u.email === cleanEmail);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  const token = createToken(user.id);
  res.json({ token, user: toPublicUser(user) });
});

app.get('/api/auth/me', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Not authenticated.' });
    return;
  }
  res.json({ user: toPublicUser(user) });
});

// --- Storefront & Seller Product Routes ---
app.get('/api/store', (_req, res) => {
  res.json({ products, artisans, messages });
});

app.post('/api/products', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Please sign in as a Product Seller to list an item.' });
    return;
  }
  if (user.role !== 'seller' || !user.artisanId) {
    res.status(403).json({ error: 'Only Product Seller accounts can publish new crafts for sale.' });
    return;
  }

  const {
    name,
    category,
    price,
    stock,
    availability,
    leadTime,
    dimensions,
    materials,
    careNote,
    description,
    artworkId,
    variantLabel,
  } = req.body ?? {};

  if (typeof name !== 'string' || name.trim().length < 3) {
    res.status(400).json({ error: 'Product name must be at least 3 characters.' });
    return;
  }
  if (!VALID_CATEGORIES.includes(category)) {
    res.status(400).json({ error: 'Please choose a valid craft category.' });
    return;
  }
  const numPrice = Number(price);
  const numStock = Number(stock);
  if (!Number.isFinite(numPrice) || numPrice < 100) {
    res.status(400).json({ error: 'Price must be at least ₹100.' });
    return;
  }
  if (!Number.isInteger(numStock) || numStock < 0 || numStock > 500) {
    res.status(400).json({ error: 'Stock must be a whole number between 0 and 500.' });
    return;
  }
  if (typeof description !== 'string' || description.trim().length < 10) {
    res.status(400).json({ error: 'Please write a clear product description (at least 10 characters).' });
    return;
  }

  const chosenArtwork: ArtworkId = VALID_ARTWORKS.includes(artworkId)
    ? artworkId
    : 'stoneware-pitcher';

  const newProduct: ProductRecord = {
    id: `prod-${crypto.randomUUID().slice(0, 6)}`,
    sku: `CL-${category.slice(0, 3).toUpperCase()}-${Math.floor(600 + Math.random() * 399)}`,
    name: name.trim(),
    category,
    artisanId: user.artisanId,
    artisanName: user.name,
    studioCity: user.city || 'Jaipur',
    ownerUserId: user.id,
    price: Math.round(numPrice),
    availability: availability === 'Made to Order' ? 'Made to Order' : 'Ready to Ship',
    stock: numStock,
    leadTime:
      typeof leadTime === 'string' && leadTime.trim()
        ? leadTime.trim()
        : 'Dispatches in 2–3 days',
    dimensions:
      typeof dimensions === 'string' && dimensions.trim()
        ? dimensions.trim()
        : 'Standard workshop dimensions',
    materials:
      typeof materials === 'string' && materials.trim()
        ? materials.trim()
        : 'Natural handcrafted materials',
    careNote:
      typeof careNote === 'string' && careNote.trim()
        ? careNote.trim()
        : 'Handle with care; wipe clean.',
    description: description.trim(),
    artworkId: chosenArtwork,
    variants: [
      {
        id: 'v-default',
        label:
          typeof variantLabel === 'string' && variantLabel.trim()
            ? variantLabel.trim()
            : 'Signature Finish',
        swatchHex: '#893315',
        priceDelta: 0,
      },
    ],
  };

  products.unshift(newProduct);
  res.status(201).json({ product: newProduct });
});

app.patch('/api/products/:id/stock', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'seller') {
    res.status(403).json({ error: 'Seller sign-in required to update inventory.' });
    return;
  }
  const product = products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  if (product.ownerUserId && product.ownerUserId !== user.id) {
    res.status(403).json({ error: 'You can only update inventory for your own studio products.' });
    return;
  }
  const delta = Number(req.body?.delta);
  if (!Number.isInteger(delta) || Math.abs(delta) > 50) {
    res.status(400).json({ error: 'Invalid stock adjustment.' });
    return;
  }
  product.stock = Math.max(0, product.stock + delta);
  res.json({ product });
});

// --- Messages & Custom Quotes ---
app.post('/api/messages', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Please sign in to message makers or request a custom order.' });
    return;
  }
  const { artisanId, text, sender, quote } = req.body ?? {};
  if (typeof artisanId !== 'string' || typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Artisan ID and message text are required.' });
    return;
  }
  const resolvedSender: 'buyer' | 'artisan' =
    user.role === 'seller' && sender === 'artisan' ? 'artisan' : 'buyer';

  const msg: ChatMessageRecord = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    artisanId,
    sender: resolvedSender,
    senderName: user.name,
    text: text.trim().slice(0, 1000),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    quote: quote && typeof quote.itemTitle === 'string' ? quote : undefined,
  };
  messages.push(msg);
  res.status(201).json({ message: msg });
});

app.patch('/api/messages/:id/quote', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sign-in required to update quote status.' });
    return;
  }
  const msg = messages.find((m) => m.id === req.params.id);
  if (!msg || !msg.quote) {
    res.status(404).json({ error: 'Quote message not found.' });
    return;
  }
  const { status, quotedPriceInr } = req.body ?? {};
  if (status !== 'Quote Sent' && status !== 'Confirmed') {
    res.status(400).json({ error: 'Invalid quote status.' });
    return;
  }
  if (status === 'Quote Sent' && user.role !== 'seller') {
    res.status(403).json({ error: 'Only sellers can issue price quotes.' });
    return;
  }
  msg.quote.status = status;
  if (typeof quotedPriceInr === 'number' && Number.isFinite(quotedPriceInr) && quotedPriceInr >= 100) {
    msg.quote.quotedPriceInr = Math.round(quotedPriceInr);
  }
  res.json({ message: msg });
});

// --- Orders (Buyer Checkout) ---
app.get('/api/orders', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sign in to view your orders.' });
    return;
  }
  res.json({ orders: orders.filter((o) => o.userId === user.id) });
});

app.post('/api/orders', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Please sign in as a Buyer to place your order.' });
    return;
  }

  const { customerName, phone, address, pinCode, paymentMethod, items } = req.body ?? {};
  if (
    typeof customerName !== 'string' ||
    typeof phone !== 'string' ||
    typeof address !== 'string' ||
    typeof pinCode !== 'string' ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    res.status(400).json({ error: 'Complete delivery details and at least one item are required.' });
    return;
  }
  if (!/^\d{6}$/.test(pinCode.trim())) {
    res.status(400).json({ error: 'Please enter a valid 6-digit PIN code.' });
    return;
  }

  const verifiedItems: OrderRecord['items'] = [];
  for (const rawItem of items) {
    const product = products.find((p) => p.id === rawItem.productId);
    const qty = Number(rawItem.quantity);
    if (!product || !Number.isInteger(qty) || qty <= 0) {
      res.status(400).json({ error: 'Invalid cart item or quantity.' });
      return;
    }
    if (product.stock < qty) {
      res.status(409).json({ error: `Only ${product.stock} left in stock for ${product.name}.` });
      return;
    }
    const variant = product.variants.find((v) => v.id === rawItem.variantId) ?? product.variants[0];
    verifiedItems.push({
      productId: product.id,
      variantId: variant.id,
      variantLabel: variant.label,
      name: product.name,
      artisanName: product.artisanName,
      price: product.price + variant.priceDelta,
      quantity: qty,
      artworkId: product.artworkId,
    });
  }

  for (const item of verifiedItems) {
    const product = products.find((p) => p.id === item.productId);
    if (product) product.stock -= item.quantity;
  }

  const subtotal = verifiedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = subtotal >= 3000 ? 0 : 180;
  const newOrder: OrderRecord = {
    orderId: `#CL-${Math.floor(1040 + Math.random() * 8900)}`,
    userId: user.id,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    customerName: customerName.trim(),
    phone: phone.trim(),
    address: address.trim(),
    pinCode: pinCode.trim(),
    paymentMethod: paymentMethod === 'Cash on Delivery' ? 'Cash on Delivery' : 'UPI / Card',
    items: verifiedItems,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
  };

  orders.unshift(newOrder);
  res.status(201).json({ order: newOrder, products });
});

// --- Gemini AI Product Reader Agent Routes ---
app.post('/api/ai/read-product', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const { product, question, mode } = req.body ?? {};
  if (!product || typeof product.name !== 'string' || typeof product.description !== 'string') {
    res.status(400).json({ error: 'Product details are required.' });
    return;
  }

  const contextBlock = [
    `Product Name: ${product.name}`,
    `Category: ${product.category || 'Handcrafted'}`,
    `Artisan: ${product.artisanName || 'Studio Maker'} (${product.studioCity || 'India'})`,
    `Price: ₹${product.price}`,
    `Lead Time: ${product.leadTime || '2–3 days'}`,
    `Dimensions: ${product.dimensions || 'Standard'}`,
    `Materials: ${product.materials || 'Handcrafted'}`,
    `Care Note: ${product.careNote || 'Handle gently'}`,
    `Description: ${product.description}`,
  ].join('\n');

  let systemInstruction =
    'You are the CraftLoom Product Reader Agent. Read the handcrafted product description carefully and speak directly to the shopper in a warm, clear, factual tone (under 110 words). Never invent facts beyond the provided details.';
  let userPrompt = `Read and summarize this handcrafted piece clearly for a buyer:\n\n${contextBlock}`;

  if (mode === 'qa' && typeof question === 'string' && question.trim()) {
    userPrompt = `Based only on this product information, answer the buyer's question clearly:\n\n${contextBlock}\n\nBuyer Question: ${question.trim()}`;
  } else if (mode === 'polish') {
    systemInstruction =
      'You are the CraftLoom Studio Copywriter. Refine the seller product description into a clear, tactile, honest 2-sentence marketplace description highlighting material and craft process.';
    userPrompt = `Polish this product description:\n\n${contextBlock}`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: userPrompt,
      config: { systemInstruction },
    });
    const text = (response.text ?? '').trim();
    if (!text) {
      res.status(502).json({ error: 'The AI agent returned an empty response.' });
      return;
    }
    res.json({ text });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
    res.status(502).json({ error: message });
  }
});

app.post('/api/ai/speak-product', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const { text } = req.body ?? {};
  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Text to read aloud is required.' });
    return;
  }

  const cleanText = text.trim().slice(0, 1200);

  try {
    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: cleanText,
              speechMetadata: {
                style: 'Warm, calm, articulate artisan studio narrator',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: 'Audio narration could not be generated for this description.' });
      return;
    }

    res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate audio narration.';
    res.status(502).json({ error: message });
  }
});

// --- Frontend Serving (Dev Vite Middleware / Prod Dist) ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CraftLoom server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
