# Jerome Misa: portfolio

My personal portfolio, built with Next.js and TypeScript. It is exported as a static site for GitHub Pages and served at [jeromemisa.jcmd.online](https://jeromemisa.jcmd.online).

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Build it

```
npm run lint
npm run build
```

The static site is written to `out/`.

## Deploy it

Every push to `main` runs `.github/workflows/deploy.yml`. It installs the packages, runs lint and the build, and publishes `out/` to GitHub Pages. If a step fails, the live site stays as it was. To deploy without a push, open the Actions tab, choose "Deploy to GitHub Pages" and press "Run workflow".

This needs two settings under Settings > Pages in the repository: "Source" set to "GitHub Actions", and the custom domain.

The copyright year is set when the site is built, so run the workflow by hand each January to update it.

## Edit the content

All text and links live in `src/content/site.ts`.
