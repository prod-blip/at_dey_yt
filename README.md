# Atul Pandey

A companion site for Atul’s YouTube videos. The first resource is the [12-week workbook](/resources/12-week-workbook/).

## Preview locally

Use Node.js 22.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. To check the production export, run `npm run build`, then `python3 -m http.server 4173 --directory out`. Open `http://localhost:4173/resources/12-week-workbook/` directly.

## Deploy on Vercel

Import this repository into Vercel with the repository root as the Root Directory. The checked-in `vercel.json` selects the **Other** preset and publishes the static `out` directory from `npm run build`. Use Node.js 22 and leave Environment Variables empty. After deployment, paste `https://<your-domain>/resources/12-week-workbook/` into the YouTube video description.

- [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json)
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)

## Publish a video resource

Edit [lib/resources.ts](lib/resources.ts). Add the first video’s URL as `youtubeUrl` on `featuredResource`. To publish another resource, add its title, unique slug, description, and type to `resources`. Store downloadable files under `public/downloads/` and reference them as `/downloads/filename.ext` in the entry’s `downloads` list.

Each entry gets a card and a direct `/resources/<slug>/` page. For an interactive tool, create its component and register it by slug in [app/resources/[slug]/page.tsx](app/resources/%5Bslug%5D/page.tsx). The workbook saves to the viewer’s browser and offers an editable Word workbook, JSON backup, Markdown, and print exports. The blank Word copy is in `public/downloads/12-week-workbook.docx`. To refresh it after editing `lib/workbook-docx.ts`, open an empty workbook in a fresh browser profile, export Word, and replace the blank copy.
