/** Sample campaigns and clients. Replace these with real DeepTown work. */

export const WHATSAPP_NUMBER = '233207926310';

export const PRICES = {
  video: 329,
  flyer: 99,
  pack5: 1000,
  pack12: 2100,
} as const;

export function money(amount: number) {
  return new Intl.NumberFormat('en-GH', {
    style: 'currency',
    currency: 'GHS',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const slides = [
  {
    id: 'brand',
    title: 'Turn Your Brand into Ads',
    cta: 'See Packages',
    to: '/pricing',
    scene: 'brand',
  },
  {
    id: 'film',
    title: 'Films up to 60 Seconds',
    cta: 'Buy a Video',
    to: '/pricing?buy=video',
    scene: 'film',
  },
  {
    id: 'flyer',
    title: 'Flyers That Feel Finished',
    cta: 'Get a Flyer',
    to: '/pricing?buy=flyer',
    scene: 'flyer',
  },
] as const;

export type SceneName = (typeof slides)[number]['scene'];

export type ArtId = 'market' | 'skin' | 'kickoff' | 'lunch' | 'house' | 'checkup';
export type Ad = {
  id: string;
  title: string;
  blurb: string;
  format: 'Video' | 'Flyer';
  badge?: 'NEW' | 'HOT';
  art: ArtId;
};

export type Client = {
  id: string;
  name: string;
  logo: string;
};

export type Plan = {
  id: string;
  group: 'single' | 'pack' | 'enterprise';
  name: string;
  price: number | null;
  detail: string;
  points: string[];
  save?: number;
  popular?: boolean;
  cta: string;
};

export const ads: Ad[] = [
  {
    id: 'market',
    title: 'Night Market',
    blurb: 'A launch film for a late-night offer.',
    format: 'Video',
    badge: 'NEW',
    art: 'market',
  },
  {
    id: 'skin',
    title: 'Glass Skin',
    blurb: 'A product film for a new drop.',
    format: 'Video',
    art: 'skin',
  },
  {
    id: 'kickoff',
    title: 'Kickoff',
    blurb: 'A short spot for a class launch.',
    format: 'Video',
    badge: 'HOT',
    art: 'kickoff',
  },
  {
    id: 'lunch',
    title: 'Lunch Rush',
    blurb: 'A weekday offer flyer.',
    format: 'Flyer',
    badge: 'HOT',
    art: 'lunch',
  },
  {
    id: 'house',
    title: 'Open House',
    blurb: 'A short listing film.',
    format: 'Video',
    art: 'house',
  },
  {
    id: 'checkup',
    title: 'Checkup',
    blurb: 'An appointment flyer.',
    format: 'Flyer',
    art: 'checkup',
  },
];

export const clients: Client[] = [
  { id: 'nobel', name: 'Nobel', logo: '/clients/nobel.png' },
  { id: 'ymca', name: 'Ghana YMCA', logo: '/clients/ymca.png' },
  { id: 'greenbrain', name: 'Greenbrain Tech', logo: '/clients/greenbrain.png' },
];

const save5 = PRICES.video * 5 + PRICES.flyer * 3 - PRICES.pack5;
const save12 = PRICES.video * 12 + PRICES.flyer * 8 - PRICES.pack12;

export const plans: Plan[] = [
  {
    id: 'video',
    group: 'single',
    name: 'Video',
    price: PRICES.video,
    detail: '60 seconds max',
    points: ['One video', '60 seconds maximum', 'A launch, offer, or visit'],
    cta: 'Buy',
  },
  {
    id: 'flyer',
    group: 'single',
    name: 'AI flyer',
    price: PRICES.flyer,
    detail: 'One finished flyer',
    points: ['One AI flyer', 'For an offer, menu, or event'],
    cta: 'Buy',
  },
  {
    id: 'pack-5',
    group: 'pack',
    name: '5 videos + 3 flyers',
    price: PRICES.pack5,
    detail: 'A month of posts for a small team',
    points: ['5 videos, 60 seconds each', '3 AI flyers'],
    save: save5,
    popular: true,
    cta: 'Subscribe',
  },
  {
    id: 'pack-12',
    group: 'pack',
    name: '12 videos + 8 flyers',
    price: PRICES.pack12,
    detail: 'A fuller month of content',
    points: ['12 videos, 60 seconds each', '8 AI flyers'],
    save: save12,
    cta: 'Subscribe',
  },
  {
    id: 'enterprise',
    group: 'enterprise',
    name: 'Enterprise',
    price: null,
    detail: 'Unlimited posts a month',
    points: ['Videos and flyers, scoped with you', 'A direct line to the team'],
    cta: 'Talk to us',
  },
];

export function findPlan(id: string | null) {
  if (!id) return null;
  return plans.find((plan) => plan.id === id) ?? null;
}

export function whatsappHref(plan: Plan) {
  const text =
    plan.price == null
      ? 'Hi DeepTown, I want to talk about the Enterprise package.'
      : `Hi DeepTown, I want the ${plan.name} package (${money(plan.price)}).`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
