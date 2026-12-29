// avéya catalogue, described from the packaging. PRICES ARE PLACEHOLDERS: set the real ones before launch.
export type Product = {
  id: number; brand: string; name: string; category: string;
  price: number; reviews: number; bestSeller: boolean; newArrival: boolean; image: string;
  /** Photos fill the card edge to edge and sit framed on the product page instead of blending into the backdrop like the cut-out bottles. */
  photo?: boolean;
  /** Extra angles for the product page gallery, shown after `image`. */
  gallery?: string[];
  intro?: string;
};

export const products: Product[] = [
  { id: 1, brand: 'avéya', name: 'Botanical Cleanser', category: 'Cleansers', price: 40, reviews: 0, bestSeller: false, newArrival: true, photo: true,
    image: '/images/cleanser.webp', gallery: ['/images/cleanser-pump.webp'],
    intro: 'Gentle foaming daily wash with green tea and botanical extracts. 200 ml.' },
  { id: 2, brand: 'avéya', name: 'Skin Scrub Serum', category: 'Serums', price: 40, reviews: 0, bestSeller: false, newArrival: true, photo: true,
    image: '/images/scrub-serum.webp', gallery: ['/images/dropper.webp'],
    intro: 'Exfoliating botanical suspension. 30 ml.' },
  { id: 3, brand: 'avéya', name: 'Natural Deodorant', category: 'Deodorant', price: 28, reviews: 0, bestSeller: false, newArrival: true, photo: true,
    image: '/images/deodorant.webp', gallery: ['/images/deodorant-trio.webp'],
    intro: 'Natural deodorant in a 34 ml carton, from a brand born by the sea.' },
  { id: 4, brand: 'avéya', name: 'Natural Body Mist', category: 'Mists', price: 40, reviews: 0, bestSeller: false, newArrival: true, photo: true,
    image: '/images/body-mist.webp',
    intro: 'Natural body mist. 130 ml.' },
];

// Only real customer reviews belong here.
export const reviews: { name: string; title: string; body: string }[] = [];
