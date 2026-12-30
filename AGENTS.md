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

## Build environment

`bun run build` and preview deploys need a `.env` in the worktree (copy it from the main
checkout). `integrations/required-env.ts` fails the build and names every missing variable;
`dev` and `check` run without it. Mark build-required variables `@required` in
`.env.schema` too; a test keeps both lists equal.

`bun run test` needs it too: one test checks the generated contact details and fails
without them.

## Checks before deploy and merge

There is no CI. `bun run deploy` runs `predeploy` first: a clean-tree check, `check`, then
`test`. Any change to a tracked file stops it, as does an untracked file in `src/`,
`public/`, `integrations/` or a root `*.config.*`; other untracked files do not. Add a new
build input directory to `check:clean`. Calling `cf deploy` directly skips all of this, and
`--prebuilt` uploads an existing build that the checks never saw.

`wt merge` runs `check` and `test` through the `pre-merge` hook in `.config/wt.toml`.
The owner has to approve it with `wt config approvals add`, once and again whenever the
command changes. Until then `wt merge` stops in a non-interactive shell; in a terminal it
asks, and answering no merges without the checks. Agents never approve it, and never pass
`--yes` or `--no-hooks` unless the owner allows it.

## Prerendering and hostnames

The site is `output: "static"`. Of our routes, only `/api/*` and the 404 page set
`prerender = false` and run in the Worker (the 404 page also loads its images from the
adapter's `/_image/` endpoint). Everything else is a static asset, so its headers belong
in `public/_headers`, which does not apply to Worker responses.

One Worker serves every hostname from the same files, and no code looks at the hostname.
`links.kroeppl.ch` shows the links page through two URL Rewrite Rules on the Cloudflare
zone (static path rewrites that keep the address bar):

| When incoming requests match                                                    | Rewrite path to |
| ------------------------------------------------------------------------------- | --------------- |
| `(http.host eq "links.kroeppl.ch" and http.request.uri.path eq "/")`            | `/links/`       |
| `(http.host eq "links.kroeppl.ch" and http.request.uri.path in {"/en" "/en/"})` | `/en/links/`    |

They live in the zone ruleset "URL rewrites" (phase `http_request_transform`; dashboard:
Rules → Transform Rules), not in this repo, and no deploy creates or changes them. Without
them `links.kroeppl.ch/` shows the home page. Read them with
`bunx cf rulesets entrypoint get http_request_transform -z kroeppl.ch`. `www` works the same
way: a Redirect Rule in the zone ruleset "Redirect rules" sends it to the apex.

Preview Workers are not on the zone, so check `/links/` there. Give a new
subdomain its own rules instead of routing it in middleware, which runs at build time for
prerendered pages and never sees the visitor's hostname.

## Worker logs

`/api/contact/` logs one `contact_failure` line per failure that is ours or an upstream's,
never visitor input, secrets or caught errors (their messages can contain the bot token
URL). Keep `invocationLogs: false`: invocation logs store the IP address and headers of
every Worker request, and the privacy page says that reveal requests are not stored.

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
