Always run `cf previews deploy` after implementing changes and check result yourself via tool or browser before you present it to the user.

## Generated code

`src/generated/` is gitignored and written by the build integrations on every
`astro sync`, `dev`, and `build`. Always go through the package scripts
(`bun run dev|build|check|test|typecheck`); the pre-commit hook runs `astro sync` first.

## Type checking `.astro` files

`vp check` skips type errors in `.astro` files, even when they are passed explicitly.
`bun run typecheck` covers them (and all `.ts`) with `tsrs`, the compiler bundled with
vite-plus, using the content mapper in `tsconfig.astro.json`. `check` and the pre-commit
hook run it too. Keep `contentMappers` out of `tsconfig.json`: it makes `vp check` fail.
Drop the separate config and pass once vite-plus ships
[oxc#31011](https://github.com/oxc-project/oxc/pull/31011)
(tracked in [vite-plus#3476](https://github.com/voidzero-dev/vite-plus/issues/3476)).

## Prerendering and hostnames

The site runs `output: "server"` and routes the links subdomain in `src/middleware.ts`.
Astro forbids rewriting an on-demand route to a prerendered one (`ForbiddenRewrite`),
so a page the middleware rewrites to must stay on-demand; bake its data at build time
instead of setting `prerender = true`.

## Links and icons

Links live in `src/content/links.ts`; array order is display order. Icons are SVG files in
`src/icons/`, imported there as Astro components. Copy in only the icons used, without
`role` or `<title>`: `LinkIcon.astro` renders them as decorative.

## Reveal is anti-crawler by design

The `reveal` integration (`src/reveals/`, `integrations/reveals.ts`,
`src/components/Reveal.astro`, `/api/reveals/[id]`) exists to show legally required
contact details to humans while making them as hard as possible for crawlers and
AI to read. The address, email and phone are baked into SVG outlines at build
time; the page ships no text, the button is empty with no ARIA label, and the
payload loads only after page load or on click. The low accessibility/SEO scores
on `/impressum/` are deliberate — do not add fallback text, ARIA state, or
crawlable copies to "fix" them. Do not re-add that work to the plan.

## Unlighthouse v1 beta caveats

Use `unlighthouse.config.ts` for production and `unlighthouse.preview.config.ts`
with `UNLIGHTHOUSE_SITE` for a preview Worker.

- Preview Workers send `X-Robots-Tag: noindex`; omit the SEO category for preview scans.
- `sitemap.xml` always lists production URLs (`Astro.site` comes from build-time `siteUrl`),
  so preview scans need `scanner.sitemap: false` and the HTML crawler.
- Canonical and `x-default` alternates point at production. Set
  `scanner.ignoreI18nPages: false` or `--enable-i18n-pages`, otherwise preview scans
  audit zero routes.
- `defineUnlighthouseConfig` types are broken in `1.0.0-beta.1` (`TS2349`); export a
  plain config object instead.
- The 0.x config guide does not apply to v1: config `hooks`, Puppeteer options,
  dynamic/custom sampling and legacy robots.txt rules are ignored. Node >= 24.13.1 required.
