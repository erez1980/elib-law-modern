# elib-law-modern

Website of the family-law attorney Elizabeth Barazani-Dadon (elib-law.co.il). Astro static site, Hebrew, RTL.
A merge to `main` deploys to production through GitHub Pages.

## Before any merge

Every PR is reviewed automatically by Sol 6.2 (Azure Foundry). Wait for the `Sol code review` status on the
last commit, check each finding against the code, fix it or answer it in the PR, and run the review again.
`error` or a missing status means the PR was not reviewed. After three rounds without agreement, bring the
dispute to Erez. Once the review is complete and its findings are handled, merge without asking Erez,
legal content included. Steps: [docs/PR_REVIEW.md](docs/PR_REVIEW.md).

## Constraints

- Internal links go through `withBase()` in `src/utils/url.ts` and end with a slash.
- The CSP is set in `astro.config.mjs`. Inline `style=""` attributes and new `is:inline` scripts break under it.
- `src/data/testimonials.ts` holds only real client quotes, given with consent. Never add samples.
- Check any change to a legal statement against an official source. The Sol review cannot verify the law.
- GitHub Pages cannot set HTTP response headers.
