# Skin care storefront

Vite + React + TypeScript. A preview store: there is no checkout or backend.

    npm install
    npm run dev      # http://localhost:5173
    npm test
    npm run build    # static site in dist/

## Admin demo
Open `#/admin`. Login: `admin@glamorify.example` / `demo1234`.

**This is not secure.** The password is in the public JavaScript, and data is saved only in the visitor's own browser.
Real use needs a backend with server-side login and a database.

## Before publishing
- Layout is based on a design by Uix Shuvo. Check that you have the right to use it.
- Photos in `public/images/` are cropped from the mockup (low resolution, not licensed to you). Replace them.
- Products, ratings and reviews in `src/data.ts` are samples. ILIA is a real brand.
- Check the dermatologist, recycling and cruelty-free claims, and the discount code, are true.
