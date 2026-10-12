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

export type Ad = {
  id: string;
  title: string;
  blurb: string;
  badge?: 'NEW' | 'HOT';
  video: string;
  poster: string;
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

function adMedia(name: string) {
  return { video: `/videos/ads/${name}.mp4`, poster: `/videos/ads/${name}.jpg` };
}

export const ads: Ad[] = [
  {
    id: 'market-gold',
    title: 'Market Gold',
    blurb: 'A fashion film set in an open-air market.',
    badge: 'NEW',
    ...adMedia('fabric-market'),
  },
  {
    id: 'leather-sneakers',
    title: 'Leather Sneakers',
    blurb: 'A spotlight product film for a new pair.',
    ...adMedia('leather-spotlight'),
  },
  {
    id: 'jbl-headphones',
    title: 'JBL Headphones',
    blurb: 'A product film on black obsidian.',
    badge: 'HOT',
    ...adMedia('jbl-headphones'),
  },
  {
    id: 'silver-platter',
    title: 'Silver Platter',
    blurb: 'A dinner-party film for a premium venue.',
    ...adMedia('silver-platter'),
  },
  {
    id: 'bomber-jacket',
    title: 'Bomber Jacket',
    blurb: 'Close detail for a seasonal drop.',
    ...adMedia('bomber-jacket'),
  },
  {
    id: 'brown-cap',
    title: 'Brown Cap',
    blurb: 'A short product loop for a headwear line.',
    badge: 'HOT',
    ...adMedia('brown-cap'),
  },
  {
    id: 'fedora',
    title: 'Fedora',
    blurb: 'A spotlight film for a classic hat.',
    ...adMedia('fedora-spotlight'),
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
