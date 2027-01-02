# elib-law-modern

Website of the family-law attorney Elizabeth Barazani-Dadon (elib-law.co.il). Astro static site, Hebrew, RTL.
A merge to `main` deploys to production through GitHub Pages.

## Before any merge

Every PR is reviewed automatically by Sol 6.2 (Azure Foundry). Wait for the `Sol code review` status on the
last commit, check each finding against the code, fix it or answer it in the PR, and run the review again.
`error` or a missing status means the PR was not reviewed. After three rounds without agreement, bring the
dispute to Erez. Once the review is complete and its findings are handled, merge without asking Erez, except a PR
that adds or changes legal content: that one waits for Erez's approval. Steps: [docs/PR_REVIEW.md](docs/PR_REVIEW.md).

## Constraints

- Internal links go through `withBase()` in `src/utils/url.ts` and end with a slash.
- The CSP is set in `astro.config.mjs`. Inline `style=""` attributes and new `is:inline` scripts break under it.
- `src/data/testimonials.ts` holds only real client quotes, given with consent. Never add samples.
- Do not change the substance of a legal statement without the attorney's approval.
- GitHub Pages cannot set HTTP response headers.
