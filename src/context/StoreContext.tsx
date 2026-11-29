import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/initialData';
import {
  auth,
  customerGoogleProvider,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  verifyFirestoreConnection,
} from '../firebase';
import {
  Category,
  ChatLog,
  ChatLogType,
  Language,
  Product,
  QuoteRequest,
  QuoteRequestStatus,
  RouteView,
  StoreSettings,
  UserInput,
  UserInputType,
} from '../types';
import {
  sanitizeCategoryPayload,
  sanitizeChatLogPayload,
  sanitizeId,
  sanitizeProductPayload,
  sanitizeQuotePayload,
  sanitizeSettingsPayload,
  sanitizeUserInputPayload,
} from '../utils/firestoreSanitize';

interface SubmitQuoteInput {
  customerName: string;
  phone: string;
  category: string;
  notes: string;
}

interface LogChatInput {
  type: ChatLogType;
  customerName?: string;
  customerPhone?: string;
  customerMessage: string;
  productName?: string;
  selectedSize?: string;
  quantity?: string;
  page?: string;
}

interface LogUserInputArgs {
  inputType: UserInputType;
  value: string;
  page?: string;
  metadata?: string;
}

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  quoteRequests: QuoteRequest[];
  chatLogs: ChatLog[];
  userInputs: UserInput[];
  language: Language;
  route: RouteView;
  selectedProductId: string;
  selectedCategory: string;
  searchQuery: string;
  badgeFilter: 'All' | 'Popular' | 'Best Seller' | 'New';
  isAdminAuthenticated: boolean;
  isFirebaseAdminConnected: boolean;
  firebaseAdminEmail: string | null;
  currentUser: {
    uid: string;
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
    emailVerified: boolean;
  } | null;
  firestoreSynced: boolean;
  firestoreConnected: boolean;
  firestoreConnectionError: string | null;
  recheckFirestoreConnection: () => Promise<boolean>;
  adminLogin: (email: string, password: string) => Promise<boolean>;
  adminLogout: () => void;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logoutUser: () => Promise<void>;
  connectFirebaseAdminGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signOutFirebaseAdmin: () => Promise<void>;
  syncCatalogToFirestore: () => Promise<void>;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  navigate: (view: RouteView, options?: { productId?: string; category?: string }) => void;
  setSelectedCategory: (cat: string) => void;
  setSearchQuery: (q: string) => void;
  setBadgeFilter: (badge: 'All' | 'Popular' | 'Best Seller' | 'New') => void;
  addOrUpdateProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCategory: (name: string, icon?: string) => Promise<void>;
  moveCategory: (index: number, direction: 'up' | 'down') => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  updateSettings: (next: StoreSettings) => Promise<void>;
  resetStoreData: () => Promise<void>;
  submitQuoteRequest: (input: SubmitQuoteInput) => Promise<string>;
  logChatInteraction: (input: LogChatInput) => Promise<void>;
  logUserInput: (input: LogUserInputArgs) => Promise<void>;
  updateQuoteStatus: (id: string, status: QuoteRequestStatus) => Promise<void>;
  deleteQuoteRequest: (id: string) => Promise<void>;
  deleteChatLog: (id: string) => Promise<void>;
  deleteUserInput: (id: string) => Promise<void>;
}

const STORAGE_KEY = 'gip_trade_house_store_v1';
const ADMIN_SESSION_KEY = 'gip_admin_auth_v2';
const ADMIN_EMAIL_PLAIN = 'giptradehouse@gmail.com';
const ADMIN_EMAIL_SHA256 = 'eb029d1204f1205ff16066ee738fa68ae78eba4d027215bba8ddd1a50e5abf55';
const ADMIN_PASS_SHA256 = 'e8639beee6f93916cc3d749d6ecba198f7facff5277498e21e965d8ccb73ddce';

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));
  const w = new Uint32Array(64);
  for (let i = 0; i < paddedLen; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = view.getUint32(i + t * 4, false);
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}

function formatFirestoreDate(value: unknown): string | undefined {
  if (!value) return undefined;
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return undefined;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadPersistedState(): {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        products: INITIAL_PRODUCTS,
        categories: INITIAL_CATEGORIES,
        settings: INITIAL_SETTINGS,
      };
    }
    const parsed = JSON.parse(raw);
    const mergedSettings = parsed.settings
      ? { ...INITIAL_SETTINGS, ...parsed.settings }
      : INITIAL_SETTINGS;
    if (
      mergedSettings.officeAddress ===
      'Fakirapool / Motijheel Commercial Print Zone, Dhaka-1000, Bangladesh'
    ) {
      mergedSettings.officeAddress = INITIAL_SETTINGS.officeAddress;
    }
    if (mergedSettings.email === 'info@giptradehouse.com') {
      mergedSettings.email = INITIAL_SETTINGS.email;
    }
    return {
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : INITIAL_PRODUCTS,
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : INITIAL_CATEGORIES,
      settings: mergedSettings,
    };
  } catch {
    return {
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      settings: INITIAL_SETTINGS,
    };
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadPersistedState();
  const [products, setProducts] = useState<Product[]>(initial.products);
  const [categories, setCategories] = useState<Category[]>(initial.categories);
  const [settings, setSettings] = useState<StoreSettings>(initial.settings);
  const [quoteRequests, setQuoteRequests] = useState<QuoteRequest[]>([]);
  const [chatLogs, setChatLogs] = useState<ChatLog[]>([]);
  const [userInputs, setUserInputs] = useState<UserInput[]>([]);
  const [language, setLanguage] = useState<Language>('bn');
  const [route, setRoute] = useState<RouteView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>(initial.products[0]?.id ?? 'prod-1');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [badgeFilter, setBadgeFilter] = useState<'All' | 'Popular' | 'Best Seller' | 'New'>('All');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage restrictions
    }
    return false;
  });
  const [isFirebaseAdminConnected, setIsFirebaseAdminConnected] = useState<boolean>(false);
  const [firebaseAdminEmail, setFirebaseAdminEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<StoreContextValue['currentUser']>(null);
  const [firestoreSynced, setFirestoreSynced] = useState<boolean>(false);
  const [firestoreConnected, setFirestoreConnected] = useState<boolean>(false);
  const [firestoreConnectionError, setFirestoreConnectionError] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const recheckFirestoreConnection = useCallback(async (): Promise<boolean> => {
    const res = await verifyFirestoreConnection();
    setFirestoreConnected(res.connected);
    setFirestoreConnectionError(res.error ?? null);
    return res.connected;
  }, []);

  useEffect(() => {
    void recheckFirestoreConnection();
  }, [recheckFirestoreConnection]);

  const productsRef = useRef(products);
  productsRef.current = products;
  const categoriesRef = useRef(categories);
  categoriesRef.current = categories;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const captureSnapshotError = useCallback(
    (err: unknown, op: OperationType, path: string) => {
      try {
        handleFirestoreError(err, op, path);
      } catch (thrown) {
        if (thrown instanceof Error) {
          setFatalError(thrown);
        }
      }
    },
    []
  );

  // Track Firebase Google Auth state for both customer login and strict owner-only Admin access
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
      if (user) {
        setCurrentUser({
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          emailVerified: user.emailVerified,
        });
      } else {
        setCurrentUser(null);
      }
      const email = user?.email?.toLowerCase() ?? null;
      const verifiedAdmin = Boolean(user?.emailVerified && email === ADMIN_EMAIL_PLAIN);
      setIsFirebaseAdminConnected(verifiedAdmin);
      setFirebaseAdminEmail(verifiedAdmin ? user?.email ?? null : null);
      setAuthReady(true);

      if (!verifiedAdmin) {
        setIsAdminAuthenticated(false);
        try {
          sessionStorage.removeItem(ADMIN_SESSION_KEY);
        } catch {
          // Ignore storage restrictions
        }
        if (window.location.hash.replace(/^#\/?/, '') === 'admin') {
          window.location.hash = '';
        }
        setRoute((prev) => (prev === 'admin' ? 'home' : prev));
      }
    });
    return () => unsubscribe();
  }, []);

  // Public Firestore listeners for catalog & storefront settings
  useEffect(() => {
    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        setFirestoreSynced(true);
        setFirestoreConnected(true);
        setFirestoreConnectionError(null);
        if (!snap.empty) {
          const remoteProducts = snap.docs.map((d) => d.data() as Product);
          setProducts(remoteProducts);
        }
      },
      (error) => captureSnapshotError(error, OperationType.LIST, 'products')
    );

    const unsubCategories = onSnapshot(
      query(collection(db, 'categories'), orderBy('order', 'asc')),
      (snap) => {
        if (!snap.empty) {
          const remoteCategories = snap.docs.map((d) => d.data() as Category);
          setCategories(remoteCategories);
        }
      },
      (error) => captureSnapshotError(error, OperationType.LIST, 'categories')
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'store'),
      (snap) => {
        if (snap.exists()) {
          const remoteSettings = snap.data() as Partial<StoreSettings>;
          setSettings((prev) => ({ ...prev, ...remoteSettings }));
        }
      },
      (error) => captureSnapshotError(error, OperationType.GET, 'settings/store')
    );

    return () => {
      unsubProducts();
      unsubCategories();
      unsubSettings();
    };
  }, [captureSnapshotError]);

  // Admin-only real-time listeners for customer Quote Requests, Chat Logs, and Storefront User Inputs
  useEffect(() => {
    if (!isAdminAuthenticated || !isFirebaseAdminConnected) {
      setQuoteRequests([]);
      setChatLogs([]);
      setUserInputs([]);
      return;
    }

    const unsubQuotes = onSnapshot(
      query(collection(db, 'quote_requests'), orderBy('createdAt', 'desc'), limit(100)),
      (snap) => {
        const items: QuoteRequest[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            customerName: String(data.customerName ?? ''),
            phone: String(data.phone ?? ''),
            category: String(data.category ?? ''),
            notes: String(data.notes ?? ''),
            status: (data.status as QuoteRequestStatus) ?? 'new',
            createdAt: formatFirestoreDate(data.createdAt),
          };
        });
        setQuoteRequests(items);
      },
      (error) => captureSnapshotError(error, OperationType.LIST, 'quote_requests')
    );

    const unsubChats = onSnapshot(
      query(collection(db, 'chat_logs'), orderBy('createdAt', 'desc'), limit(150)),
      (snap) => {
        const items: ChatLog[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            type: (data.type as ChatLogType) ?? 'general_chat',
            customerName: data.customerName ? String(data.customerName) : undefined,
            customerPhone: data.customerPhone ? String(data.customerPhone) : undefined,
            customerMessage: String(data.customerMessage ?? ''),
            productName: data.productName ? String(data.productName) : undefined,
            selectedSize: data.selectedSize ? String(data.selectedSize) : undefined,
            quantity: data.quantity ? String(data.quantity) : undefined,
            whatsappNumber: String(data.whatsappNumber ?? ''),
            page: data.page ? String(data.page) : undefined,
            createdAt: formatFirestoreDate(data.createdAt),
          };
        });
        setChatLogs(items);
      },
      (error) => captureSnapshotError(error, OperationType.LIST, 'chat_logs')
    );

    const unsubInputs = onSnapshot(
      query(collection(db, 'user_inputs'), orderBy('createdAt', 'desc'), limit(150)),
      (snap) => {
        const items: UserInput[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            inputType: (data.inputType as UserInputType) ?? 'search',
            value: String(data.value ?? ''),
            page: data.page ? String(data.page) : undefined,
            metadata: data.metadata ? String(data.metadata) : undefined,
            createdAt: formatFirestoreDate(data.createdAt),
          };
        });
        setUserInputs(items);
      },
      (error) => captureSnapshotError(error, OperationType.LIST, 'user_inputs')
    );

    return () => {
      unsubQuotes();
      unsubChats();
      unsubInputs();
    };
  }, [isAdminAuthenticated, isFirebaseAdminConnected, captureSnapshotError]);

  const syncCatalogToFirestore = useCallback(async () => {
    if (!auth.currentUser || auth.currentUser.email?.toLowerCase() !== ADMIN_EMAIL_PLAIN) {
      throw new Error('Connect Firebase Admin Google account (giptradehouse@gmail.com) first.');
    }

    const batch = writeBatch(db);
    productsRef.current.forEach((prod) => {
      const safeId = sanitizeId(prod.id, 'prod');
      batch.set(
        doc(db, 'products', safeId),
        sanitizeProductPayload({ ...prod, id: safeId }, serverTimestamp()),
        { merge: true }
      );
    });

    categoriesRef.current.forEach((cat, idx) => {
      const safeId = sanitizeId(cat.id, 'cat');
      batch.set(
        doc(db, 'categories', safeId),
        sanitizeCategoryPayload({ ...cat, id: safeId }, idx),
        { merge: true }
      );
    });

    batch.set(
      doc(db, 'settings', 'store'),
      sanitizeSettingsPayload(settingsRef.current, serverTimestamp()),
      { merge: true }
    );

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products/categories/settings');
    }
  }, []);

  // Automatically seed Firestore catalog on first admin Google sign-in if remote products are empty
  useEffect(() => {
    if (!isAdminAuthenticated || !isFirebaseAdminConnected) return;
    let cancelled = false;

    const autoSeedIfEmpty = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'products'), limit(1)));
        if (!cancelled && snap.empty) {
          await syncCatalogToFirestore();
        }
      } catch (error) {
        if (!cancelled) {
          handleFirestoreError(error, OperationType.LIST, 'products');
        }
      }
    };

    void autoSeedIfEmpty();
    return () => {
      cancelled = true;
    };
  }, [isAdminAuthenticated, isFirebaseAdminConnected, syncCatalogToFirestore]);

  const adminLogin = async (email: string, password: string): Promise<boolean> => {
    const signedInEmail = auth.currentUser?.email?.toLowerCase() ?? '';
    if (!auth.currentUser?.emailVerified || signedInEmail !== ADMIN_EMAIL_PLAIN) {
      return false;
    }
    const cleanEmail = email.trim().toLowerCase();
    const [emailHash, passHash] = await Promise.all([
      sha256Hex(cleanEmail),
      sha256Hex(password),
    ]);
    if (emailHash === ADMIN_EMAIL_SHA256 && passHash === ADMIN_PASS_SHA256) {
      setIsAdminAuthenticated(true);
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage restrictions
    }
  };

  const connectFirebaseAdminGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user.email?.toLowerCase() ?? '';
      if (!result.user.emailVerified || email !== ADMIN_EMAIL_PLAIN) {
        await signOut(auth);
        return {
          ok: false,
          error: `Signed in as ${result.user.email ?? 'unknown account'}. Only ${ADMIN_EMAIL_PLAIN} has admin permission.`,
        };
      }
      setIsFirebaseAdminConnected(true);
      setFirebaseAdminEmail(result.user.email);
      return { ok: true };
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-blocked') {
        return {
          ok: false,
          error: 'Browser blocked the Google sign-in popup. Allow popups for this site or open in a new tab and try again.',
        };
      }
      if (code === 'auth/unauthorized-domain') {
        return {
          ok: false,
          error: `Domain (${window.location.hostname}) is not authorized in Firebase Authentication > Settings > Authorized domains.`,
        };
      }
      const msg = error instanceof Error ? error.message : 'Google Sign-In failed.';
      return { ok: false, error: msg };
    }
  };

  const signOutFirebaseAdmin = async () => {
    await signOut(auth);
    setIsFirebaseAdminConnected(false);
    setFirebaseAdminEmail(null);
    setCurrentUser(null);
    adminLogout();
    if (window.location.hash.replace(/^#\/?/, '') === 'admin') {
      window.location.hash = '';
    }
    setRoute('home');
  };

  const loginWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const result = await signInWithPopup(auth, customerGoogleProvider);
      setCurrentUser({
        uid: result.user.uid,
        displayName: result.user.displayName,
        email: result.user.email,
        photoURL: result.user.photoURL,
        emailVerified: result.user.emailVerified,
      });
      return { ok: true };
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-blocked') {
        return {
          ok: false,
          error: 'Browser blocked the Google sign-in popup. Please allow popups and try again.',
        };
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return {
          ok: false,
          error: 'Sign-in popup was closed before completing.',
        };
      }
      if (code === 'auth/unauthorized-domain') {
        return {
          ok: false,
          error: `Domain (${window.location.hostname}) is not authorized in Firebase Authentication.`,
        };
      }
      const msg = error instanceof Error ? error.message : 'Google Sign-In failed.';
      return { ok: false, error: msg };
    }
  };

  const formatEmailAuthError = (error: unknown, fallback: string): string => {
    const code = (error as { code?: string })?.code ?? '';
    if (code === 'auth/operation-not-allowed') {
      return 'Email/Password sign-in is not enabled in Firebase Console yet. Please enable Email/Password in Firebase Authentication > Sign-in method, or use Google Login.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Please log in instead.';
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Incorrect email or password. Please check and try again.';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters long.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid email address.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many attempts. Please wait a moment and try again.';
    }
    return error instanceof Error ? error.message : fallback;
  };

  const loginWithEmail = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please enter both email and password.' };
    }
    try {
      const result = await signInWithEmailAndPassword(auth, cleanEmail, password);
      setCurrentUser({
        uid: result.user.uid,
        displayName: result.user.displayName,
        email: result.user.email,
        photoURL: result.user.photoURL,
        emailVerified: result.user.emailVerified,
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: formatEmailAuthError(error, 'Email login failed.') };
    }
  };

  const registerWithEmail = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please enter your email and password.' };
    }
    if (cleanEmail.toLowerCase() === ADMIN_EMAIL_PLAIN) {
      return {
        ok: false,
        error: 'This email is reserved for the store owner. Please use your personal email.',
      };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' };
    }
    try {
      const result = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cleanName) {
        await updateProfile(result.user, { displayName: cleanName });
      }
      setCurrentUser({
        uid: result.user.uid,
        displayName: cleanName || result.user.displayName,
        email: result.user.email,
        photoURL: result.user.photoURL,
        emailVerified: result.user.emailVerified,
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: formatEmailAuthError(error, 'Registration failed.') };
    }
  };

  const logoutUser = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setIsFirebaseAdminConnected(false);
    setFirebaseAdminEmail(null);
    adminLogout();
    if (window.location.hash.replace(/^#\/?/, '') === 'admin') {
      window.location.hash = '';
    }
    setRoute((prev) => (prev === 'admin' ? 'home' : prev));
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ products, categories, settings })
      );
    } catch {
      // Ignore quota errors on large local uploads
    }
  }, [products, categories, settings]);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash) {
        setRoute('home');
        return;
      }
      if (hash === 'admin') {
        if (isFirebaseAdminConnected) {
          setRoute('admin');
        } else if (authReady) {
          window.location.hash = '';
          setRoute('home');
        }
        return;
      }
      if (hash.startsWith('product/')) {
        const slugOrId = hash.slice('product/'.length);
        const found = products.find((p) => p.slug === slugOrId || p.id === slugOrId);
        if (found) {
          setSelectedProductId(found.id);
          setRoute('product-details');
          return;
        }
      }
      const validRoutes: RouteView[] = [
        'home',
        'products',
        'categories',
        'product-details',
        'about',
        'contact',
      ];
      if (validRoutes.includes(hash as RouteView)) {
        setRoute(hash as RouteView);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [products, isFirebaseAdminConnected, authReady]);

  const navigate = (
    view: RouteView,
    options?: { productId?: string; category?: string }
  ) => {
    if (view === 'admin' && !isFirebaseAdminConnected) {
      setRoute('home');
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (options?.productId) {
      setSelectedProductId(options.productId);
    }
    if (options?.category !== undefined) {
      setSelectedCategory(options.category);
    }
    setRoute(view);

    if (view === 'product-details' && options?.productId) {
      const target = products.find((p) => p.id === options.productId);
      window.location.hash = target ? `product/${target.slug}` : 'product-details';
    } else {
      window.location.hash = view === 'home' ? '' : view;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  const addOrUpdateProduct = async (product: Product) => {
    const safeId = sanitizeId(product.id, 'prod');
    const normalized: Product = { ...product, id: safeId };
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === safeId);
      if (exists) {
        return prev.map((p) => (p.id === safeId ? normalized : p));
      }
      return [normalized, ...prev];
    });

    if (isFirebaseAdminConnected) {
      try {
        await setDoc(
          doc(db, 'products', safeId),
          sanitizeProductPayload(normalized, serverTimestamp()),
          { merge: true }
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `products/${safeId}`);
      }
    }
  };

  const deleteProduct = async (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (isFirebaseAdminConnected) {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
      }
    }
  };

  const addCategory = async (name: string, icon = 'category') => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (categoriesRef.current.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      return;
    }
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: trimmed.slice(0, 100),
      icon: icon.slice(0, 60),
      order: categoriesRef.current.length,
    };
    setCategories((prev) => [...prev, newCat]);

    if (isFirebaseAdminConnected) {
      try {
        await setDoc(
          doc(db, 'categories', newCat.id),
          sanitizeCategoryPayload(newCat, newCat.order ?? 0)
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `categories/${newCat.id}`);
      }
    }
  };

  const moveCategory = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const current = categoriesRef.current;
    if (targetIndex < 0 || targetIndex >= current.length) return;
    const copy = [...current];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    const reordered = copy.map((cat, idx) => ({ ...cat, order: idx }));
    setCategories(reordered);

    if (isFirebaseAdminConnected) {
      try {
        const batch = writeBatch(db);
        reordered.forEach((cat, idx) => {
          batch.set(
            doc(db, 'categories', sanitizeId(cat.id, 'cat')),
            sanitizeCategoryPayload(cat, idx),
            { merge: true }
          );
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, 'categories');
      }
    }
  };

  const deleteCategory = async (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    if (isFirebaseAdminConnected) {
      try {
        await deleteDoc(doc(db, 'categories', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
      }
    }
  };

  const updateSettings = async (next: StoreSettings) => {
    setSettings(next);
    if (isFirebaseAdminConnected) {
      try {
        await setDoc(
          doc(db, 'settings', 'store'),
          sanitizeSettingsPayload(next, serverTimestamp()),
          { merge: true }
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'settings/store');
      }
    }
  };

  const resetStoreData = async () => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setSettings(INITIAL_SETTINGS);
    localStorage.removeItem(STORAGE_KEY);

    if (isFirebaseAdminConnected) {
      try {
        const batch = writeBatch(db);
        INITIAL_PRODUCTS.forEach((prod) => {
          batch.set(
            doc(db, 'products', prod.id),
            sanitizeProductPayload(prod, serverTimestamp())
          );
        });
        INITIAL_CATEGORIES.forEach((cat, idx) => {
          batch.set(
            doc(db, 'categories', cat.id),
            sanitizeCategoryPayload(cat, idx)
          );
        });
        batch.set(
          doc(db, 'settings', 'store'),
          sanitizeSettingsPayload(INITIAL_SETTINGS, serverTimestamp())
        );
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'resetStoreData');
      }
    }
  };

  const logUserInput = async (input: LogUserInputArgs): Promise<void> => {
    const trimmed = input.value.trim();
    if (!trimmed) return;
    const payload = sanitizeUserInputPayload(
      {
        ...input,
        value: trimmed,
        page: input.page ?? route,
      },
      serverTimestamp()
    );

    try {
      await addDoc(collection(db, 'user_inputs'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'user_inputs');
    }
  };

  const logChatInteraction = async (input: LogChatInput): Promise<void> => {
    const payload = sanitizeChatLogPayload(
      {
        ...input,
        whatsappNumber: settingsRef.current.whatsappNumber,
        page: input.page ?? route,
      },
      serverTimestamp()
    );

    try {
      await addDoc(collection(db, 'chat_logs'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'chat_logs');
    }
  };

  const submitQuoteRequest = async (input: SubmitQuoteInput): Promise<string> => {
    const quotePayload = sanitizeQuotePayload(input, serverTimestamp());
    let docId = '';
    try {
      const ref = await addDoc(collection(db, 'quote_requests'), quotePayload);
      docId = ref.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'quote_requests');
    }

    const chatPayload = sanitizeChatLogPayload(
      {
        type: 'custom_quote',
        customerName: input.customerName,
        customerPhone: input.phone,
        customerMessage: `[Quote: ${input.category}] ${input.notes}`,
        whatsappNumber: settingsRef.current.whatsappNumber,
        page: route,
      },
      serverTimestamp()
    );

    try {
      await addDoc(collection(db, 'chat_logs'), chatPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'chat_logs');
    }

    const inputPayload = sanitizeUserInputPayload(
      {
        inputType: 'quote_form',
        value: `${input.customerName} (${input.phone}) - ${input.category}: ${input.notes}`,
        page: route,
        metadata: input.category,
      },
      serverTimestamp()
    );

    try {
      await addDoc(collection(db, 'user_inputs'), inputPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'user_inputs');
    }

    return docId;
  };

  const updateQuoteStatus = async (id: string, status: QuoteRequestStatus): Promise<void> => {
    try {
      await updateDoc(doc(db, 'quote_requests', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `quote_requests/${id}`);
    }
  };

  const deleteQuoteRequest = async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'quote_requests', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `quote_requests/${id}`);
    }
  };

  const deleteChatLog = async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'chat_logs', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `chat_logs/${id}`);
    }
  };

  const deleteUserInput = async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'user_inputs', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `user_inputs/${id}`);
    }
  };

  if (fatalError) {
    throw fatalError;
  }

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        settings,
        quoteRequests,
        chatLogs,
        userInputs,
        language,
        route,
        selectedProductId,
        selectedCategory,
        searchQuery,
        badgeFilter,
        isAdminAuthenticated,
        isFirebaseAdminConnected,
        firebaseAdminEmail,
        currentUser,
        firestoreSynced,
        firestoreConnected,
        firestoreConnectionError,
        recheckFirestoreConnection,
        adminLogin,
        adminLogout,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        logoutUser,
        connectFirebaseAdminGoogle,
        signOutFirebaseAdmin,
        syncCatalogToFirestore,
        setLanguage,
        toggleLanguage,
        navigate,
        setSelectedCategory,
        setSearchQuery,
        setBadgeFilter,
        addOrUpdateProduct,
        deleteProduct,
        addCategory,
        moveCategory,
        deleteCategory,
        updateSettings,
        resetStoreData,
        submitQuoteRequest,
        logChatInteraction,
        logUserInput,
        updateQuoteStatus,
        deleteQuoteRequest,
        deleteChatLog,
        deleteUserInput,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
