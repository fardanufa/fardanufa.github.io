# Fardanu Fibri Alfarizi – portfolio

Run `npm ci` and `npm run dev` to preview at http://localhost:3000.

## Checks

- `npm run typecheck`
- `npm test` runs Playwright against the local server or starts it if needed. Use Microsoft Edge on Windows. On other platforms run `npx playwright install chromium` first.
- `npm run build` then `npm start` serves the production build. Stop the dev server first if using the same port.

## Publishing

Set `SITE_URL` to the full public origin (including `https://`) before building. On Vercel the production hostname is used automatically unless overridden. This sets the canonical link, social image URLs and sitemap. Without a public origin the sitemap is empty and image previews use localhost.

Edit contact links and project details in `app/page.tsx`. The social preview image is `public/portfolio.png` (1200 × 630).
