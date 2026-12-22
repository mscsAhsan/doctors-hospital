# Doctors Hospital & Medical Centre (DHMC) — New Website

React + Vite website for Doctors Hospital & Medical Centre, Lahore, built from the
hospital's own published data (uploaded HTTrack mirror of doctorshospital.com.pk +
live homepage). Layout follows Shalamar Hospital's navigation scene closely (top utility bar,
white header, dropdown sub-menus, Departments mega-menu grouping all 47 DHMC
departments, Services & Facilities grouped Critical care / Diagnostics /
Patient services, Doctors and Patient Services sub-menus, prominent Book
Appointment CTA, serif-italic section headlines, stat row, centres of
excellence, consultants, patient-portal section, rich footer columns) on a
white/ivory background with a premium deep-navy + teal + gold-accent palette, serif-italic headlines, rounded photo cards and scroll-reveal animations (v3).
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
- **Original DHMC photography** (v3, at the owner's request): hero clinical
  photo + aerial hospital inset, department/facility/lab/news images, gallery,
  and 29 real consultant portraits matched by name — all extracted from the
  hospital's own website mirror (`doctorshospital.com.pk/wp-content/uploads`),
  resized and converted to WebP in `public/images/` (~1.7 MB total, lazy-loaded
  below the fold, hero uses srcset). Doctors without a matched photo keep an
  SVG avatar. No Shalamar or third-party images are used.
- Functionalities (v3): global header search (doctors/departments/lab, keyboard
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
browser localStorage; chat is rule-based (no diagnosis/prescription; emergencies
are directed to 042 111 223 377). Connect a real API before production use.
