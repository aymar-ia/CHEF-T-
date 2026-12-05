import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { config, promos, zones, type Product } from './data';

export type Mode = 'livraison' | 'emporter' | 'surplace';
export type OrderStatus = 'recue' | 'confirmee' | 'cuisine' | 'prete' | 'route' | 'livree' | 'annulee';
export type PaymentMethod = 'mixx' | 'flooz' | 'carte' | 'cash';
export type PaymentStatus = 'paye' | 'attente' | 'a_livraison';

export type LineOption = { group: string; label: string; price: number };

export type CartLine = {
  key: string;
  productId: string;
  name: string;
  image: number;
  unitPrice: number;
  qty: number;
  options: LineOption[];
};

export type OrderItem = {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
  options: LineOption[];
};

export type Order = {
  id: string;
  code: string;
  createdAt: string;
  mode: Mode;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  discount: number;
  total: number;
  customer: { name: string; phone: string };
  address?: { zoneId: string; zoneName: string; line: string; landmark: string };
  slot: string;
  note: string;
  payment: { method: PaymentMethod; status: PaymentStatus; ref?: string };
  status: OrderStatus;
  statusAt: Partial<Record<OrderStatus, string>>;
  points: number;
  promoCode?: string;
};

export type Profile = {
  name: string;
  phone: string;
  zoneId: string;
  address: string;
  landmark: string;
  points: number;
  codes: { code: string; label: string; amount: number }[];
};

export type Ops = {
  open: boolean;
  notice: string;
  availability: Record<string, boolean>;
};

type Cart = {
  mode: Mode;
  lines: CartLine[];
  zoneId: string;
  promoCode: string;
  note: string;
};

type Totals = {
  count: number;
  subtotal: number;
  delivery: number;
  discount: number;
  total: number;
  zoneFee: number;
  freeDelivery: boolean;
};

type PlaceOrderInput = {
  name: string;
  phone: string;
  zoneId: string;
  address: string;
  landmark: string;
  slot: string;
  note: string;
  method: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef?: string;
};

type StoreValue = {
  hydrated: boolean;
  cart: Cart;
  totals: Totals;
  orders: Order[];
  profile: Profile;
  ops: Ops;
  addLine: (product: Product, unitPrice: number, options: LineOption[], qty: number) => void;
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  setMode: (mode: Mode) => void;
  setZone: (zoneId: string) => void;
  setNote: (note: string) => void;
  applyPromo: (code: string) => { ok: boolean; message: string };
  clearPromo: () => void;
  placeOrder: (input: PlaceOrderInput) => Order;
  setStatus: (orderId: string, status: OrderStatus) => void;
  saveProfile: (patch: Partial<Profile>) => void;
  redeem: (rewardId: string, points: number, label: string, amount: number) => string | null;
  reorder: (order: Order) => void;
  setOpen: (open: boolean) => void;
  setNotice: (notice: string) => void;
  toggleAvailability: (productId: string) => void;
  resetDemo: () => void;
};

const KEYS = {
  cart: 'cheft.v1.cart',
  orders: 'cheft.v1.orders',
  profile: 'cheft.v1.profile',
  ops: 'cheft.v1.ops',
};

const emptyCart: Cart = { mode: 'livraison', lines: [], zoneId: 'agoe', promoCode: '', note: '' };

const emptyProfile: Profile = {
  name: '',
  phone: '',
  zoneId: 'agoe',
  address: '',
  landmark: '',
  points: 0,
  codes: [],
};

const defaultOps: Ops = { open: true, notice: '', availability: {} };

const StoreContext = createContext<StoreValue | null>(null);

function broadcast(key: string) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('cheft:sync', { detail: key }));
}

function parse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return { ...fallback, ...(JSON.parse(raw) as T) };
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [orders, setOrders] = useState<Order[]>([]);
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [ops, setOps] = useState<Ops>(defaultOps);

  const cartRef = useRef(cart);
  const ordersRef = useRef(orders);
  const profileRef = useRef(profile);

  cartRef.current = cart;
  ordersRef.current = orders;
  profileRef.current = profile;

  /* ---------- hydratation ---------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      const [c, o, p, s] = await Promise.all([
        AsyncStorage.getItem(KEYS.cart),
        AsyncStorage.getItem(KEYS.orders),
        AsyncStorage.getItem(KEYS.profile),
        AsyncStorage.getItem(KEYS.ops),
      ]);
      if (!alive) return;
      setCart(parse(c, emptyCart));
      setOrders(parse<Order[]>(o, [] as Order[]) as Order[]);
      setProfile(parse(p, emptyProfile));
      setOps(parse(s, defaultOps));
      setHydrated(true);
    })().catch(() => setHydrated(true));
    return () => {
      alive = false;
    };
  }, []);

  /* ---------- synchro entre onglets (client <-> cuisine) ---------- */
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const reload = async (key: string) => {
      if (key === KEYS.orders) {
        const raw = await AsyncStorage.getItem(KEYS.orders);
        setOrders(parse<Order[]>(raw, [] as Order[]) as Order[]);
      } else if (key === KEYS.ops) {
        const raw = await AsyncStorage.getItem(KEYS.ops);
        setOps(parse(raw, defaultOps));
      }
    };
    const onSync = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail) void reload(detail);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key) void reload(event.key);
      else void reload(KEYS.orders);
    };
    window.addEventListener('cheft:sync', onSync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('cheft:sync', onSync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  /* ---------- commits (écriture + diffusion) ---------- */
  const commitCart = useCallback((next: Cart) => {
    cartRef.current = next;
    setCart(next);
    void AsyncStorage.setItem(KEYS.cart, JSON.stringify(next));
  }, []);

  const commitOrders = useCallback((next: Order[]) => {
    ordersRef.current = next;
    setOrders(next);
    void AsyncStorage.setItem(KEYS.orders, JSON.stringify(next));
    broadcast(KEYS.orders);
  }, []);

  const commitProfile = useCallback((next: Profile) => {
    profileRef.current = next;
    setProfile(next);
    void AsyncStorage.setItem(KEYS.profile, JSON.stringify(next));
  }, []);

  const commitOps = useCallback((next: Ops) => {
    setOps(next);
    void AsyncStorage.setItem(KEYS.ops, JSON.stringify(next));
    broadcast(KEYS.ops);
  }, []);

  /* ---------- panier ---------- */
  const addLine = useCallback(
    (product: Product, unitPrice: number, options: LineOption[], qty: number) => {
      const key = `${product.id}|${options.map((o) => o.label).join('+')}`;
      const current = cartRef.current;
      const existing = current.lines.find((l) => l.key === key);
      const lines = existing
        ? current.lines.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
        : [
            ...current.lines,
            {
              key,
              productId: product.id,
              name: product.name,
              image: product.image as unknown as number,
              unitPrice,
              qty,
              options,
            },
          ];
      commitCart({ ...current, lines });
    },
    [commitCart],
  );

  const setQty = useCallback(
    (key: string, qty: number) => {
      const current = cartRef.current;
      const lines =
        qty <= 0
          ? current.lines.filter((l) => l.key !== key)
          : current.lines.map((l) => (l.key === key ? { ...l, qty } : l));
      commitCart({ ...current, lines });
    },
    [commitCart],
  );

  const removeLine = useCallback(
    (key: string) => {
      const current = cartRef.current;
      commitCart({ ...current, lines: current.lines.filter((l) => l.key !== key) });
    },
    [commitCart],
  );

  const clearCart = useCallback(() => {
    commitCart({ ...cartRef.current, lines: [], promoCode: '', note: '' });
  }, [commitCart]);

  const setMode = useCallback(
    (mode: Mode) => commitCart({ ...cartRef.current, mode }),
    [commitCart],
  );

  const setZone = useCallback(
    (zoneId: string) => commitCart({ ...cartRef.current, zoneId }),
    [commitCart],
  );

  const setNote = useCallback(
    (note: string) => commitCart({ ...cartRef.current, note }),
    [commitCart],
  );

  const clearPromo = useCallback(() => commitCart({ ...cartRef.current, promoCode: '' }), [commitCart]);

  /* ---------- totaux ---------- */
  const totals = useMemo<Totals>(() => {
    const subtotal = cart.lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
    const zoneFee = cart.mode === 'livraison' ? (zones.find((z) => z.id === cart.zoneId)?.fee ?? 500) : 0;
    const freeDelivery = cart.mode === 'livraison' && subtotal >= config.freeDeliveryFrom && subtotal > 0;
    let delivery = freeDelivery ? 0 : zoneFee;
    let discount = 0;

    const code = cart.promoCode.trim().toUpperCase();
    if (code) {
      const preset = promos.find((p) => p.code === code);
      const own = profile.codes.find((c) => c.code === code);
      if (own) {
        discount = Math.min(own.amount, subtotal);
      } else if (preset && subtotal >= preset.min) {
        if (preset.type === 'percent') discount = Math.min(Math.round((subtotal * preset.value) / 100), 2000);
        else if (preset.type === 'amount') discount = Math.min(preset.value, subtotal);
        else if (preset.type === 'delivery') {
          discount = 0;
          delivery = 0;
        }
      }
    }

    const count = cart.lines.reduce((sum, l) => sum + l.qty, 0);
    return {
      count,
      subtotal,
      delivery,
      discount,
      total: Math.max(0, subtotal - discount) + delivery,
      zoneFee,
      freeDelivery,
    };
  }, [cart, profile.codes]);

  const applyPromo = useCallback(
    (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return { ok: false, message: 'Saisissez un code.' };
      const subtotal = cartRef.current.lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
      const own = profileRef.current.codes.find((c) => c.code === code);
      const preset = promos.find((p) => p.code === code);
      if (!own && !preset) return { ok: false, message: 'Code inconnu.' };
      if (own) {
        commitCart({ ...cartRef.current, promoCode: code });
        return { ok: true, message: `Code appliqué : ${own.label}` };
      }
      if (subtotal < (preset as NonNullable<typeof preset>).min) {
        return { ok: false, message: `Valable à partir de ${preset?.min} FCFA d'achat.` };
      }
      commitCart({ ...cartRef.current, promoCode: code });
      return { ok: true, message: `Code appliqué : ${preset?.label}` };
    },
    [commitCart],
  );

  /* ---------- commandes ---------- */
  const placeOrder = useCallback(
    (input: PlaceOrderInput) => {
      const current = cartRef.current;
      const subtotal = current.lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
      const zone = zones.find((z) => z.id === input.zoneId) ?? zones[0];
      const freeDelivery = current.mode === 'livraison' && subtotal >= config.freeDeliveryFrom;
      let delivery = current.mode === 'livraison' ? (freeDelivery ? 0 : zone.fee) : 0;
      let discount = 0;
      const code = current.promoCode.trim().toUpperCase();
      const own = profileRef.current.codes.find((c) => c.code === code);
      const preset = promos.find((p) => p.code === code);
      if (own) discount = Math.min(own.amount, subtotal);
      else if (preset) {
        if (preset.type === 'percent') discount = Math.min(Math.round((subtotal * preset.value) / 100), 2000);
        else if (preset.type === 'amount') discount = Math.min(preset.value, subtotal);
        else if (preset.type === 'delivery') delivery = 0;
      }
      const total = Math.max(0, subtotal - discount) + delivery;
      const now = new Date();
      const id = `${now.getTime().toString(36)}${Math.floor(Math.random() * 900 + 100)}`;
      const points = Math.floor(total / 100);

      const order: Order = {
        id,
        code: `CT-${Math.floor(Math.random() * 9000 + 1000)}`,
        createdAt: now.toISOString(),
        mode: current.mode,
        items: current.lines.map((l) => ({
          productId: l.productId,
          name: l.name,
          qty: l.qty,
          unitPrice: l.unitPrice,
          options: l.options,
        })),
        subtotal,
        delivery,
        discount,
        total,
        customer: { name: input.name.trim(), phone: input.phone },
        address:
          current.mode === 'livraison'
            ? {
                zoneId: zone.id,
                zoneName: zone.name,
                line: input.address.trim(),
                landmark: input.landmark.trim(),
              }
            : undefined,
        slot: input.slot,
        note: input.note.trim(),
        payment: { method: input.method, status: input.paymentStatus, ref: input.paymentRef },
        status: 'recue',
        statusAt: { recue: now.toISOString() },
        points,
        promoCode: code || undefined,
      };

      commitOrders([order, ...ordersRef.current]);
      commitCart({ ...emptyCart, mode: current.mode, zoneId: current.zoneId });
      commitProfile({ ...profileRef.current, points: profileRef.current.points + points });
      return order;
    },
    [commitCart, commitOrders, commitProfile],
  );

  const setStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const at = new Date().toISOString();
      commitOrders(
        ordersRef.current.map((o) =>
          o.id === orderId ? { ...o, status, statusAt: { ...o.statusAt, [status]: at } } : o,
        ),
      );
    },
    [commitOrders],
  );

  const saveProfile = useCallback(
    (patch: Partial<Profile>) => commitProfile({ ...profileRef.current, ...patch }),
    [commitProfile],
  );

  const redeem = useCallback(
    (rewardId: string, points: number, label: string, amount: number) => {
      const current = profileRef.current;
      if (current.points < points) return null;
      const code = `FID-${rewardId.toUpperCase().slice(0, 4)}${Math.floor(Math.random() * 90 + 10)}`;
      commitProfile({
        ...current,
        points: current.points - points,
        codes: [...current.codes, { code, label, amount }],
      });
      return code;
    },
    [commitProfile],
  );

  const reorder = useCallback(
    (order: Order) => {
      const lines: CartLine[] = order.items.map((item) => ({
        key: `${item.productId}|${item.options.map((o) => o.label).join('+')}`,
        productId: item.productId,
        name: item.name,
        image: 0,
        unitPrice: item.unitPrice,
        qty: item.qty,
        options: item.options,
      }));
      commitCart({ ...cartRef.current, lines });
    },
    [commitCart],
  );

  const setOpen = useCallback((open: boolean) => commitOps({ ...ops, open }), [commitOps, ops]);
  const setNotice = useCallback((notice: string) => commitOps({ ...ops, notice }), [commitOps, ops]);

  const toggleAvailability = useCallback(
    (productId: string) =>
      commitOps({
        ...ops,
        availability: { ...ops.availability, [productId]: !(ops.availability[productId] ?? true) },
      }),
    [commitOps, ops],
  );

  const resetDemo = useCallback(() => {
    void AsyncStorage.multiRemove([KEYS.cart, KEYS.orders, KEYS.profile, KEYS.ops]);
    commitCart(emptyCart);
    commitOrders([]);
    commitProfile(emptyProfile);
    commitOps(defaultOps);
  }, [commitCart, commitOrders, commitOps, commitProfile]);

  const value = useMemo<StoreValue>(
    () => ({
      hydrated,
      cart,
      totals,
      orders,
      profile,
      ops,
      addLine,
      setQty,
      removeLine,
      clearCart,
      setMode,
      setZone,
      setNote,
      applyPromo,
      clearPromo,
      placeOrder,
      setStatus,
      saveProfile,
      redeem,
      reorder,
      setOpen,
      setNotice,
      toggleAvailability,
      resetDemo,
    }),
    [
      hydrated,
      cart,
      totals,
      orders,
      profile,
      ops,
      addLine,
      setQty,
      removeLine,
      clearCart,
      setMode,
      setZone,
      setNote,
      applyPromo,
      clearPromo,
      placeOrder,
      setStatus,
      saveProfile,
      redeem,
      reorder,
      setOpen,
      setNotice,
      toggleAvailability,
      resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore doit être utilisé dans StoreProvider');
  return value;
}
