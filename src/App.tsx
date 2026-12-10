import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  LogIn,
  LogOut,
  MessageSquare,
  Minus,
  Moon,
  Plus,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Square,
  Store,
  Sun,
  Trash2,
  User,
  Volume2,
  X,
} from 'lucide-react';

// --- Types ---
type UserRole = 'buyer' | 'seller';
type CraftCategory = 'All' | 'Ceramics' | 'Textiles' | 'Woodwork' | 'Brass & Metal' | 'Basketry';
type AvailabilityLabel = 'Ready to Ship' | 'Made to Order';
type ArtworkId =
  | 'stoneware-pitcher'
  | 'indigo-throw'
  | 'teak-platter'
  | 'brass-lamp'
  | 'cane-basket'
  | 'terracotta-planters';
type SortOption = 'featured' | 'price-asc' | 'price-desc';
type PaymentMethod = 'UPI / Card' | 'Cash on Delivery';

interface AuthUser {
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

interface Product {
  id: string;
  sku: string;
  name: string;
  category: Exclude<CraftCategory, 'All'>;
  artisanId: string;
  artisanName: string;
  studioCity: string;
  ownerUserId?: string;
  price: number;
  availability: AvailabilityLabel;
  stock: number;
  leadTime: string;
  dimensions: string;
  materials: string;
  careNote: string;
  description: string;
  artworkId: ArtworkId;
  variants: ProductVariant[];
}

interface Artisan {
  id: string;
  name: string;
  studioName: string;
  city: string;
  craftFocus: Exclude<CraftCategory, 'All'>;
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

interface ChatMessage {
  id: string;
  artisanId: string;
  sender: 'buyer' | 'artisan';
  senderName?: string;
  text: string;
  timestamp: string;
  quote?: QuoteAttachment;
}

interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  name: string;
  artisanName: string;
  price: number;
  quantity: number;
  artworkId: ArtworkId;
}

interface OrderReceipt {
  orderId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  pinCode: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
}

const CRAFT_CATEGORIES: CraftCategory[] = [
  'All',
  'Ceramics',
  'Textiles',
  'Woodwork',
  'Brass & Metal',
  'Basketry',
];

const ARTWORK_OPTIONS: Array<{ id: ArtworkId; label: string }> = [
  { id: 'stoneware-pitcher', label: 'Stoneware Vessel' },
  { id: 'indigo-throw', label: 'Handloom Textile' },
  { id: 'teak-platter', label: 'Turned Woodwork' },
  { id: 'brass-lamp', label: 'Brass & Clay Lamp' },
  { id: 'cane-basket', label: 'Woven Cane Basket' },
  { id: 'terracotta-planters', label: 'Terracotta Planters' },
];

const STUDIO_GUARANTEES = [
  {
    title: 'Direct Maker Pricing',
    detail: '100% transparent workshop rates in ₹ with zero middlemen markups.',
  },
  {
    title: 'Verified Buyer & Seller Accounts',
    detail: 'Sign in to publish crafts as a seller or place tracked orders as a buyer.',
  },
  {
    title: 'AI Product Reader Agent',
    detail: 'Ask questions or listen to natural voice narration of any piece description.',
  },
  {
    title: 'Insured Packaging',
    detail: 'Double-walled honeycomb crating for stoneware, brass, and cane.',
  },
];

const STORAGE_KEYS = {
  CART: 'craftloom_cart_v1',
  THEME: 'craftloom_theme_v1',
};

const FREE_SHIPPING_THRESHOLD = 3000;
const SHIPPING_FEE = 180;

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

// --- Inline SVG Artwork ---
const CraftArtwork: React.FC<{ artworkId: ArtworkId; className?: string }> = ({
  artworkId,
  className = '',
}) => {
  switch (artworkId) {
    case 'stoneware-pitcher':
      return (
        <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Ash-glazed stoneware pitcher illustration">
          <defs>
            <linearGradient id="pitcher-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDEAE4" />
              <stop offset="100%" stopColor="#F1DED9" />
            </linearGradient>
            <linearGradient id="pitcher-body" x1="0" y1="0" x2="1" y2="0.8">
              <stop offset="0%" stopColor="#A84A2A" />
              <stop offset="55%" stopColor="#893315" />
              <stop offset="100%" stopColor="#5D1800" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#pitcher-bg)" />
          <ellipse cx="200" cy="252" rx="115" ry="18" fill="#DCC1B8" opacity="0.65" />
          <path d="M238 102 C288 96, 294 176, 250 198" fill="none" stroke="#7A2B11" strokeWidth="14" strokeLinecap="round" />
          <path d="M156 68 L142 74 C156 96, 152 112, 134 146 C118 176, 126 226, 154 246 L246 246 C274 226, 282 176, 266 146 C248 112, 244 96, 252 72 Z" fill="url(#pitcher-body)" />
          <path d="M156 68 L252 72 C244 94, 248 112, 260 136 C244 142, 238 124, 224 134 C210 144, 206 164, 192 154 C178 144, 168 122, 148 128 Z" fill="#FFF1ED" opacity="0.72" />
          <ellipse cx="200" cy="70" rx="50" ry="8" fill="#5D1800" />
        </svg>
      );
    case 'indigo-throw':
      return (
        <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Indigo block-printed cotton throw illustration">
          <rect width="400" height="300" fill="#FFF1ED" />
          <rect x="76" y="44" width="248" height="206" rx="6" fill="#005764" />
          <rect x="88" y="56" width="224" height="182" rx="4" fill="#00444F" />
          <path d="M76 146 H324 V250 H76 Z" fill="#006A7A" opacity="0.92" />
          {[116, 172, 228, 284].map((cx) =>
            [86, 118, 178, 214].map((cy) => (
              <g key={`${cx}-${cy}`} transform={`translate(${cx}, ${cy})`}>
                <path d="M0 -11 L11 0 L0 11 L-11 0 Z" fill="none" stroke="#FFF8F6" strokeWidth="1.6" opacity="0.75" />
                <circle cx="0" cy="0" r="2.5" fill="#FFB59E" opacity="0.9" />
              </g>
            ))
          )}
        </svg>
      );
    case 'teak-platter':
      return (
        <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Turned reclaimed teak serving platter illustration">
          <rect width="400" height="300" fill="#FFF8F6" />
          <ellipse cx="200" cy="158" rx="134" ry="76" fill="#563524" />
          <ellipse cx="200" cy="150" rx="134" ry="74" fill="#9A5B00" />
          <ellipse cx="200" cy="152" rx="108" ry="55" fill="#B5743C" />
          <path d="M108 148 Q200 128 292 148" fill="none" stroke="#683B2C" strokeWidth="1.5" opacity="0.45" />
          <ellipse cx="242" cy="144" rx="22" ry="12" fill="#893315" />
          <ellipse cx="242" cy="141" rx="15" ry="7" fill="#392E2B" />
        </svg>
      );
    case 'brass-lamp':
      return (
        <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Hammered brass and clay table lamp illustration">
          <rect width="400" height="300" fill="#FDEAE4" />
          <rect x="195" y="140" width="10" height="92" fill="#9A5B00" />
          <path d="M148 250 H252 L236 228 H164 Z" fill="#B87E24" />
          <rect x="184" y="182" width="32" height="28" rx="6" fill="#893315" />
          <path d="M124 146 C126 84, 158 58, 200 58 C242 58, 274 84, 276 146 Z" fill="#C99232" />
          <ellipse cx="200" cy="146" rx="76" ry="12" fill="#FFE6B8" opacity="0.7" />
        </svg>
      );
    case 'cane-basket':
      return (
        <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Smoked cane woven market basket illustration">
          <rect width="400" height="300" fill="#FFF1ED" />
          <path d="M126 128 C134 46, 266 46, 274 128" fill="none" stroke="#835242" strokeWidth="12" strokeLinecap="round" />
          <path d="M92 126 H308 L278 238 Q200 254 122 238 Z" fill="#A97952" />
          <rect x="86" y="122" width="228" height="14" rx="7" fill="#835242" />
          {[116, 146, 176, 206, 236, 266].map((x) => (
            <line key={x} x1={x} y1="138" x2={x - 16} y2="236" stroke="#683B2C" strokeWidth="3" opacity="0.55" />
          ))}
        </svg>
      );
    case 'terracotta-planters':
      return (
        <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Fluted terracotta planter trio illustration">
          <rect width="400" height="300" fill="#FDEAE4" />
          <path d="M204 126 C192 78, 172 58, 162 76 C174 96, 188 112, 204 126 Z" fill="#2E6B47" />
          <path d="M210 124 C222 72, 246 56, 254 76 C242 96, 226 112, 210 124 Z" fill="#3C8359" />
          <path d="M84 156 H160 L148 232 H96 Z" fill="#A84A2A" />
          <path d="M164 124 H256 L242 238 H178 Z" fill="#893315" />
          <path d="M258 170 H322 L312 234 H268 Z" fill="#C46848" />
        </svg>
      );
  }
};

const HeroStudioArtwork: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 640 480"
    className={className}
    role="img"
    aria-label="CraftLoom artisan studio shelf with ceramics, indigo textiles, and turned wood"
  >
    <rect width="640" height="480" fill="#FDEAE4" />
    <path
      d="M110 430 L110 200 C110 105, 195 54, 320 54 C445 54, 530 105, 530 200 L530 430 Z"
      fill="#FFF8F6"
      stroke="#DCC1B8"
      strokeWidth="2"
    />
    <rect x="148" y="218" width="344" height="14" rx="4" fill="#835242" />
    <path d="M196 146 H236 C244 176, 248 202, 232 218 H200 C184 202, 188 176, 196 146 Z" fill="#893315" />
    <path d="M276 122 H310 C314 156, 328 192, 314 218 H272 C258 192, 272 156, 276 122 Z" fill="#005764" />
    <rect x="358" y="190" width="96" height="28" rx="5" fill="#005764" />
    <rect x="364" y="164" width="84" height="26" rx="5" fill="#DCC1B8" />
    <rect x="64" y="376" width="512" height="20" rx="5" fill="#835242" />
    <path
      d="M286 254 L344 256 C338 274, 344 294, 356 320 C366 344, 356 368, 336 376 H284 C264 368, 254 344, 264 320 C276 294, 282 274, 286 254 Z"
      fill="#A84A2A"
    />
    <path d="M138 332 H236 C232 362, 212 376, 187 376 C162 376, 142 362, 138 332 Z" fill="#9A5B00" />
    <path d="M402 308 H498 L484 376 H416 Z" fill="#B68A61" />
  </svg>
);

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === 'dark';
    } catch {
      return false;
    }
  });

  // Auth State (Bearer token held strictly in JS memory)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authRole, setAuthRole] = useState<UserRole>('buyer');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authStudioName, setAuthStudioName] = useState('');
  const [authCity, setAuthCity] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Storefront Data from Server
  const [products, setProducts] = useState<Product[]>([]);
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState('');

  // Orders & Account Modal
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [orderHistory, setOrderHistory] = useState<OrderReceipt[]>([]);

  // Cart & Filter UI
  const [cart, setCart] = useState<CartItem[]>(() => readJson<CartItem[]>(STORAGE_KEYS.CART, []));
  const [selectedCategory, setSelectedCategory] = useState<CraftCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderReceipt | null>(null);

  // Maker & Seller Desk UI
  const [selectedArtisanId, setSelectedArtisanId] = useState('art-meera');
  const [studioTab, setStudioTab] = useState<'chat' | 'studio'>('chat');
  const [draftMessage, setDraftMessage] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [workspaceNotice, setWorkspaceNotice] = useState('');

  // Custom Order Form
  const [customTitle, setCustomTitle] = useState('');
  const [customDimensions, setCustomDimensions] = useState('');
  const [customFinish, setCustomFinish] = useState('');
  const [customBudget, setCustomBudget] = useState('3500');
  const [customNotes, setCustomNotes] = useState('');
  const [customError, setCustomError] = useState('');

  // Seller Desk: Reply, Quotes & New Listing Form
  const [studioReply, setStudioReply] = useState('');
  const [quotePriceInputs, setQuotePriceInputs] = useState<Record<string, string>>({});
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<Exclude<CraftCategory, 'All'>>('Ceramics');
  const [newProdPrice, setNewProdPrice] = useState('2200');
  const [newProdStock, setNewProdStock] = useState('5');
  const [newProdLeadTime, setNewProdLeadTime] = useState('Dispatches in 2–3 days');
  const [newProdDimensions, setNewProdDimensions] = useState('');
  const [newProdMaterials, setNewProdMaterials] = useState('');
  const [newProdCare, setNewProdCare] = useState('');
  const [newProdArtwork, setNewProdArtwork] = useState<ArtworkId>('stoneware-pitcher');
  const [newProdVariant, setNewProdVariant] = useState('Signature Finish');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdError, setNewProdError] = useState('');
  const [newProdLoading, setNewProdLoading] = useState(false);
  const [polishLoading, setPolishLoading] = useState(false);

  // Checkout Form
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI / Card');
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // AI Product Description Reader Agent State
  const [aiReaderSummary, setAiReaderSummary] = useState('');
  const [aiReaderLoading, setAiReaderLoading] = useState(false);
  const [aiReaderError, setAiReaderError] = useState('');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiSpeakLoading, setAiSpeakLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  // Initial Store Fetch
  useEffect(() => {
    let active = true;
    fetch('/api/store')
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to load CraftLoom catalog.');
        return res.json();
      })
      .then((data: { products: Product[]; artisans: Artisan[]; messages: ChatMessage[] }) => {
        if (!active) return;
        setProducts(data.products);
        setArtisans(data.artisans);
        setMessages(data.messages);
        if (data.artisans.length > 0) setSelectedArtisanId(data.artisans[0].id);
        setStoreError('');
      })
      .catch((err) => {
        if (!active) return;
        setStoreError(err instanceof Error ? err.message : 'Failed to load store.');
      })
      .finally(() => {
        if (active) setStoreLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load user's orders when signed in
  useEffect(() => {
    if (!authToken) {
      setOrderHistory([]);
      return;
    }
    fetch('/api/orders', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((data: { orders?: OrderReceipt[] }) => setOrderHistory(data.orders ?? []))
      .catch(() => {});
  }, [authToken]);

  const stopAudioPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
  };

  const openInspectProduct = (product: Product, autoRead?: boolean) => {
    stopAudioPlayback();
    setInspectedProduct(product);
    setSelectedVariantId(product.variants[0]?.id ?? '');
    setAiReaderSummary('');
    setAiReaderError('');
    setAiQuestion('');
    if (autoRead) {
      void handleAiReadProduct(product, 'summary');
    }
  };

  const closeInspectProduct = () => {
    stopAudioPlayback();
    setInspectedProduct(null);
  };

  // --- Auth Handlers ---
  const openAuthModal = (preferredMode: 'login' | 'register', preferredRole?: UserRole) => {
    setAuthMode(preferredMode);
    if (preferredRole) setAuthRole(preferredRole);
    setAuthError('');
    setIsAuthModalOpen(true);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        authMode === 'register'
          ? {
              name: authName,
              email: authEmail,
              password: authPassword,
              role: authRole,
              studioName: authStudioName,
              city: authCity,
            }
          : { email: authEmail, password: authPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { token?: string; user?: AuthUser; error?: string };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Authentication failed.');
      }

      setAuthToken(data.token);
      setCurrentUser(data.user);
      setCustomerName((prev) => prev || data.user!.name);
      setAuthPassword('');
      setIsAuthModalOpen(false);

      // Refresh store so newly registered seller studio appears immediately
      const storeRes = await fetch('/api/store');
      if (storeRes.ok) {
        const storeData = (await storeRes.json()) as {
          products: Product[];
          artisans: Artisan[];
          messages: ChatMessage[];
        };
        setProducts(storeData.products);
        setArtisans(storeData.artisans);
        setMessages(storeData.messages);
        if (data.user.artisanId) {
          setSelectedArtisanId(data.user.artisanId);
          setStudioTab('studio');
        }
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setOrderHistory([]);
    setIsAccountModalOpen(false);
  };

  // --- AI Product Reader Agent Handlers ---
  const handleAiReadProduct = async (
    product: Product,
    mode: 'summary' | 'qa',
    questionText?: string
  ) => {
    setAiReaderLoading(true);
    setAiReaderError('');
    try {
      const res = await fetch('/api/ai/read-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product, mode, question: questionText }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok || !data.text) {
        throw new Error(data.error || 'AI agent could not read this product description.');
      }
      setAiReaderSummary(data.text);
    } catch (err) {
      setAiReaderError(err instanceof Error ? err.message : 'AI agent request failed.');
    } finally {
      setAiReaderLoading(false);
    }
  };

  const handleAiSpeakProduct = async (product: Product) => {
    if (isSpeaking) {
      stopAudioPlayback();
      return;
    }
    setAiSpeakLoading(true);
    setAiReaderError('');
    try {
      const narrationText = aiReaderSummary
        ? `${product.name}, by ${product.artisanName}. ${aiReaderSummary}`
        : `${product.name}, crafted by ${product.artisanName} in ${product.studioCity}, priced at ${product.price} rupees. ${product.description} Materials: ${product.materials}. Care: ${product.careNote}`;

      const res = await fetch('/api/ai/speak-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: narrationText }),
      });
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string; error?: string };
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Audio narration could not be generated.');
      }
      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      audioRef.current = audio;
      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => {
        setIsSpeaking(false);
        setAiReaderError('Browser could not play the generated audio.');
      };
      setIsSpeaking(true);
      await audio.play();
    } catch (err) {
      setIsSpeaking(false);
      setAiReaderError(err instanceof Error ? err.message : 'Voice playback failed.');
    } finally {
      setAiSpeakLoading(false);
    }
  };

  const handleAiPolishSellerDescription = async () => {
    if (!newProdName.trim() || !newProdDesc.trim()) {
      setNewProdError('Enter a product name and rough description first so the AI can polish it.');
      return;
    }
    setPolishLoading(true);
    setNewProdError('');
    try {
      const res = await fetch('/api/ai/read-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'polish',
          product: {
            name: newProdName.trim(),
            category: newProdCategory,
            artisanName: currentUser?.name || 'Studio Maker',
            studioCity: currentUser?.city || 'Jaipur',
            price: Number(newProdPrice) || 2000,
            materials: newProdMaterials.trim() || 'Handcrafted natural material',
            dimensions: newProdDimensions.trim() || 'Standard workshop dimensions',
            description: newProdDesc.trim(),
          },
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok || !data.text) {
        throw new Error(data.error || 'Could not polish description.');
      }
      setNewProdDesc(data.text);
    } catch (err) {
      setNewProdError(err instanceof Error ? err.message : 'AI polish failed.');
    } finally {
      setPolishLoading(false);
    }
  };

  // --- Computed ---
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.artisanName.toLowerCase().includes(q) ||
        p.studioCity.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const cartCount = useMemo(() => cart.reduce((total, item) => total + item.quantity, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const activeArtisan = artisans.find((a) => a.id === selectedArtisanId) ?? artisans[0];
  const threadMessages = activeArtisan
    ? messages.filter((m) => m.artisanId === activeArtisan.id)
    : [];
  const studioProducts = activeArtisan
    ? products.filter((p) => p.artisanId === activeArtisan.id)
    : [];
  const quoteMessages = threadMessages.filter((m) => m.quote);

  const activeVariant = inspectedProduct
    ? inspectedProduct.variants.find((v) => v.id === selectedVariantId) ?? inspectedProduct.variants[0]
    : null;

  // --- Cart & Order Handlers ---
  const handleAddToCart = (product: Product, variant?: ProductVariant) => {
    const chosenVariant = variant ?? product.variants[0];
    const unitPrice = product.price + chosenVariant.priceDelta;
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variantId === chosenVariant.id
      );
      if (idx >= 0) {
        return prev.map((item, i) => (i === idx ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: chosenVariant.id,
          variantLabel: chosenVariant.label,
          name: product.name,
          artisanName: product.artisanName,
          price: unitPrice,
          quantity: 1,
          artworkId: product.artworkId,
        },
      ];
    });
    setLastOrder(null);
    setJustAddedId(product.id);
    window.setTimeout(() => setJustAddedId((curr) => (curr === product.id ? null : curr)), 1200);
  };

  const handleUpdateCartQuantity = (productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !currentUser) {
      openAuthModal('login', 'buyer');
      return;
    }
    if (cart.length === 0) return;
    setCheckoutError('');
    setCheckoutLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          customerName,
          phone,
          address,
          pinCode,
          paymentMethod,
          items: cart.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = (await res.json()) as {
        order?: OrderReceipt;
        products?: Product[];
        error?: string;
      };
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Could not place order.');
      }
      if (data.products) setProducts(data.products);
      setCart([]);
      setLastOrder(data.order);
      setOrderHistory((prev) => [data.order!, ...prev]);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  // --- Seller Listing & Messaging Handlers ---
  const handlePublishSellerProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || currentUser?.role !== 'seller') {
      openAuthModal('register', 'seller');
      return;
    }
    setNewProdError('');
    setNewProdLoading(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name: newProdName,
          category: newProdCategory,
          price: Number(newProdPrice),
          stock: Number(newProdStock),
          leadTime: newProdLeadTime,
          dimensions: newProdDimensions,
          materials: newProdMaterials,
          careNote: newProdCare,
          description: newProdDesc,
          artworkId: newProdArtwork,
          variantLabel: newProdVariant,
        }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        throw new Error(data.error || 'Could not publish craft.');
      }
      setProducts((prev) => [data.product!, ...prev]);
      setNewProdName('');
      setNewProdDimensions('');
      setNewProdMaterials('');
      setNewProdCare('');
      setNewProdDesc('');
      setWorkspaceNotice(`Published "${data.product.name}" to the live catalog for buyers.`);
    } catch (err) {
      setNewProdError(err instanceof Error ? err.message : 'Publish failed.');
    } finally {
      setNewProdLoading(false);
    }
  };

  const handleAdjustStock = async (productId: string, delta: number) => {
    if (!authToken || currentUser?.role !== 'seller') {
      openAuthModal('login', 'seller');
      return;
    }
    setWorkspaceNotice('');
    try {
      const res = await fetch(`/api/products/${productId}/stock`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ delta }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        throw new Error(data.error || 'Could not adjust stock.');
      }
      setProducts((prev) => prev.map((p) => (p.id === productId ? data.product! : p)));
    } catch (err) {
      setWorkspaceNotice(err instanceof Error ? err.message : 'Stock update failed.');
    }
  };

  const handleSendMessage = async (
    artisanId: string,
    text: string,
    sender: 'buyer' | 'artisan',
    quote?: QuoteAttachment
  ) => {
    if (!authToken) {
      openAuthModal('login', sender === 'artisan' ? 'seller' : 'buyer');
      return;
    }
    setWorkspaceNotice('');
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ artisanId, text, sender, quote }),
      });
      const data = (await res.json()) as { message?: ChatMessage; error?: string };
      if (!res.ok || !data.message) {
        throw new Error(data.error || 'Message failed to send.');
      }
      setMessages((prev) => [...prev, data.message!]);
    } catch (err) {
      setWorkspaceNotice(err instanceof Error ? err.message : 'Failed to send message.');
    }
  };

  const handleUpdateQuoteStatus = async (
    messageId: string,
    status: QuoteAttachment['status'],
    quotedPriceInr?: number
  ) => {
    if (!authToken) {
      openAuthModal('login', status === 'Quote Sent' ? 'seller' : 'buyer');
      return;
    }
    try {
      const res = await fetch(`/api/messages/${messageId}/quote`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status, quotedPriceInr }),
      });
      const data = (await res.json()) as { message?: ChatMessage; error?: string };
      if (!res.ok || !data.message) {
        throw new Error(data.error || 'Could not update quote.');
      }
      setMessages((prev) => prev.map((m) => (m.id === messageId ? data.message! : m)));
    } catch (err) {
      setWorkspaceNotice(err instanceof Error ? err.message : 'Quote update failed.');
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeArtisan) return;
    const budgetNum = Number(customBudget);
    if (!customTitle.trim() || !customDimensions.trim()) {
      setCustomError('Please enter the piece name and desired dimensions.');
      return;
    }
    if (!Number.isFinite(budgetNum) || budgetNum < 500) {
      setCustomError('Please enter a valid target budget in ₹ (minimum ₹500).');
      return;
    }
    setCustomError('');

    const quote: QuoteAttachment = {
      quoteId: `QUOTE #CL-${Math.floor(400 + Math.random() * 599)}`,
      itemTitle: customTitle.trim(),
      dimensions: customDimensions.trim(),
      finish: customFinish.trim() || 'Maker recommended finish',
      budgetInr: Math.round(budgetNum),
      notes: customNotes.trim() || 'Please advise on lead time and studio schedule.',
      status: 'Pending Quote',
    };
    await handleSendMessage(
      activeArtisan.id,
      `Custom order request sent for ${customTitle.trim()}.`,
      'buyer',
      quote
    );
    setCustomTitle('');
    setCustomDimensions('');
    setCustomFinish('');
    setCustomNotes('');
    setShowCustomForm(false);
  };

  const handleChatWithMaker = (artisanId: string, productName?: string) => {
    setSelectedArtisanId(artisanId);
    setStudioTab('chat');
    if (productName) setDraftMessage(`Hi, I have a question about the ${productName}.`);
    document.getElementById('makers')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[var(--cl-bg)] text-[var(--cl-on-surface)]">
      {/* Top Bar (3-Zone Contract) */}
      <header className="sticky top-0 z-40 border-b border-[var(--cl-outline-variant)] bg-[var(--cl-bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#top"
            className="font-display text-2xl font-bold tracking-tight text-[var(--cl-on-surface)] whitespace-nowrap shrink-0"
          >
            CraftLoom
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-bold text-[var(--cl-on-surface-variant)]"
          >
            <a href="#catalog" className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--cl-primary)] hover:underline underline-offset-4">
              Catalog
            </a>
            <a
              href="#makers"
              onClick={() => setStudioTab('chat')}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--cl-primary)] hover:underline underline-offset-4"
            >
              Makers
            </a>
            <a
              href="#makers"
              onClick={() => setStudioTab('studio')}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--cl-primary)] hover:underline underline-offset-4"
            >
              Seller Studio
            </a>
            {currentUser ? (
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 text-[var(--cl-tertiary)] hover:underline underline-offset-4 cursor-pointer"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span>
                  {currentUser.name.split(' ')[0]} ({currentUser.role === 'seller' ? 'Seller' : 'Buyer'})
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 text-[var(--cl-primary)] hover:underline underline-offset-4 cursor-pointer"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign In</span>
              </button>
            )}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--cl-primary)] px-4 py-2 text-sm font-bold text-[var(--cl-on-primary)] whitespace-nowrap shrink-0 hover:bg-[var(--cl-primary-container)] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Cart</span>
              <span className="font-mono-tabular">({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section id="top" className="mx-auto max-w-[1280px] px-6 pt-8 pb-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] p-8 lg:col-span-6 lg:p-10">
              <div>
                <p className="text-xs font-bold tracking-wide text-[var(--cl-tertiary)]">
                  Handcrafted Marketplace · Buyer &amp; Seller Accounts · AI Reader Agent
                </p>
                <h1
                  className="mt-3 font-display text-[36px] font-bold leading-[1.12] tracking-[-0.015em] text-[var(--cl-on-surface)] sm:text-[44px]"
                  style={{ textWrap: 'balance' }}
                >
                  Handcrafted pieces, straight from the maker&apos;s bench
                </h1>
                <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[var(--cl-on-surface-variant)]">
                  Sign in as a Buyer to order small-batch crafts, join as a Product Seller to list
                  your handmade pieces, or ask our AI Product Reader Agent to summarize and read any
                  piece&apos;s description aloud.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#catalog"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--cl-primary)] px-5 py-2.5 text-sm font-bold text-[var(--cl-on-primary)] whitespace-nowrap shrink-0 hover:bg-[var(--cl-primary-container)]"
                >
                  <span>Browse Collection</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStudioTab('studio');
                      document.getElementById('makers')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-5 py-2.5 text-sm font-bold text-[var(--cl-on-surface)] whitespace-nowrap shrink-0 hover:bg-[var(--cl-surface-container)] cursor-pointer"
                  >
                    <Store className="h-4 w-4 text-[var(--cl-tertiary)]" aria-hidden="true" />
                    <span>{currentUser.role === 'seller' ? 'Open Seller Studio' : 'Message Makers'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuthModal('register', 'seller')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-5 py-2.5 text-sm font-bold text-[var(--cl-on-surface)] whitespace-nowrap shrink-0 hover:bg-[var(--cl-surface-container)] cursor-pointer"
                  >
                    <LogIn className="h-4 w-4 text-[var(--cl-tertiary)]" aria-hidden="true" />
                    <span>Sign In / Become a Seller</span>
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-container)] lg:col-span-6">
              <HeroStudioArtwork className="h-full min-h-[280px] w-full object-cover" />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STUDIO_GUARANTEES.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-5 py-4"
              >
                <p className="text-sm font-bold text-[var(--cl-on-surface)]">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--cl-on-surface-variant)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Catalog Section */}
        <section
          id="catalog"
          className="mx-auto max-w-[1280px] border-t border-[var(--cl-outline-variant)] px-6 py-12"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-[32px] font-semibold leading-tight text-[var(--cl-on-surface)]">
                Curated craft catalog
              </h2>
              <p className="mt-1 text-sm text-[var(--cl-on-surface-variant)]">
                Inspect any piece to let the AI Product Reader Agent summarize, answer questions, or
                read the craft description aloud.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--cl-primary)] bg-[var(--cl-surface-lowest)] px-3.5 py-2 text-xs font-bold text-[var(--cl-primary)] whitespace-nowrap shrink-0 hover:bg-[var(--cl-surface-container)] cursor-pointer md:hidden"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In</span>
                </button>
              )}

              <a
                href="/craftloom.html"
                download="craftloom.html"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3.5 py-2 text-xs font-bold text-[var(--cl-tertiary)] whitespace-nowrap shrink-0 hover:bg-[var(--cl-surface-container)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Offline HTML</span>
              </a>

              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3.5 py-2 text-xs font-bold text-[var(--cl-on-surface)] whitespace-nowrap shrink-0 hover:bg-[var(--cl-surface-container)] cursor-pointer"
              >
                {isDark ? (
                  <>
                    <Sun className="h-4 w-4 text-[var(--cl-primary)]" aria-hidden="true" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-[var(--cl-tertiary)]" aria-hidden="true" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-4 lg:flex-row lg:items-center lg:justify-between">
            <div role="tablist" aria-label="Filter crafts by category" className="flex flex-wrap items-center gap-1.5">
              {CRAFT_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--cl-primary)] text-[var(--cl-on-primary)]'
                        : 'bg-transparent text-[var(--cl-on-surface-variant)] hover:bg-[var(--cl-surface-container)] hover:text-[var(--cl-on-surface)]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative min-w-[230px]">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--cl-outline)]" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search piece, maker, or city..."
                  aria-label="Search craft catalog"
                  className="min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] py-2 pr-3 pl-9 text-sm text-[var(--cl-on-surface)] placeholder:text-[var(--cl-outline)] focus:border-[var(--cl-primary)] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-[var(--cl-on-surface-variant)] whitespace-nowrap shrink-0">
                <span>Sort</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="min-h-[40px] rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-xs font-bold text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </label>
            </div>
          </div>

          {storeLoading ? (
            <div className="mt-8 rounded-2xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] p-10 text-center text-sm text-[var(--cl-on-surface-variant)]">
              Loading handcrafted catalog...
            </div>
          ) : storeError ? (
            <div className="mt-8 rounded-2xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] p-10 text-center text-sm font-bold text-[var(--cl-error)]">
              {storeError}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] p-10 text-center">
              <p className="font-display text-2xl font-semibold text-[var(--cl-on-surface)]">
                No matching crafts found
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[var(--cl-primary)] px-4 py-2 text-xs font-bold text-[var(--cl-on-primary)] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const isAdded = justAddedId === product.id;
                const outOfStock = product.stock <= 0;
                return (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => openInspectProduct(product)}
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-[var(--cl-surface-container)] text-left cursor-pointer"
                    >
                      <CraftArtwork
                        artworkId={product.artworkId}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[var(--cl-on-surface-variant)]">
                          <span className="truncate">
                            {product.category} · {product.artisanName} · {product.studioCity}
                          </span>
                          <span
                            className={`shrink-0 font-bold ${
                              product.availability === 'Ready to Ship'
                                ? 'text-[var(--cl-success)]'
                                : 'text-[var(--cl-tertiary)]'
                            }`}
                          >
                            {product.availability}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openInspectProduct(product)}
                          className="mt-2 block text-left font-display text-[22px] font-semibold leading-snug text-[var(--cl-on-surface)] hover:text-[var(--cl-primary)] cursor-pointer"
                        >
                          {product.name}
                        </button>

                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--cl-on-surface-variant)]">
                          {product.description}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-[var(--cl-outline-variant)]/60 pt-4">
                        <div className="flex items-baseline justify-between">
                          <span className="font-mono-tabular text-lg font-bold text-[var(--cl-on-surface)]">
                            {formatInr(product.price)}
                          </span>
                          <span className="font-mono-tabular text-xs text-[var(--cl-on-surface-variant)]">
                            {outOfStock ? 'Out of stock' : `${product.stock} available`}
                          </span>
                        </div>

                        <div className="mt-3.5 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={outOfStock}
                            onClick={() => handleAddToCart(product)}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[var(--cl-primary)] px-3 py-2 text-xs font-bold text-[var(--cl-on-primary)] whitespace-nowrap hover:bg-[var(--cl-primary-container)] disabled:opacity-45 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isAdded ? 'Added' : 'Add to Cart'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openInspectProduct(product, true)}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-xs font-bold text-[var(--cl-tertiary)] whitespace-nowrap hover:bg-[var(--cl-surface-container)] cursor-pointer"
                          >
                            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>AI Read Piece</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleChatWithMaker(product.artisanId, product.name)}
                          className="mt-2 inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-lg text-xs font-bold text-[var(--cl-on-surface-variant)] hover:bg-[var(--cl-surface-low)] hover:text-[var(--cl-on-surface)] cursor-pointer"
                        >
                          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Chat with {product.artisanName}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Makers, Chat & Product Seller Studio Section */}
        <section
          id="makers"
          className="mx-auto max-w-[1280px] border-t border-[var(--cl-outline-variant)] px-6 py-12"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-[32px] font-semibold leading-tight text-[var(--cl-on-surface)]">
                Makers, custom requests &amp; seller studio
              </h2>
              <p className="mt-1 max-w-[66ch] text-sm text-[var(--cl-on-surface-variant)]">
                Chat with independent workshops, send bespoke custom orders, or sign in as a
                Product Seller to publish crafts for buyers to purchase.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Workspace view mode"
              className="inline-flex self-start rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-1 md:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={studioTab === 'chat'}
                onClick={() => setStudioTab('chat')}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  studioTab === 'chat'
                    ? 'bg-[var(--cl-primary)] text-[var(--cl-on-primary)]'
                    : 'text-[var(--cl-on-surface-variant)] hover:text-[var(--cl-on-surface)]'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buyer Chat &amp; Custom Order</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studioTab === 'studio'}
                onClick={() => setStudioTab('studio')}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  studioTab === 'studio'
                    ? 'bg-[var(--cl-tertiary)] text-[var(--cl-on-tertiary)]'
                    : 'text-[var(--cl-on-surface-variant)] hover:text-[var(--cl-on-surface)]'
                }`}
              >
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Seller Studio (List Products)</span>
              </button>
            </div>
          </div>

          {workspaceNotice && (
            <div className="mt-4 rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-container)] px-4 py-3 text-xs font-bold text-[var(--cl-on-surface)]">
              {workspaceNotice}
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <aside className="space-y-3 lg:col-span-4">
              <p className="text-xs font-bold text-[var(--cl-on-surface-variant)]">
                Verified Makers ({artisans.length})
              </p>
              {artisans.map((artisan) => {
                const isSelected = activeArtisan?.id === artisan.id;
                const threadCount = messages.filter((m) => m.artisanId === artisan.id).length;
                return (
                  <button
                    key={artisan.id}
                    type="button"
                    onClick={() => setSelectedArtisanId(artisan.id)}
                    className={`w-full rounded-xl border p-4 text-left cursor-pointer ${
                      isSelected
                        ? 'border-[var(--cl-primary)] bg-[var(--cl-surface-container)]'
                        : 'border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] hover:bg-[var(--cl-surface-low)]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={{ backgroundColor: artisan.accentBg }}
                        aria-hidden="true"
                      >
                        {artisan.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 truncate text-sm font-bold text-[var(--cl-on-surface)]">
                            <span className="truncate">{artisan.name}</span>
                            {artisan.verified && (
                              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--cl-tertiary)]" />
                            )}
                          </span>
                          <span className="font-mono-tabular shrink-0 text-[11px] font-medium text-[var(--cl-on-surface-variant)]">
                            {threadCount} msg
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[var(--cl-on-surface-variant)]">
                          {artisan.studioName} · {artisan.city}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="text-[var(--cl-on-surface-variant)]">
                            {artisan.craftFocus} · {artisan.yearsActive} yrs
                          </span>
                          <span
                            className={`font-mono-tabular font-bold ${
                              artisan.isOnline ? 'text-[var(--cl-success)]' : 'text-[var(--cl-on-surface-variant)]'
                            }`}
                          >
                            {artisan.isOnline ? `Online · ${artisan.responseTime}` : `Reply ${artisan.responseTime}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </aside>

            <div
              id="custom-order"
              className="flex flex-col rounded-2xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] lg:col-span-8"
            >
              {activeArtisan && (
                <>
                  <div className="flex flex-col gap-3 border-b border-[var(--cl-outline-variant)] p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-2xl font-semibold text-[var(--cl-on-surface)]">
                          {activeArtisan.studioName}
                        </h3>
                        <span className="text-xs font-bold text-[var(--cl-tertiary)]">Verified Studio</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--cl-on-surface-variant)]">
                        {activeArtisan.name} · {activeArtisan.city} · {activeArtisan.bio}
                      </p>
                    </div>

                    {studioTab === 'chat' && (
                      <button
                        type="button"
                        onClick={() => setShowCustomForm(!showCustomForm)}
                        className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-[var(--cl-tertiary)] bg-[var(--cl-surface-low)] px-3.5 py-2 text-xs font-bold text-[var(--cl-tertiary)] whitespace-nowrap shrink-0 hover:bg-[var(--cl-surface-container)] cursor-pointer sm:self-auto"
                      >
                        <ClipboardList className="h-4 w-4" aria-hidden="true" />
                        <span>{showCustomForm ? 'Hide Custom Form' : 'Send Custom Request'}</span>
                      </button>
                    )}
                  </div>

                  {studioTab === 'chat' ? (
                    <>
                      {showCustomForm && (
                        <form
                          onSubmit={handleCustomSubmit}
                          className="border-b border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[var(--cl-on-surface)]">
                              Custom Order Specification for {activeArtisan.name}
                            </p>
                            <span className="text-xs text-[var(--cl-on-surface-variant)]">Quote issued in ₹</span>
                          </div>

                          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                              Piece or Set Needed
                              <input
                                type="text"
                                value={customTitle}
                                onChange={(e) => setCustomTitle(e.target.value)}
                                placeholder="e.g., 6 Stoneware Pasta Bowls"
                                className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                              />
                            </label>
                            <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                              Dimensions / Capacity
                              <input
                                type="text"
                                value={customDimensions}
                                onChange={(e) => setCustomDimensions(e.target.value)}
                                placeholder="e.g., 22 cm diameter × 5 cm deep"
                                className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                              />
                            </label>
                            <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                              Preferred Glaze, Weave, or Finish
                              <input
                                type="text"
                                value={customFinish}
                                onChange={(e) => setCustomFinish(e.target.value)}
                                placeholder="e.g., Peacock ash glaze or matte terracotta"
                                className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                              />
                            </label>
                            <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                              Target Budget (₹)
                              <input
                                type="number"
                                min={500}
                                step={50}
                                value={customBudget}
                                onChange={(e) => setCustomBudget(e.target.value)}
                                className="font-mono-tabular mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                              />
                            </label>
                          </div>

                          <label className="mt-3 block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                            Additional Notes
                            <textarea
                              rows={2}
                              value={customNotes}
                              onChange={(e) => setCustomNotes(e.target.value)}
                              placeholder="Share deadline, monogramming, or delivery city..."
                              className="mt-1 w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                            />
                          </label>

                          {customError && <p className="mt-2 text-xs font-bold text-[var(--cl-error)]">{customError}</p>}

                          <div className="mt-3 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setShowCustomForm(false)}
                              className="min-h-[40px] rounded-lg border border-[var(--cl-outline-variant)] px-4 py-2 text-xs font-bold text-[var(--cl-on-surface-variant)] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="min-h-[40px] rounded-lg bg-[var(--cl-primary)] px-4 py-2 text-xs font-bold text-[var(--cl-on-primary)] cursor-pointer"
                            >
                              Submit Custom Request
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="flex-1 space-y-4 overflow-y-auto p-5 max-h-[380px]">
                        {threadMessages.map((msg) => {
                          const isBuyer = msg.sender === 'buyer';
                          return (
                            <div key={msg.id} className={`flex flex-col ${isBuyer ? 'items-end' : 'items-start'}`}>
                              <div
                                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                                  isBuyer
                                    ? 'bg-[var(--cl-primary)] text-[var(--cl-on-primary)]'
                                    : 'border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] text-[var(--cl-on-surface)]'
                                }`}
                              >
                                <p>{msg.text}</p>
                                {msg.quote && (
                                  <div className="mt-3 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] p-3 text-xs text-[var(--cl-on-surface)]">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-mono-tabular font-bold text-[var(--cl-tertiary)]">
                                        {msg.quote.quoteId}
                                      </span>
                                      <span
                                        className={`font-bold ${
                                          msg.quote.status === 'Confirmed'
                                            ? 'text-[var(--cl-success)]'
                                            : msg.quote.status === 'Quote Sent'
                                              ? 'text-[var(--cl-tertiary)]'
                                              : 'text-[var(--cl-warning)]'
                                        }`}
                                      >
                                        {msg.quote.status}
                                      </span>
                                    </div>
                                    <p className="mt-1.5 font-bold">{msg.quote.itemTitle}</p>
                                    <p className="mt-0.5 text-[var(--cl-on-surface-variant)]">
                                      {msg.quote.dimensions} · {msg.quote.finish}
                                    </p>
                                    <p className="font-mono-tabular mt-1.5 font-bold">
                                      Target Budget: {formatInr(msg.quote.budgetInr)}
                                      {msg.quote.quotedPriceInr !== undefined && (
                                        <span className="ml-3 text-[var(--cl-success)]">
                                          Studio Quote: {formatInr(msg.quote.quotedPriceInr)}
                                        </span>
                                      )}
                                    </p>
                                    {msg.quote.status === 'Quote Sent' && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateQuoteStatus(msg.id, 'Confirmed', msg.quote?.quotedPriceInr)
                                        }
                                        className="mt-2.5 inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[var(--cl-success)] px-3 py-1 text-xs font-bold text-[var(--cl-on-success)] cursor-pointer"
                                      >
                                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Accept &amp; Confirm Custom Order</span>
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                              <span className="font-mono-tabular mt-1 text-[11px] text-[var(--cl-on-surface-variant)]">
                                {isBuyer ? msg.senderName || 'Buyer' : activeArtisan.name} · {msg.timestamp}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="border-t border-[var(--cl-outline-variant)] p-4">
                        {!currentUser && (
                          <p className="mb-2.5 text-xs text-[var(--cl-on-surface-variant)]">
                            <button
                              type="button"
                              onClick={() => openAuthModal('login', 'buyer')}
                              className="font-bold text-[var(--cl-primary)] underline cursor-pointer"
                            >
                              Sign in
                            </button>{' '}
                            to message {activeArtisan.name} or request a custom order.
                          </p>
                        )}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const trimmed = draftMessage.trim();
                            if (!trimmed) return;
                            void handleSendMessage(activeArtisan.id, trimmed, 'buyer');
                            setDraftMessage('');
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={draftMessage}
                            onChange={(e) => setDraftMessage(e.target.value)}
                            placeholder={`Message ${activeArtisan.name} directly...`}
                            aria-label={`Message ${activeArtisan.name}`}
                            className="min-h-[44px] flex-1 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3.5 py-2 text-sm text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--cl-primary)] px-4 py-2 text-sm font-bold text-[var(--cl-on-primary)] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Send className="h-4 w-4" aria-hidden="true" />
                            <span>Send</span>
                          </button>
                        </form>
                      </div>
                    </>
                  ) : (
                    /* Seller Studio Tab */
                    <div className="space-y-6 p-5">
                      {currentUser?.role !== 'seller' ? (
                        <div className="rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-6">
                          <h4 className="font-display text-2xl font-semibold text-[var(--cl-on-surface)]">
                            Sign in as a Product Seller to list crafts for buying
                          </h4>
                          <p className="mt-1.5 text-sm text-[var(--cl-on-surface-variant)]">
                            Create a free Seller account with your studio name and city to publish new
                            handcrafted products to the catalog, manage stock, and quote custom
                            orders.
                          </p>
                          <div className="mt-4 flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => openAuthModal('register', 'seller')}
                              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--cl-tertiary)] px-4 py-2 text-xs font-bold text-[var(--cl-on-tertiary)] cursor-pointer"
                            >
                              <Store className="h-4 w-4" aria-hidden="true" />
                              <span>Create Seller Account</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openAuthModal('login', 'seller')}
                              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-4 py-2 text-xs font-bold text-[var(--cl-on-surface)] cursor-pointer"
                            >
                              <LogIn className="h-4 w-4" aria-hidden="true" />
                              <span>Sign In to Existing Account</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* Publish New Product for Buying */}
                          <form
                            onSubmit={handlePublishSellerProduct}
                            className="rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h4 className="text-sm font-bold text-[var(--cl-on-surface)]">
                                  List a New Handcrafted Product for Buying
                                </h4>
                                <p className="text-xs text-[var(--cl-on-surface-variant)]">
                                  Publishing as {currentUser.name} · {currentUser.studioName} ({currentUser.city})
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Craft Name
                                <input
                                  type="text"
                                  required
                                  value={newProdName}
                                  onChange={(e) => setNewProdName(e.target.value)}
                                  placeholder="e.g., Hand-Carved Cedar Spice Box"
                                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                                />
                              </label>

                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Category
                                <select
                                  value={newProdCategory}
                                  onChange={(e) =>
                                    setNewProdCategory(e.target.value as Exclude<CraftCategory, 'All'>)
                                  }
                                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                                >
                                  {CRAFT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                              </label>

                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Price (₹ INR)
                                <input
                                  type="number"
                                  required
                                  min={100}
                                  value={newProdPrice}
                                  onChange={(e) => setNewProdPrice(e.target.value)}
                                  className="font-mono-tabular mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)]"
                                />
                              </label>

                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Initial Stock
                                <input
                                  type="number"
                                  required
                                  min={1}
                                  max={500}
                                  value={newProdStock}
                                  onChange={(e) => setNewProdStock(e.target.value)}
                                  className="font-mono-tabular mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)]"
                                />
                              </label>

                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Dimensions
                                <input
                                  type="text"
                                  value={newProdDimensions}
                                  onChange={(e) => setNewProdDimensions(e.target.value)}
                                  placeholder="e.g., 18 cm × 18 cm × 7 cm"
                                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)]"
                                />
                              </label>

                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Materials
                                <input
                                  type="text"
                                  value={newProdMaterials}
                                  onChange={(e) => setNewProdMaterials(e.target.value)}
                                  placeholder="e.g., Seasoned cedarwood, brass latch"
                                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)]"
                                />
                              </label>

                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Studio Illustration Style
                                <select
                                  value={newProdArtwork}
                                  onChange={(e) => setNewProdArtwork(e.target.value as ArtworkId)}
                                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)]"
                                >
                                  {ARTWORK_OPTIONS.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </label>

                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Primary Finish / Variant Label
                                <input
                                  type="text"
                                  value={newProdVariant}
                                  onChange={(e) => setNewProdVariant(e.target.value)}
                                  placeholder="e.g., Natural Beeswax Finish"
                                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)]"
                                />
                              </label>
                            </div>

                            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Dispatch / Lead Time
                                <input
                                  type="text"
                                  value={newProdLeadTime}
                                  onChange={(e) => setNewProdLeadTime(e.target.value)}
                                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)]"
                                />
                              </label>
                              <label className="block text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                Care Instructions
                                <input
                                  type="text"
                                  value={newProdCare}
                                  onChange={(e) => setNewProdCare(e.target.value)}
                                  placeholder="e.g., Wipe with dry cotton cloth"
                                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm font-normal text-[var(--cl-on-surface)]"
                                />
                              </label>
                            </div>

                            <div className="mt-3">
                              <div className="flex items-center justify-between gap-2">
                                <label className="text-xs font-bold text-[var(--cl-on-surface-variant)]">
                                  Product Description (read by the AI Product Reader)
                                </label>
                                <button
                                  type="button"
                                  disabled={polishLoading}
                                  onClick={() => void handleAiPolishSellerDescription()}
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--cl-tertiary)] hover:underline cursor-pointer disabled:opacity-50"
                                >
                                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{polishLoading ? 'Polishing...' : 'Polish with AI'}</span>
                                </button>
                              </div>
                              <textarea
                                rows={3}
                                required
                                value={newProdDesc}
                                onChange={(e) => setNewProdDesc(e.target.value)}
                                placeholder="Describe the crafting technique, finish, and everyday use..."
                                className="mt-1 w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-sm text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                              />
                            </div>

                            {newProdError && (
                              <p className="mt-2 text-xs font-bold text-[var(--cl-error)]">{newProdError}</p>
                            )}

                            <div className="mt-4 flex justify-end">
                              <button
                                type="submit"
                                disabled={newProdLoading}
                                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--cl-primary)] px-5 py-2 text-xs font-bold text-[var(--cl-on-primary)] hover:bg-[var(--cl-primary-container)] disabled:opacity-50 cursor-pointer"
                              >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                                <span>{newProdLoading ? 'Publishing...' : 'Publish Craft for Buyers'}</span>
                              </button>
                            </div>
                          </form>
                        </>
                      )}

                      {/* Incoming Custom Requests & Quotes */}
                      <div>
                        <h4 className="text-sm font-bold text-[var(--cl-on-surface)]">
                          Incoming Custom Requests &amp; Quotes ({activeArtisan.studioName})
                        </h4>
                        {quoteMessages.length === 0 ? (
                          <p className="mt-2 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-4 text-xs text-[var(--cl-on-surface-variant)]">
                            No custom quote requests for {activeArtisan.studioName} yet.
                          </p>
                        ) : (
                          <div className="mt-3 space-y-3">
                            {quoteMessages.map((qm) => {
                              if (!qm.quote) return null;
                              const quoteVal = quotePriceInputs[qm.id] ?? String(qm.quote.budgetInr);
                              return (
                                <div
                                  key={qm.id}
                                  className="rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-4"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-mono-tabular text-xs font-bold text-[var(--cl-tertiary)]">
                                      {qm.quote.quoteId} · {qm.quote.itemTitle}
                                    </span>
                                    <span className="text-xs font-bold">{qm.quote.status}</span>
                                  </div>
                                  <p className="mt-1 text-xs text-[var(--cl-on-surface-variant)]">
                                    {qm.quote.dimensions} · {qm.quote.finish} · {qm.quote.notes}
                                  </p>
                                  <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <label className="flex items-center gap-1.5 text-xs font-bold text-[var(--cl-on-surface)]">
                                      <span>Quote (₹)</span>
                                      <input
                                        type="number"
                                        min={500}
                                        step={50}
                                        value={quoteVal}
                                        onChange={(e) =>
                                          setQuotePriceInputs((prev) => ({
                                            ...prev,
                                            [qm.id]: e.target.value,
                                          }))
                                        }
                                        className="font-mono-tabular min-h-[36px] w-28 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-2.5 py-1 text-xs text-[var(--cl-on-surface)]"
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleUpdateQuoteStatus(
                                          qm.id,
                                          'Quote Sent',
                                          Number(quoteVal) || qm.quote?.budgetInr
                                        )
                                      }
                                      className="min-h-[36px] rounded-lg bg-[var(--cl-tertiary)] px-3 py-1.5 text-xs font-bold text-[var(--cl-on-tertiary)] cursor-pointer"
                                    >
                                      Send Quote
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleUpdateQuoteStatus(
                                          qm.id,
                                          'Confirmed',
                                          Number(quoteVal) || qm.quote?.budgetInr
                                        )
                                      }
                                      className="min-h-[36px] rounded-lg bg-[var(--cl-success)] px-3 py-1.5 text-xs font-bold text-[var(--cl-on-success)] cursor-pointer"
                                    >
                                      Mark Confirmed
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {currentUser?.role === 'seller' && (
                        <div>
                          <h4 className="text-sm font-bold text-[var(--cl-on-surface)]">
                            Reply as {activeArtisan.name}
                          </h4>
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const trimmed = studioReply.trim();
                              if (!trimmed) return;
                              void handleSendMessage(activeArtisan.id, trimmed, 'artisan');
                              setStudioReply('');
                            }}
                            className="mt-2 flex gap-2"
                          >
                            <input
                              type="text"
                              value={studioReply}
                              onChange={(e) => setStudioReply(e.target.value)}
                              placeholder={`Post a studio update or buyer reply...`}
                              className="min-h-[42px] flex-1 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3.5 py-2 text-sm text-[var(--cl-on-surface)]"
                            />
                            <button
                              type="submit"
                              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--cl-tertiary)] px-4 py-2 text-xs font-bold text-[var(--cl-on-tertiary)] whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Send className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Reply as Maker</span>
                            </button>
                          </form>
                        </div>
                      )}

                      <div>
                        <h4 className="text-sm font-bold text-[var(--cl-on-surface)]">
                          Studio Inventory ({activeArtisan.studioName})
                        </h4>
                        {studioProducts.length === 0 ? (
                          <p className="mt-2 text-xs text-[var(--cl-on-surface-variant)]">
                            No pieces published under this studio yet.
                          </p>
                        ) : (
                          <div className="mt-2 overflow-x-auto rounded-xl border border-[var(--cl-outline-variant)]">
                            <table className="w-full text-left text-xs">
                              <thead className="border-b border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] text-[var(--cl-on-surface-variant)]">
                                <tr>
                                  <th className="px-4 py-2.5 font-bold">SKU</th>
                                  <th className="px-4 py-2.5 font-bold">Piece</th>
                                  <th className="px-4 py-2.5 font-bold">Price</th>
                                  <th className="px-4 py-2.5 font-bold">Stock</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--cl-outline-variant)]/60">
                                {studioProducts.map((item) => (
                                  <tr key={item.id}>
                                    <td className="font-mono-tabular px-4 py-3 text-[var(--cl-on-surface-variant)]">
                                      {item.sku}
                                    </td>
                                    <td className="px-4 py-3 font-bold text-[var(--cl-on-surface)]">
                                      {item.name}
                                    </td>
                                    <td className="font-mono-tabular px-4 py-3">
                                      {formatInr(item.price)}
                                    </td>
                                    <td className="px-4 py-3">
                                      <div className="inline-flex items-center gap-2">
                                        <button
                                          type="button"
                                          aria-label={`Decrease stock for ${item.name}`}
                                          onClick={() => void handleAdjustStock(item.id, -1)}
                                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] cursor-pointer"
                                        >
                                          <Minus className="h-3 w-3" />
                                        </button>
                                        <span className="font-mono-tabular w-6 text-center font-bold">
                                          {item.stock}
                                        </span>
                                        <button
                                          type="button"
                                          aria-label={`Increase stock for ${item.name}`}
                                          onClick={() => void handleAdjustStock(item.id, 1)}
                                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] cursor-pointer"
                                        >
                                          <Plus className="h-3 w-3" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-2xl font-bold text-[var(--cl-on-surface)]">CraftLoom</p>
            <p className="mt-1 text-xs text-[var(--cl-on-surface-variant)]">
              Handcrafted goods, buyer &amp; seller accounts, and AI product narration · Prices in ₹
              INR · Free shipping above ₹3,000.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs font-bold text-[var(--cl-on-surface-variant)]">
            <a href="#top" className="hover:text-[var(--cl-primary)]">
              Overview
            </a>
            <a href="#catalog" className="hover:text-[var(--cl-primary)]">
              Catalog
            </a>
            <a href="#makers" onClick={() => setStudioTab('chat')} className="hover:text-[var(--cl-primary)]">
              Makers &amp; Chat
            </a>
            <a href="#makers" onClick={() => setStudioTab('studio')} className="hover:text-[var(--cl-primary)]">
              Seller Studio
            </a>
          </nav>
        </div>
      </footer>

      {/* Product Detail + AI Product Reader Agent Modal */}
      {inspectedProduct && activeVariant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
          onClick={closeInspectProduct}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeInspectProduct}
              aria-label="Close product details"
              className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] text-[var(--cl-on-surface)] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="flex flex-col justify-between bg-[var(--cl-surface-container)] p-6 md:col-span-5">
                <CraftArtwork artworkId={inspectedProduct.artworkId} className="w-full rounded-xl" />

                {/* AI Product Description Reader Agent Box */}
                <div className="mt-5 rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--cl-tertiary)]">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                      <span>AI Product Reader Agent</span>
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={aiReaderLoading}
                      onClick={() => void handleAiReadProduct(inspectedProduct, 'summary')}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cl-tertiary)] px-3 py-1.5 text-xs font-bold text-[var(--cl-on-tertiary)] cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{aiReaderLoading ? 'Reading...' : 'Summarize Craft'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={aiSpeakLoading}
                      onClick={() => void handleAiSpeakProduct(inspectedProduct)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cl-primary)] bg-[var(--cl-surface-low)] px-3 py-1.5 text-xs font-bold text-[var(--cl-primary)] cursor-pointer disabled:opacity-50"
                    >
                      {isSpeaking ? (
                        <>
                          <Square className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Stop Voice</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{aiSpeakLoading ? 'Loading Voice...' : 'Read Aloud'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {aiReaderError && (
                    <p className="mt-2.5 text-xs font-bold text-[var(--cl-error)]">{aiReaderError}</p>
                  )}

                  {aiReaderSummary && (
                    <div className="mt-3 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-3 text-xs leading-relaxed text-[var(--cl-on-surface)]">
                      {aiReaderSummary}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!aiQuestion.trim()) return;
                      void handleAiReadProduct(inspectedProduct, 'qa', aiQuestion);
                    }}
                    className="mt-3 flex gap-1.5"
                  >
                    <input
                      type="text"
                      value={aiQuestion}
                      onChange={(e) => setAiQuestion(e.target.value)}
                      placeholder="Ask AI about materials, care..."
                      aria-label="Ask AI about this product"
                      className="min-h-[36px] flex-1 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-2.5 py-1 text-xs text-[var(--cl-on-surface)] focus:border-[var(--cl-tertiary)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={aiReaderLoading}
                      className="min-h-[36px] rounded-lg bg-[var(--cl-primary)] px-3 py-1 text-xs font-bold text-[var(--cl-on-primary)] cursor-pointer disabled:opacity-50"
                    >
                      Ask
                    </button>
                  </form>
                </div>
              </div>

              <div className="flex flex-col justify-between p-6 md:col-span-7 md:p-8">
                <div>
                  <p className="text-xs font-bold text-[var(--cl-on-surface-variant)]">
                    {inspectedProduct.category} · {inspectedProduct.artisanName} · {inspectedProduct.studioCity}
                  </p>
                  <h3 id="pdp-title" className="mt-2 font-display text-3xl font-bold leading-tight text-[var(--cl-on-surface)]">
                    {inspectedProduct.name}
                  </h3>
                  <div className="mt-3 flex items-baseline gap-3">
                    <span className="font-mono-tabular text-2xl font-bold text-[var(--cl-primary)]">
                      {formatInr(inspectedProduct.price + activeVariant.priceDelta)}
                    </span>
                    <span className="font-mono-tabular text-xs text-[var(--cl-on-surface-variant)]">
                      SKU {inspectedProduct.sku} · {inspectedProduct.leadTime}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--cl-on-surface-variant)]">
                    {inspectedProduct.description}
                  </p>

                  <div className="mt-5">
                    <p className="text-xs font-bold text-[var(--cl-on-surface)]">
                      Finish / Variant: {activeVariant.label}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {inspectedProduct.variants.map((variant) => {
                        const selected = variant.id === activeVariant.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => setSelectedVariantId(variant.id)}
                            className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                              selected
                                ? 'border-[var(--cl-primary)] bg-[var(--cl-surface-container)] text-[var(--cl-on-surface)]'
                                : 'border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] text-[var(--cl-on-surface-variant)]'
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/15"
                              style={{ backgroundColor: variant.swatchHex }}
                              aria-hidden="true"
                            />
                            <span>{variant.label}</span>
                            {variant.priceDelta > 0 && (
                              <span className="font-mono-tabular text-[11px]">
                                +{formatInr(variant.priceDelta)}
                              </span>
                            )}
                            {selected && <Check className="h-3.5 w-3.5 text-[var(--cl-primary)]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <dl className="mt-5 space-y-2 border-t border-[var(--cl-outline-variant)]/70 pt-4 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="font-bold text-[var(--cl-on-surface-variant)]">Dimensions</dt>
                      <dd className="text-right text-[var(--cl-on-surface)]">{inspectedProduct.dimensions}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-bold text-[var(--cl-on-surface-variant)]">Materials</dt>
                      <dd className="text-right text-[var(--cl-on-surface)]">{inspectedProduct.materials}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-bold text-[var(--cl-on-surface-variant)]">Care</dt>
                      <dd className="text-right text-[var(--cl-on-surface)]">{inspectedProduct.careNote}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    disabled={inspectedProduct.stock <= 0}
                    onClick={() => {
                      handleAddToCart(inspectedProduct, activeVariant);
                      closeInspectProduct();
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--cl-primary)] px-4 py-2.5 text-sm font-bold text-[var(--cl-on-primary)] cursor-pointer disabled:opacity-45"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Add to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const aid = inspectedProduct.artisanId;
                      const pname = inspectedProduct.name;
                      closeInspectProduct();
                      handleChatWithMaker(aid, pname);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-4 py-2.5 text-sm font-bold text-[var(--cl-tertiary)] cursor-pointer"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>Ask {inspectedProduct.artisanName.split(' ')[0]}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Login / Registration Modal */}
      {isAuthModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          onClick={() => setIsAuthModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(false)}
              aria-label="Close sign in dialog"
              className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 id="auth-modal-title" className="font-display text-3xl font-bold text-[var(--cl-on-surface)]">
              {authMode === 'login' ? 'Sign in to CraftLoom' : 'Create your CraftLoom account'}
            </h2>
            <p className="mt-1 text-xs text-[var(--cl-on-surface-variant)]">
              {authMode === 'login'
                ? 'Access your Buyer orders or your Product Seller workshop.'
                : 'Choose Buyer to shop & order, or Product Seller to list handcrafted items.'}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`min-h-[36px] rounded-md text-xs font-bold cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-[var(--cl-primary)] text-[var(--cl-on-primary)]'
                    : 'text-[var(--cl-on-surface-variant)]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`min-h-[36px] rounded-md text-xs font-bold cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-[var(--cl-primary)] text-[var(--cl-on-primary)]'
                    : 'text-[var(--cl-on-surface-variant)]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
              {authMode === 'register' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAuthRole('buyer')}
                      className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
                        authRole === 'buyer'
                          ? 'border-[var(--cl-primary)] bg-[var(--cl-surface-container)] text-[var(--cl-on-surface)]'
                          : 'border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] text-[var(--cl-on-surface-variant)]'
                      }`}
                    >
                      Buyer (Shop)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthRole('seller')}
                      className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
                        authRole === 'seller'
                          ? 'border-[var(--cl-tertiary)] bg-[var(--cl-surface-container)] text-[var(--cl-tertiary)]'
                          : 'border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] text-[var(--cl-on-surface-variant)]'
                      }`}
                    >
                      Product Seller
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Full Name"
                    aria-label="Full Name"
                    className="min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-sm text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
                  />

                  {authRole === 'seller' && (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={authStudioName}
                        onChange={(e) => setAuthStudioName(e.target.value)}
                        placeholder="Studio Name"
                        aria-label="Studio Name"
                        className="min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-sm text-[var(--cl-on-surface)]"
                      />
                      <input
                        type="text"
                        value={authCity}
                        onChange={(e) => setAuthCity(e.target.value)}
                        placeholder="City (e.g. Jaipur)"
                        aria-label="Studio City"
                        className="min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-sm text-[var(--cl-on-surface)]"
                      />
                    </div>
                  )}
                </>
              )}

              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Email address"
                className="min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-sm text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
              />

              <input
                type="password"
                required
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                aria-label="Password"
                className="min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-sm text-[var(--cl-on-surface)] focus:border-[var(--cl-primary)] focus:outline-none"
              />

              {authError && <p className="text-xs font-bold text-[var(--cl-error)]">{authError}</p>}

              <button
                type="submit"
                disabled={authLoading}
                className="min-h-[44px] w-full rounded-lg bg-[var(--cl-primary)] px-4 py-2.5 text-sm font-bold text-[var(--cl-on-primary)] hover:bg-[var(--cl-primary-container)] cursor-pointer disabled:opacity-50"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                    ? 'Sign In'
                    : authRole === 'seller'
                      ? 'Create Seller Account'
                      : 'Create Buyer Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Account & Order History Modal */}
      {isAccountModalOpen && currentUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-modal-title"
          onClick={() => setIsAccountModalOpen(false)}
        >
          <div
            className="relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsAccountModalOpen(false)}
              aria-label="Close account details"
              className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 id="account-modal-title" className="font-display text-3xl font-bold text-[var(--cl-on-surface)]">
              {currentUser.name}
            </h2>
            <p className="mt-1 text-xs text-[var(--cl-on-surface-variant)]">
              {currentUser.email} · {currentUser.role === 'seller' ? `Product Seller (${currentUser.studioName})` : 'Buyer Account'}
            </p>

            <div className="mt-5 border-t border-[var(--cl-outline-variant)] pt-4">
              <h3 className="text-sm font-bold text-[var(--cl-on-surface)]">
                Your Placed Orders ({orderHistory.length})
              </h3>
              {orderHistory.length === 0 ? (
                <p className="mt-2 text-xs text-[var(--cl-on-surface-variant)]">
                  No orders placed yet. Add handcrafted items to your cart to place an order.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {orderHistory.map((ord) => (
                    <div
                      key={ord.orderId}
                      className="rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className="font-mono-tabular text-[var(--cl-success)]">{ord.orderId}</span>
                        <span className="font-mono-tabular">{formatInr(ord.total)}</span>
                      </div>
                      <p className="mt-1 text-[var(--cl-on-surface-variant)]">
                        {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                      </p>
                      <p className="mt-1 text-[var(--cl-on-surface-variant)]">
                        {ord.paymentMethod} · PIN {ord.pinCode} · {ord.createdAt}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-4 py-2 text-xs font-bold text-[var(--cl-error)] cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Drawer */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          onClick={() => setIsCartOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col border-l border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--cl-outline-variant)] px-6 py-4">
              <h2 id="cart-drawer-title" className="font-display text-2xl font-bold text-[var(--cl-on-surface)]">
                {lastOrder ? 'Order Confirmation' : 'Your Craft Cart'}
              </h2>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] text-[var(--cl-on-surface)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {lastOrder ? (
                <div className="space-y-5">
                  <div className="rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-5">
                    <div className="flex items-center gap-2 text-[var(--cl-success)]">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      <span className="text-sm font-bold">
                        Order <span className="font-mono-tabular">{lastOrder.orderId}</span> Confirmed — Preparing Shipment
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--cl-on-surface-variant)]">
                      Sent directly to the maker workshop(s). Delivery to{' '}
                      <strong className="text-[var(--cl-on-surface)]">{lastOrder.customerName}</strong> ({lastOrder.pinCode}) via {lastOrder.paymentMethod}.
                    </p>
                  </div>

                  <div className="space-y-3 rounded-xl border border-[var(--cl-outline-variant)] p-4">
                    <p className="text-xs font-bold text-[var(--cl-on-surface-variant)]">
                      Receipt Summary · {lastOrder.createdAt}
                    </p>
                    {lastOrder.items.map((item) => (
                      <div key={`${item.productId}-${item.variantId}`} className="flex items-center justify-between gap-3 text-xs">
                        <span className="text-[var(--cl-on-surface)]">
                          {item.quantity} × {item.name} ({item.variantLabel})
                        </span>
                        <span className="font-mono-tabular shrink-0 font-bold">
                          {formatInr(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="space-y-1 border-t border-[var(--cl-outline-variant)] pt-3 text-xs">
                      <div className="flex justify-between text-[var(--cl-on-surface-variant)]">
                        <span>Shipping</span>
                        <span className="font-mono-tabular">
                          {lastOrder.shippingFee === 0 ? 'Free' : formatInr(lastOrder.shippingFee)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-[var(--cl-on-surface)]">
                        <span>Total Paid / Due</span>
                        <span className="font-mono-tabular">{formatInr(lastOrder.total)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setLastOrder(null);
                      setIsCartOpen(false);
                    }}
                    className="min-h-[44px] w-full rounded-lg bg-[var(--cl-primary)] px-4 py-2.5 text-sm font-bold text-[var(--cl-on-primary)] cursor-pointer"
                  >
                    Continue Browsing Crafts
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-display text-2xl font-semibold text-[var(--cl-on-surface)]">
                    Your cart is empty
                  </p>
                  <p className="mt-1.5 text-sm text-[var(--cl-on-surface-variant)]">
                    Add handcrafted pieces from the catalog to begin checkout.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-5 min-h-[42px] rounded-lg bg-[var(--cl-primary)] px-5 py-2 text-xs font-bold text-[var(--cl-on-primary)] cursor-pointer"
                  >
                    Explore Catalog
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-4 py-2.5 text-xs text-[var(--cl-on-surface-variant)]">
                    {amountToFreeShipping === 0 ? (
                      <span className="font-bold text-[var(--cl-success)]">
                        Free insured shipping unlocked on this order.
                      </span>
                    ) : (
                      <span>
                        Add <strong className="font-mono-tabular text-[var(--cl-on-surface)]">{formatInr(amountToFreeShipping)}</strong> more for free insured shipping (orders above ₹3,000).
                      </span>
                    )}
                  </div>

                  <ul className="space-y-3">
                    {cart.map((item) => (
                      <li
                        key={`${item.productId}-${item.variantId}`}
                        className="flex gap-3 rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-3"
                      >
                        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[var(--cl-surface-container)]">
                          <CraftArtwork artworkId={item.artworkId} className="h-full w-full object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-bold text-[var(--cl-on-surface)]">{item.name}</p>
                            <button
                              type="button"
                              onClick={() => handleRemoveCartItem(item.productId, item.variantId)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[var(--cl-on-surface-variant)] hover:text-[var(--cl-error)] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-xs text-[var(--cl-on-surface-variant)]">
                            {item.variantLabel} · {item.artisanName}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] p-0.5">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${item.name}`}
                                onClick={() => handleUpdateCartQuantity(item.productId, item.variantId, -1)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="font-mono-tabular w-5 text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${item.name}`}
                                onClick={() => handleUpdateCartQuantity(item.productId, item.variantId, 1)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-mono-tabular text-sm font-bold text-[var(--cl-on-surface)]">
                              {formatInr(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {!currentUser ? (
                    <div className="rounded-xl border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] p-4">
                      <p className="text-sm font-bold text-[var(--cl-on-surface)]">
                        Sign in to complete your purchase
                      </p>
                      <p className="mt-1 text-xs text-[var(--cl-on-surface-variant)]">
                        Your cart items stay saved. Sign in or create a Buyer account to confirm
                        delivery details and place the order.
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => openAuthModal('login', 'buyer')}
                          className="min-h-[40px] flex-1 rounded-lg bg-[var(--cl-primary)] px-3 py-2 text-xs font-bold text-[var(--cl-on-primary)] cursor-pointer"
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => openAuthModal('register', 'buyer')}
                          className="min-h-[40px] flex-1 rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-lowest)] px-3 py-2 text-xs font-bold text-[var(--cl-on-surface)] cursor-pointer"
                        >
                          Create Buyer Account
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleCheckout} className="space-y-3 border-t border-[var(--cl-outline-variant)] pt-5">
                      <p className="text-sm font-bold text-[var(--cl-on-surface)]">
                        Delivery &amp; Payment Details ({currentUser.name})
                      </p>

                      <div className="grid grid-cols-2 gap-2">
                        {(['UPI / Card', 'Cash on Delivery'] as PaymentMethod[]).map((method) => (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
                              paymentMethod === method
                                ? 'border-[var(--cl-primary)] bg-[var(--cl-surface-container)] text-[var(--cl-on-surface)]'
                                : 'border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] text-[var(--cl-on-surface-variant)]'
                            }`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Full Name"
                        aria-label="Full Name"
                        className="min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-sm text-[var(--cl-on-surface)]"
                      />

                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Phone (+91)"
                          aria-label="Phone Number"
                          className="font-mono-tabular min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-sm text-[var(--cl-on-surface)]"
                        />
                        <input
                          type="text"
                          maxLength={6}
                          value={pinCode}
                          onChange={(e) => setPinCode(e.target.value)}
                          placeholder="PIN Code (6 digits)"
                          aria-label="PIN Code"
                          className="font-mono-tabular min-h-[40px] w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-sm text-[var(--cl-on-surface)]"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Street address, landmark, and city"
                        aria-label="Delivery Address"
                        className="w-full rounded-lg border border-[var(--cl-outline-variant)] bg-[var(--cl-surface-low)] px-3 py-2 text-sm text-[var(--cl-on-surface)]"
                      />

                      {checkoutError && <p className="text-xs font-bold text-[var(--cl-error)]">{checkoutError}</p>}

                      <div className="space-y-1.5 border-t border-[var(--cl-outline-variant)] pt-3 text-xs">
                        <div className="flex justify-between text-[var(--cl-on-surface-variant)]">
                          <span>Subtotal</span>
                          <span className="font-mono-tabular">{formatInr(subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-[var(--cl-on-surface-variant)]">
                          <span>Insured Packaging &amp; Shipping</span>
                          <span className="font-mono-tabular">{shippingFee === 0 ? 'Free' : formatInr(shippingFee)}</span>
                        </div>
                        <div className="flex justify-between text-base font-bold text-[var(--cl-on-surface)]">
                          <span>Total</span>
                          <span className="font-mono-tabular">{formatInr(total)}</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={checkoutLoading}
                        className="min-h-[44px] w-full rounded-lg bg-[var(--cl-primary)] px-4 py-2.5 text-sm font-bold text-[var(--cl-on-primary)] cursor-pointer disabled:opacity-50"
                      >
                        {checkoutLoading ? 'Confirming Order...' : `Confirm Order · ${formatInr(total)}`}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
