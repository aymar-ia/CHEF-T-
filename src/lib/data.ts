import type { ImageSourcePropType } from 'react-native';

export type Choice = { id: string; label: string; price: number };

export type OptionGroup = {
  id: string;
  label: string;
  required?: boolean;
  max?: number;
  choices: Choice[];
};

export type Product = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  image: ImageSourcePropType;
  categoryId: string;
  badge?: string;
  popular?: boolean;
  options?: OptionGroup[];
};

export type Category = { id: string; name: string };

/* Photos : assets du site chef-t.tg, recompressées pour l'app. */
const imgPoulet = require('../../assets/brand/poulet.jpg');
const imgAttieke = require('../../assets/brand/attieke.jpg');
const imgRiz = require('../../assets/brand/riz.jpg');
const imgPoisson = require('../../assets/brand/poisson.jpg');
const imgAlloco = require('../../assets/brand/alloco.jpg');
const imgChips = require('../../assets/brand/chips.jpg');
const imgBarquette = require('../../assets/brand/barquettes.jpg');
const imgJus = require('../../assets/brand/spec.jpg');
const imgBoissons = require('../../assets/brand/hero.jpg');
const imgSalade = require('../../assets/brand/salade.jpg');
const imgTable = require('../../assets/brand/table.jpg');

export const heroImage = imgPoulet;
export const eventImage = require('../../assets/brand/tour.jpg');
export const storyImage = require('../../assets/brand/service.jpg');

export const categories: Category[] = [
  { id: 'signatures', name: 'Signatures' },
  { id: 'plats', name: 'Plats' },
  { id: 'grillades', name: 'Grillades' },
  { id: 'accompagnements', name: 'Accompagnements' },
  { id: 'boissons', name: 'Boissons' },
  { id: 'desserts', name: 'Desserts' },
];

const portionGroup: OptionGroup = {
  id: 'portion',
  label: 'Portion',
  required: true,
  choices: [
    { id: 'normale', label: 'Normale', price: 0 },
    { id: 'grande', label: 'Grande (+50 %)', price: 1500 },
  ],
};

const sauceGroup: OptionGroup = {
  id: 'sauce',
  label: 'Sauce',
  required: true,
  choices: [
    { id: 'maison', label: 'Mayo maison', price: 0 },
    { id: 'piquante', label: 'Mayo piquante', price: 0 },
    { id: 'sans', label: 'Sans sauce', price: 0 },
  ],
};

const extrasGroup: OptionGroup = {
  id: 'extras',
  label: 'Suppléments',
  max: 3,
  choices: [
    { id: 'alloco', label: 'Alloco', price: 700 },
    { id: 'frites', label: 'Frites', price: 700 },
    { id: 'attieke', label: 'Attiéké', price: 500 },
    { id: 'poulet', label: 'Extra poulet', price: 2000 },
    { id: 'jus', label: 'Jus 50 cl', price: 1000 },
  ],
};

const tailleBoisson: OptionGroup = {
  id: 'taille',
  label: 'Format',
  required: true,
  choices: [
    { id: '50', label: '50 cl', price: 0 },
    { id: '1l', label: '1 litre', price: 700 },
  ],
};

const accompagnement: OptionGroup = {
  id: 'accompagnement',
  label: 'Accompagnement',
  required: true,
  choices: [
    { id: 'attieke', label: 'Attiéké', price: 0 },
    { id: 'alloco', label: 'Alloco', price: 0 },
    { id: 'riz', label: 'Riz au gras', price: 0 },
    { id: 'frites', label: 'Frites', price: 500 },
  ],
};

export const products: Product[] = [
  {
    id: 'poulet-mayo',
    name: 'Poulet Mayo',
    tagline: 'Notre signature',
    description:
      'Poulet croustillant nappé de sauce mayo aux herbes, servi avec alloco doré. Le classique Chef T, celui qui fait revenir.',
    price: 3000,
    image: imgPoulet,
    categoryId: 'signatures',
    badge: 'Signature',
    popular: true,
    options: [portionGroup, sauceGroup, extrasGroup],
  },
  {
    id: 'attieke-poulet',
    name: 'Attiéké Poulet Alloco',
    tagline: 'Le combo parfait',
    description:
      'Attiéké frais accompagné de poulet sauce et d’alloco doré. Généreux, équilibré, prêt en quelques minutes.',
    price: 3500,
    image: imgAttieke,
    categoryId: 'plats',
    badge: 'Populaire',
    popular: true,
    options: [sauceGroup, extrasGroup],
  },
  {
    id: 'riz-gras',
    name: 'Riz au Gras Poulet Mayo',
    tagline: 'En barquette',
    description:
      'Riz au gras savoureux, poulet mayo, alloco et salade fraîche en barquette. Le déjeuner complet du bureau.',
    price: 3500,
    image: imgRiz,
    categoryId: 'plats',
    badge: 'Complet',
    popular: true,
    options: [sauceGroup, extrasGroup],
  },
  {
    id: 'alloco-poulet',
    name: 'Alloco Poulet Mayo',
    tagline: 'Spécial banane',
    description: 'Alloco croustillant et poulet mayo, le duo togolais qui marche à tous les coups.',
    price: 3000,
    image: imgAlloco,
    categoryId: 'plats',
    options: [portionGroup, sauceGroup],
  },
  {
    id: 'chips-poulet',
    name: 'Alloco Chips Poulet Mayo',
    tagline: 'Version chips',
    description:
      'Alloco taillé en chips, très croustillant, avec un demi-poulet mayo. Parfait à partager… ou pas.',
    price: 2500,
    image: imgChips,
    categoryId: 'plats',
    options: [sauceGroup, extrasGroup],
  },
  {
    id: 'poisson-braise',
    name: 'Poisson Braisé',
    tagline: 'Braisé au feu',
    description: 'Poisson frais grillé aux épices locales, accompagné d’attiéké, d’alloco ou de riz.',
    price: 4000,
    image: imgPoisson,
    categoryId: 'grillades',
    popular: true,
    options: [accompagnement],
  },
  {
    id: 'barquette-family',
    name: 'Barquette Family',
    tagline: 'À partager (4 pers.)',
    description:
      'Notre assortiment familial : poulet mayo, alloco, attiéké, riz et salade fraîche. Livré prêt à table.',
    price: 12000,
    image: imgBarquette,
    categoryId: 'grillades',
    badge: 'À partager',
  },
  {
    id: 'alloco',
    name: 'Alloco',
    tagline: 'Accompagnement',
    description: 'Banane plantain dorée, servie bien chaude.',
    price: 1000,
    image: imgAlloco,
    categoryId: 'accompagnements',
  },
  {
    id: 'attieke',
    name: 'Attiéké',
    tagline: 'Accompagnement',
    description: 'Attiéké de manioc frais, finement assaisonné.',
    price: 1000,
    image: imgAttieke,
    categoryId: 'accompagnements',
  },
  {
    id: 'frites',
    name: 'Frites',
    tagline: 'Accompagnement',
    description: 'Pommes de terre frites maison, sel et poivre.',
    price: 1000,
    image: imgChips,
    categoryId: 'accompagnements',
  },
  {
    id: 'bissap',
    name: 'Bissap',
    tagline: 'Jus naturel',
    description: 'Hibiscus infusé, menthe fraîche, servi glacé. 100 % naturel.',
    price: 1000,
    image: imgJus,
    categoryId: 'boissons',
    popular: true,
    options: [tailleBoisson],
  },
  {
    id: 'gingembre',
    name: 'Jus de Gingembre',
    tagline: 'Jus naturel',
    description: 'Gingembre frais pressé, un peu piquant comme il faut.',
    price: 1000,
    image: imgBoissons,
    categoryId: 'boissons',
    options: [tailleBoisson],
  },
  {
    id: 'baobab',
    name: 'Jus de Baobab',
    tagline: 'Jus naturel',
    description: 'Fruit de baobab, légèrement acidulé, riche en vitamine C.',
    price: 1200,
    image: imgJus,
    categoryId: 'boissons',
    options: [tailleBoisson],
  },
  {
    id: 'cocktail',
    name: 'Cocktail de Fruits',
    tagline: 'Le frais',
    description: 'Ananas, mangue, fruit de la passion, citron vert. Le cocktail de la maison.',
    price: 1500,
    image: imgJus,
    categoryId: 'boissons',
  },
  {
    id: 'eau',
    name: 'Eau minérale',
    tagline: '50 cl',
    description: 'Bouteille d’eau fraîche.',
    price: 500,
    image: imgBoissons,
    categoryId: 'boissons',
  },
  {
    id: 'salade-fruits',
    name: 'Salade de Fruits',
    tagline: 'Dessert frais',
    description: 'Fruits de saison coupés minute, un peu de citron vert.',
    price: 1500,
    image: imgSalade,
    categoryId: 'desserts',
  },
];

export type Zone = { id: string; name: string; fee: number; eta: string };

export const zones: Zone[] = [
  { id: 'agoe', name: 'Agoè / Agoè-Nyivé', fee: 500, eta: '30 – 45 min' },
  { id: 'tokoin', name: 'Tokoin / Université', fee: 700, eta: '35 – 50 min' },
  { id: 'be', name: 'Bè / Baguida (proche)', fee: 700, eta: '35 – 50 min' },
  { id: 'kodjo', name: 'Kodjoviakopé / Centre', fee: 1000, eta: '40 – 55 min' },
  { id: 'adidogome', name: 'Adidogomé', fee: 1000, eta: '40 – 60 min' },
  { id: 'baguida', name: 'Baguida / Aéroport', fee: 2000, eta: '50 – 70 min' },
  { id: 'autre', name: 'Autre quartier (on vous appelle)', fee: 1500, eta: '45 – 70 min' },
];

export const config = {
  brand: 'Chef T',
  city: 'Lomé, Togo',
  address: 'Agoè 2 lions, École Mariam, Lomé',
  maps: 'https://www.google.com/maps/place/CHEF+T/@6.2205774,1.1943296,17z',
  phone: '+22892068004',
  phoneDisplay: '+228 92 06 80 04',
  whatsapp: 'https://wa.me/22892068004',
  whatsappNumber: '22892068004',
  instagram: 'https://www.instagram.com/chef_t2280/',
  hours: [
    { days: 'Lundi – Samedi', value: '10h00 – 22h00' },
    { days: 'Dimanche', value: '11h00 – 21h00' },
  ],
  minOrder: 2500,
  freeDeliveryFrom: 12000,
  adminPin: '2280',
};

export type Promo = {
  code: string;
  label: string;
  type: 'percent' | 'amount' | 'delivery';
  value: number;
  min: number;
};

export const promos: Promo[] = [
  { code: 'CHEFT10', label: '-10 % sur votre commande', type: 'percent', value: 10, min: 3000 },
  { code: 'KARA500', label: '-500 FCFA (Tour Kara)', type: 'amount', value: 500, min: 2500 },
  { code: 'LIVRAISON0', label: 'Livraison offerte', type: 'delivery', value: 0, min: 5000 },
];

export type StatusDef = { id: string; label: string; short: string; hint: string };

export const statusSteps: StatusDef[] = [
  { id: 'recue', label: 'Commande reçue', short: 'Reçue', hint: 'Nous avons bien reçu votre commande.' },
  { id: 'confirmee', label: 'Confirmée', short: 'Confirmée', hint: 'La cuisine a validé votre commande.' },
  { id: 'cuisine', label: 'En cuisine', short: 'Cuisine', hint: 'Ça prépare, ça sent bon.' },
  { id: 'prete', label: 'Prête', short: 'Prête', hint: 'Votre commande est prête et emballée.' },
  { id: 'route', label: 'En route', short: 'En route', hint: 'Le livreur est parti vers vous.' },
  { id: 'livree', label: 'Livrée', short: 'Livrée', hint: 'Bon appétit !' },
];

export const rewards = [
  { id: 'jus', points: 500, label: 'Un jus naturel offert' },
  { id: 'reduc', points: 1500, label: '1 000 FCFA offerts' },
  { id: 'poulet', points: 3000, label: 'Un Poulet Mayo offert' },
];

export const paymentLabels = {
  mixx: 'Mixx by Yas',
  flooz: 'Flooz (Moov)',
  carte: 'Carte bancaire',
  cash: 'Espèces à la livraison',
} as const;

export function productById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function zoneById(id: string | undefined): Zone | undefined {
  return zones.find((z) => z.id === id);
}

export const lastOrderImage = imgTable;
