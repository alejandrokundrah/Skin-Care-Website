// SAMPLE CONTENT adapted from the design mockup. The AVÉYA deodorant uses the supplied packaging photos; its price, review count and the seven ILIA items below are still placeholders — replace them with real catalogue data before launch.
export type Product = {
  id: number; brand: string; name: string; category: string;
  price: number; reviews: number; bestSeller: boolean; newArrival: boolean; image: string;
  /** Photos fill the card edge to edge and sit framed on the product page instead of blending into the backdrop like the cut-out bottles. */
  photo?: boolean;
  /** Extra angles for the product page gallery, shown after `image`. */
  gallery?: string[];
  intro?: string;
};

const placeholders = ['Toners', 'Moisturizers', 'Serums', 'Mists', 'Oils', 'Sun care', 'Serums'];

export const products: Product[] = [
  {
    id: 1,
    brand: 'AVÉYA',
    name: 'Natural Deodorant',
    category: 'Deodorant',
    price: 28,
    reviews: 128,
    bestSeller: true,
    newArrival: true,
    image: '/images/aveya-closeup.webp',
    gallery: ['/images/aveya-trio.webp'],
    photo: true,
    intro: 'Natural deodorant in a 34 ml carton, from a brand born by the sea.',
  },
  ...placeholders.map((category, i) => ({
    id: i + 2,
    brand: 'ILIA',
    name: 'Super Serum Skin Tint SPF 40',
    category,
    price: 40,
    reviews: 230,
    bestSeller: i < 3,
    newArrival: i >= 3,
    image: `/images/product-${i + 2}.webp`,
  })),
];

export const reviews = [
  { name: 'Olivia R.', title: '"I’ve Never Had Skin Like This Before!"', body: '"After just one week of using Glamorify, my skin feels smoother, brighter, and more hydrated than ever! The ingredients feel luxurious, and I can already see the difference. I’m never going back to my old skincare routine."' },
  { name: 'Emma L.', title: '"A routine I look forward to."', body: '"Simple, beautiful, and lovely to use. The cleanser and moisturizer are now the two things I never skip."' },
  { name: 'Sofia M.', title: '"A little luxury every day."', body: '"From the textures to the packaging, everything feels special. It is my new evening ritual."' },
];
