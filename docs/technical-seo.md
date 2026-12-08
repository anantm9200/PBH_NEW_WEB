# Static pages and technical SEO

The public website keeps its existing React components, page hierarchy, design, and interactive tools. A production build now produces the complete HTML for each published public page, so readers and search crawlers can access its content before JavaScript runs.

## Build and preview

```sh
npm ci
npm run build
npm run verify:seo
npm run preview
```

`npm run preview` uses the static preview server at `http://127.0.0.1:4173`. It checks the same clean URLs, redirects, and missing-page behavior as the hosting configuration. Vite's development server remains available with `npm run dev`; its fallback behavior is not a production HTTP-status test.

`npm run build:client` creates only the Vite application shell. It is useful for development but is not the complete production build. Do not deploy that shell on its own. `npm run prerender` requires a fresh client build; normally use the combined `npm run build` command.

## What the production build does

1. Vite builds the existing application and assets. On Vercel Linux, page generation uses the pinned `@sparticuz/chromium` browser and bundled system libraries, avoiding dependency on a desktop Chrome installation or restored browser cache. Local builds use Puppeteer’s managed Chrome or a compatible installed Chrome.
2. The prerender script fetches each exported content query from the public, published Sanity dataset. It does not use a CMS token, fetch drafts, or fetch leads.
3. A shared content file is created under a content-based filename in `dist/assets`. It initializes `window.__PBH_SANITY__` before React starts. `useSanity` reads that snapshot synchronously, so pages begin with the correct published content rather than sample fallback data.
4. The canonical route list is derived from the same published case, article, and service IDs that the application uses. The existing `cs4` URL is preserved. Arise Ventures uses `/work/arise-ventures`, as selected in the upstream SEO commit, with a permanent redirect from its former encoded-space URL. URL segments are encoded once and decoded safely.
5. Chrome renders each page using the existing components, waits for the content and metadata to be ready, and settles the existing reveal effects. Its isolated capture browser marks sections in view without scrolling through every animation; this capture-only observer is never included in the published JavaScript or visitor runtime. The script saves the complete HTML, metadata, canonical, links, and structured data.
6. The build writes a sitemap containing all indexable canonical pages and `dist/seo-manifest.json` for verification. The source sitemap copied from `public/` is replaced in the build output. Genuine CMS modification timestamps are included only when available.
7. A missing-page document is written as `dist/404.html`. The brand blueprint tool remains accessible with `noindex` and is excluded from the sitemap, matching the upstream SEO commit. Draft privacy and cookie policies are excluded from the sitemap and noindexed until VITE_POLICY_EFFECTIVE_DATE is set. Vercel preview domains have a noindex response header. The administrative route receives a separate client-only, `noindex` shell; administrative data is never captured in the build.

The browser capture blocks third-party network requests. It uses an essential-only cookie choice in its isolated temporary browser storage, does not accept analytics, and removes challenge frames/tokens from captured HTML. This temporary choice is not included in the published page or stored for visitors. Real visitors continue to use the existing consent and anti-spam interfaces.

## Failed builds stop publication

A build fails when required published cases, articles, or site settings are unavailable, Chrome cannot launch, a page throws a browser error, a canonical points to the wrong route, an indexable page has `noindex`, or a case/article heading identifies the wrong content. It also rejects routes with insufficient main content or unresolved loading placeholders. Page HTML is written only after every route passes capture checks.

This is deliberate: a CMS/network/browser failure must not silently replace the website with empty pages or sample projects.

Puppeteer is already a project dependency. The Vercel build uses bundled Linux Chromium; for a local build without Chrome, install Puppeteer’s managed browser separately:

```sh
npx puppeteer browsers install chrome
```

An existing compatible Chrome installation can be selected with `PUPPETEER_EXECUTABLE_PATH`. A local Chrome fallback is supported. The Vercel preview build must confirm Chrome and its operating-system dependencies are available before a production release is approved.

## CMS publishing now requires a rebuild

Public pages and their initial browser content use the same immutable published snapshot. A Sanity edit becomes visible when a new production build is approved and deployed. New CMS pages also need a build before their static URL exists.

Before releasing this change, configure and verify the CMS publication flow:

- Create a Vercel build hook scoped to the correct project and production branch.
- Configure a Sanity webhook for published content creation, update, and deletion. Exclude drafts and unrelated/private document types.
- Keep the hook URL secret; never commit it or put it in public CMS queries, browser code, or build artifacts.
- Trigger an approved preview build, verify its sitemap/page content, and confirm the production release process before enabling automatic production updates.
- Monitor failed builds. Until a successful approved deployment, the last valid published snapshot remains live.

No live build hook or CMS webhook is created by these repository changes. Deploy only to the isolated new repository/project until explicitly approved. Connecting or enabling that release flow remains a pre-release action requiring the user's approval.

## URL and indexing behavior

`src/lib/seoRoutes.js` defines canonical routes, safe URL parsing, and known migration aliases. `vercel.json` applies the concrete redirects, clean URLs, host normalization, and native missing-page handling. There is no wildcard homepage rewrite.

Known old case-study URLs redirect to their corresponding current case. Old posts without a verified replacement return 404; they are not redirected to unrelated homepage content. The obsolete API path in Search Console is also a missing technical URL, not a public page to get indexed.

After an approved deployment, verify the production URLs and statuses again, submit the new sitemap in Search Console and Bing Webmaster Tools, and inspect representative canonical pages. Search engines choose their own crawl and indexing schedules; a passing build confirms eligibility signals and correct page delivery, not guaranteed indexing.
