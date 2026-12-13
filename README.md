# Fardanu Fibri Alfarizi – portfolio

Run `npm ci` and `npm run dev` to preview at http://localhost:3000.

## Checks

- `npm run typecheck`
- `npm test` runs Playwright against the local server or starts it if needed. Use Microsoft Edge on Windows. On other platforms run `npx playwright install chromium` first.

## Build

`npm run build` writes a static site to `out/` for GitHub Pages. Preview it with `npx serve out`. There is no `npm start` because the site is fully static.

## Publishing

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds with `SITE_URL=https://fardanufa.github.io` and publishes to GitHub Pages at https://fardanufa.github.io. Repository Settings → Pages → Source must be set to **GitHub Actions** once.

`SITE_URL` sets the canonical link, social image URLs and sitemap, so change it in the workflow if the site moves to another origin. Without it the sitemap is empty and the metadata points at localhost.

Edit contact links and project details in `app/page.tsx`. The social preview image is `public/portfolio.png` (1200 × 630).
