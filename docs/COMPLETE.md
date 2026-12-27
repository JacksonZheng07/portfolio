# What "complete" means

`npm run complete` builds the site and checks the lines below. Whether every project has a case study worth reading (1, 4) still takes a person. The build loop is: run it, fix the first failure, run it again. The site is complete when it prints no failures.

## The bar

A recruiter with one minute should leave knowing what Jackson builds. An engineer with ten should be able to run something, change it, and see why it behaves that way.

## Content

1. Every project has a case study, including the private Dealwire work and Impact Trails.
2. Every outbound link opens for a logged-out visitor. No link points at a private repo.
3. `/resume/` exists, prints cleanly, and its PDF is generated from the same data as the page.
4. Coursework is on the experience page.

## The lab

5. `/lab/` has three working experiments, each tied to a real project and each running real code in the browser:
   a cache under load (Dealwire), room matching (Hermit) and a language you can step through (PyStruct).
6. The algorithms are unit tested against brute force or known answers, and nothing a visitor types can crash or freeze the page.
7. Every control works from the keyboard and results are readable without the graphics.
8. The home page hero is the load experiment running live.

## Reach

9. Every page has its own title, description, canonical URL and 1200×630 share image.
10. `sitemap.xml` lists every page and `robots.txt` points to it. The home page and every project carry structured data.

## Quality, on every page

11. No horizontal overflow at 360, 768 and 1440.
12. No console errors, no broken internal links or anchors.
13. No serious or critical axe violations.
14. No text smaller than 11px.
15. All content is visible without JavaScript and with reduced motion.
16. LCP under 2.5s and CLS under 0.1 on a throttled phone.
17. Lint, types and unit tests pass, and CI runs all of this on every pull request.
