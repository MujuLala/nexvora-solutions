# Roadmap — Nexvora homepage redesign v2
- [x] Remove hero right-side illustration; smaller headline; no outline text
- [x] Heading font: Bricolage Grotesque (user choice)
- [x] Minimal yellow everywhere (yellow only in the small dots/accents)
- [x] New premium buttons
- [x] Premium footer
- [x] Work images not cropped (all four projects show in full)
- [x] Replace basic charts with one animated illustration per section (Growth, Technology)
- [x] Monochrome service illustrations, process, FAQ, contact cleanup
- [x] Verify desktop + mobile screenshots (fixed: tool pills were clipped/overlapping on phones — chip cloud on mobile, orbiting rings on desktop)

# Roadmap — pre-launch polish
- [x] Quote form no longer stuck dim after arriving from another page (strict-mode `gsap.from` → `fromTo` + context revert)
- [x] Hero "Scroll" cue moved above the assistant bubble; assistant rebuilt with GSAP (open/close timeline, magnetic launcher, message entrances)
- [x] Dashboard: Content & menu, SEO & social, Branding (logo/favicon), Cache & speed (Settings)
- [x] Per-page meta title/description/OG thumbnail/noindex + JSON-LD (Organization, LocalBusiness, WebSite, FAQPage, BreadcrumbList, ItemList, CreativeWork, custom)
- [x] Portfolio: 4 per row, search, category filter, pagination
- [x] Rolling yellow hover (GSAP `Roll`) on menu + footer links; mega-menu icon circles turn yellow
- [x] Self-hosted font (next/font), images → WebP (bundled + uploads converted by sharp), SVG logo kept
- [ ] Connect database (leads/projects/site.json currently live in .data/ JSON files)
