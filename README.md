# avéya storefront

Vite + React + TypeScript. A preview store: there is no checkout or backend.

    npm install
    npm run dev      # http://localhost:5173
    npm test
    npm run build    # static site in dist/

## Admin demo
Open `#/admin`. Login: `admin@aveya.example` / `demo1234`.

**This is not secure.** The password is in the public JavaScript, and data is saved only in the visitor's own browser.
Real use needs a backend with server-side login and a database.

## Before publishing
- Layout is based on a design by Uix Shuvo. Check that you have the right to use it.
- Prices in `src/data.ts` are placeholders.
- The product images look AI-generated and some label text is garbled. Use real product photography.
- Add real descriptions, ingredients, shipping and returns. Add only real customer reviews.
