// SAMPLE CONTENT copied from the design mockup. Replace with real products and real reviews before launch.
export type Product = {
  id: number; brand: string; name: string; category: string;
  price: number; reviews: number; bestSeller: boolean; newArrival: boolean; image: string;
};

const categories = ['Cleansers', 'Toners', 'Moisturizers', 'Serums', 'Mists', 'Oils', 'Sun care', 'Serums'];

export const products: Product[] = categories.map((category, i) => ({
  id: i + 1,
  brand: 'ILIA',
  name: 'Super Serum Skin Tint SPF 40',
  category,
  price: 40,
  reviews: 230,
  bestSeller: i < 4,
  newArrival: i >= 4,
  image: `/images/product-${i + 1}.webp`,
}));

export const reviews = [
  { name: 'Olivia R.', title: '"I’ve Never Had Skin Like This Before!"', body: '"After just one week of using Glamorify, my skin feels smoother, brighter, and more hydrated than ever! The ingredients feel luxurious, and I can already see the difference. I’m never going back to my old skincare routine."' },
  { name: 'Emma L.', title: '"A routine I look forward to."', body: '"Simple, beautiful, and lovely to use. The cleanser and moisturizer are now the two things I never skip."' },
  { name: 'Sofia M.', title: '"A little luxury every day."', body: '"From the textures to the packaging, everything feels special. It is my new evening ritual."' },
];
