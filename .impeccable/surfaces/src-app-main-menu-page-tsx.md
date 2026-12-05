---
version: 1
slug: "src-app-main-menu-page-tsx"
primary_target: "src/app/(main)/menu/page.tsx"
related_targets: ["src/app/(main)/menu/manage/page.tsx"]
---

# Public weekly menu (/menu) and weekly menu editor (/menu/manage)

**Mode:** Read (public menu); Operate (admin editor). Code-led.

**Audience and job:** 50–200 Cosmo Trade staff, mostly on phones, no login. They open
the page to see what is served today and this week. Admin enters one week at a time
(Mon–Fri × 1-р хоол, 2-р хоол, Зууш, Уух зүйл) plus the two shift times.

**Constraints:** open to the whole internet, `noindex`. Same menu for both shifts.
Kiosk and voting hidden (menu.* host now serves this page). Empty week, weekend and
blank cell states per the shape brief. Approved canvas:
https://claude.ai/artifact/PXsvTpQeLuaKWFm8CpAmqP (concept A, phone + desktop).

## Direction contract

THESIS: The week is the menu. One timetable, today found for you; refuses the
card-per-dish food app with photos, ratings and voting.

OWN-WORLD: Cosmo brand guideline (BrandGuideline26, via cosmo.mn apps/web/DESIGN.md):
IBM Plex Sans headings, Roboto body; ink #1f2b3d on white with paper #f5f6f8 panels,
Deep Blue #1b4d7f marks today (head band), brand-100 #ebf1f7 for today's cells.
Soft corners (cards 20px, controls 10px). Cards are set apart by paper background, never
a border; hairlines only inside tables and list rows. Type from the type-* tokens. No
shadows, no breadcrumbs.

STORY: Visitor sees today's four dishes and the shift times without tapping, then
scans the rest of the week; admin pastes the week from Excel and saves.

FIRST VIEWPORT: Phone: wordmark bar, title + date range, two shift times, then
today's day block already scrolled into view with a night header. Desktop: title
row with shift-time box at right, full 4×5 timetable below, today's column in night.

FORM: Timetable (concept A, position 1 of 3), seed:a117c8edea631aa8.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
