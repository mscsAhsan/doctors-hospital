# Doctors Hospital & Medical Centre (DHMC) — New Website

React + Vite website for Doctors Hospital & Medical Centre, Lahore, built from the
hospital's own published data (uploaded HTTrack mirror of doctorshospital.com.pk +
live homepage). Layout follows Shalamar Hospital's navigation scene closely (top utility bar,
white header, dropdown sub-menus, Departments mega-menu grouping all 47 DHMC
departments, Services & Facilities grouped Critical care / Diagnostics /
Patient services, Doctors and Patient Services sub-menus, prominent Book
Appointment CTA, stat row, centres of excellence, consultants,
patient-portal section, rich footer columns).

**v4 theme (totally changed):** clean white base, deep emerald green
(#046A4A, matching the hospital signage/windows) + mint tints + charcoal ink,
warm amber accent used sparingly, coral for emergency only. Geometric sans
typography (Plus Jakarta Sans headings + Inter body) — no serif, no gold,
no ivory, no navy/teal. Every page rethemed; nav/mega-menu structure kept.
DHMC's own branding and real data only — no Shalamar content or assets.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview
```

## Deploy (do it yourself)
- **Vercel:** import/upload this folder; framework preset Vite; build `npm run build`,
  output `dist`. `vercel.json` already rewrites all routes to `index.html`, so
  reloading `/doctors` etc. will not 404.
- **Netlify:** build `npm run build`, publish `dist`; `public/_redirects` handles SPA routing.

**v6:** chatbot FAB fixed (a stray `position:relative` override had dropped it
into page flow after the footer); Patient Portal and Hospital Admin rebuilt as
full dashboard apps — dark-emerald sidebar (grouped nav, badges, collapse to
icon rail, mobile drawer), topbar search/notifications/profile, KPI cards,
charts, tables with filters/pagination, detail drawers. Sections live in the
URL (`/portal?s=visits`, `/admin?s=appointments`) so refresh keeps your place.
Public header/footer are hidden inside the dashboards; the chat button stays.

## What's inside
- Home (since-2000 badge, stats, centres of excellence, facilities, consultants,
  patient-portal section, lab packages, news), Departments (47) + detail,
  Doctors directory (132 real consultants, search/filter) + profiles,
  5-step appointment booking (status stays **Requested** until hospital confirms),
  Patient Portal, Admin demo (pipeline, department visibility, inbox, chart),
  About, Lab Packages (9, real test lists), Emergency & Ambulance, News, Contact,
  AI assistant chat (canned, safety rules) + live-chat handoff to inbox.
- Data seeded in `src/data-extracted.json` (extracted from the mirror) merged in
  `src/data.js`; booking/portal/admin sync via localStorage. Demo rows are labelled.
- **Homepage hero (v4):** ONLY the owner-supplied aerial photograph of the
  Doctors Hospital building, full-bleed — no collage, no inset, no second
  hero photo. Optimized to WebP srcset (860/1280/1672w desktop, dedicated
  mobile crop keeping building + signage visible), preloaded in index.html.
  Headline/CTA/search overlay the left side on desktop; on mobile the photo
  sits on top and copy stacks cleanly below it on white.
- **Original DHMC photography** below the hero: department/facility/lab/news
  images, gallery, and 29 real consultant portraits matched by name —
  extracted from the hospital's own website mirror, resized/WebP in
  `public/images/`, lazy-loaded below the fold. Image layout system: fixed
  aspect-ratio boxes everywhere (16/10 cards, 4/3 split images, 4/5 doctor
  portraits, uniform gallery tiles), object-fit cover with focal points, so
  rows stay uniform and nothing stretches. Doctors without a matched photo
  keep an SVG avatar. No Shalamar or third-party images are used.
- **No page-change loading (v4):** there is no loader/spinner/skeleton/
  progress bar anywhere. Home is eager; other route chunks are prefetched on
  link hover/focus/touchstart and idle-prefetched after first paint
  (`src/prefetch.js`), and the Suspense fallback is invisible (null), so
  navigation feels instant.
- Functionalities: global header search (doctors/departments/lab, keyboard
  navigation), hero doctor search, consultant carousel + animated counters,
  doctor finder sort/filter/load-more, booking with progress bar, live summary,
  date chips and slots matched to published clinic timings, portal reschedule/
  cancel with status timeline and demo report download, lab package search with
  expandable test lists and a home-sampling request form, admin appointment
  search/filter plus department AND doctor visibility toggles reflected
  publicly, smarter chat routing by doctor/department name, back-to-top.

## Data notes / conflicts in source
- Beds: site states both **175+** (stats/footer) and **250-bed** (about intro).
  This site uses 175+ (the more repeated figure) — confirm with the hospital.
- No prices were published in the source, so none are shown.
- 8 doctors had no qualifications and 8 no timings in the source; left blank.
- Parts 5 and 7 of the uploaded mirror never arrived; data came from parts
  1, 2, 3, 4, 6, 8, 9 plus the live homepage.

## Limitations
Front-end demo: no real backend/auth/payments; appointments/messages live in
browser localStorage; chat AI is rule-based (no diagnosis/prescription; emergencies
are directed to 042 111 223 377); live chat and video calls are simulated
demos (see above); billing shows no amounts because no prices were published. Connect a real API before production use.
