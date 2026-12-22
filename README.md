# Doctors Hospital & Medical Centre (DHMC) — New Website

React + Vite website for Doctors Hospital & Medical Centre, Lahore, built from the
hospital's own published data (uploaded HTTrack mirror of doctorshospital.com.pk +
live homepage). Layout follows Shalamar Hospital's navigation scene closely (top utility bar,
white header, dropdown sub-menus, Departments mega-menu grouping all 47 DHMC
departments, Services & Facilities grouped Critical care / Diagnostics /
Patient services, Doctors and Patient Services sub-menus, prominent Book
Appointment CTA, serif-italic section headlines, stat row, centres of
excellence, consultants, patient-portal section, rich footer columns) on a
white background with a professional navy (#0B3556) + teal (#0E7C86) palette.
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
- **SVG-only visuals** — no photos. To use real photos later, replace the `Scene`
  and `Avatar` components in `src/components.jsx` with `<img>` tags pointing at
  optimized WebP files in `public/images/`.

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
