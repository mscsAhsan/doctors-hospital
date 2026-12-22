import extracted from './data-extracted.json';

export const HOSPITAL = {
  name: 'Doctors Hospital & Medical Centre',
  short: 'DHMC',
  city: 'Lahore, Pakistan',
  since: 2000,
  phone: '042 111 223 377',
  phoneHref: 'tel:+9242111223377',
  phones: ['042 111 223 377', '042-35302701-14'],
  roboticPhone: '0329-1223377',
  email: 'info@dhmc.com.pk',
  hours: 'Open 24 hours, every day',
  address: extracted.hospital?.address || 'Doctors Hospital & Medical Centre, Lahore, Pakistan',
  tagline: 'The Leading Healthcare Provider in Pakistan',
  ...Object.fromEntries(Object.entries(extracted.hospital || {}).filter(([, v]) => v && typeof v === 'string')),
};
HOSPITAL.name = 'Doctors Hospital & Medical Centre'; HOSPITAL.phone = '042 111 223 377'; HOSPITAL.email = 'info@dhmc.com.pk';

export const STATS = [
  { value: '175+', label: 'Bedded hospital' },
  { value: '24/7', label: 'Emergency service' },
  { value: '200+', label: 'Specialities & sub-specialties' },
  { value: '2,000,000+', label: 'Patients treated' },
];
export const ABOUT = extracted.hospital?.about || [];
export const FEATURED_DEPTS = ['Cardiology','Robotic Surgery','Cancer Center','Obstetrics & Gynecology','Orthopaedic & Trauma Surgery','Gastroenterology','Nephrology','Pediatrics','Radiology & Diagnostic Imaging'];
export const MORE_STATS = [
  { value: '100,000+', label: 'Surgeries performed' },
  { value: '18,000+', label: 'Bypasses performed' },
  { value: '2000', label: 'Serving Lahore since' },
];

const FALLBACK_DEPARTMENTS = [
  ['Primary Care', 'Doctors who look after your overall wellness, with specialist clinics and structured follow-up care.'],
  ['Heart & Vascular', 'A complete approach to heart care, including cardiac care units and advanced cardiac imaging.'],
  ['Surgical Services', 'Surgical treatments across medical specialties, with advanced operating facilities.'],
  ["Women's Health", 'Purpose-built facilities for obstetrics, gynaecology and women’s health needs.'],
  ['Gastrointestinal Health', 'Care for stomach and digestive issues, from pancreas to liver services.'],
  ['Spine & Ortho', 'Advanced treatment by orthopaedic specialists and surgeons.'],
  ['Cancer Center', 'Personalised cancer care at every step of treatment.'],
  ['Robotic Surgery', 'Pioneers of robotic surgery in Pakistan — smaller incisions, faster recovery.'],
  ['Interventional Radiology', 'Innovative image-guided procedures and treatment.'],
  ['Pain & Regenerative Medicine', 'Non-surgical pain relief, spine care and regenerative therapies.'],
  ['Radiology & Diagnostics', 'MRI, CT, ultrasound, mammography, PET scan, echocardiography and ETT.'],
  ['Dialysis Centre', 'Haemodialysis, peritoneal dialysis support and vascular access care.'],
  ['Emergency & Ambulance', '24/7 emergency department with ALS/BLS ambulance and rapid response teams.'],
  ['Laboratory Services', 'Health screening panels and laboratory testing for the whole family.'],
  ['Paediatrics & Neonatal Care', 'Paediatric ICU and a fully equipped neonatal nursery unit.'],
  ['Critical Care', 'Medical and surgical ICUs and CCU for critical and specialised care.'],
].map(([name, summary]) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), summary, services: [] }));

export const DEPARTMENTS = (extracted.departments?.length >= 8 ? extracted.departments : FALLBACK_DEPARTMENTS)
  .map(d => ({ services: [], ...d, slug: d.slug || d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));

export const DOCTORS = (extracted.doctors || []).filter(d => d && d.name)
  .map((d, i) => ({ id: 'doc-' + i, specialty: 'Consultant', qualifications: '', department: '', timings: '', ...d }));

const FALLBACK_PACKAGES = [
  { name: 'Executive Health Checkup', tests: ['Complete blood count (CBC)', 'Blood group + Rh factor', 'Fasting blood sugar', 'Liver function tests', 'Kidney function tests', 'Lipid profile', 'TSH', 'Urine complete examination', 'Ultrasound whole abdomen + pelvis', 'Chest X-ray', 'ECG'] },
  { name: 'Basic Health Checkup', tests: ['Complete blood count (CBC)', 'Blood group + Rh factor', 'Fasting blood sugar', 'Blood urea', 'Serum cholesterol', 'SGOT / SGPT', 'Urine complete examination', 'Chest X-ray P/A view', 'ECG'] },
  { name: 'Cardiac Enzymes', tests: ['CPK', 'CK-MB', 'TROP-I', 'LDH'] },
  { name: 'Metabolic Profile', tests: ['Blood sugar fasting / PP', 'Lipid profile', 'Liver function tests', 'Thyroid function tests', 'Uric acid', 'Blood urea', 'Serum creatinine', 'CBC', 'Urine complete examination', 'Homocysteine', 'Calcium'] },
  { name: 'Well Women Health Checkup', tests: ['Complete blood count (CBC)', 'Blood group + Rh factor', 'HBsAg', 'HIV', 'Blood sugar fasting / PP', 'TSH', 'Lipid profile', 'Liver function tests', 'Urine complete examination', 'PAP smear'] },
  { name: 'Hypertension Profile', tests: ['Blood sugar fasting / PP', 'Lipid profile', 'Blood urea', 'Serum creatinine', 'Uric acid', 'Electrolytes', 'CBC', 'Urine complete examination', 'Ultrasound whole abdomen + pelvis', 'ECG'] },
  { name: 'Pre-Employment Profile', tests: ['Complete blood count (CBC)', 'Blood sugar random', 'HBsAg', 'Anti-HCV', 'HIV', 'Urine complete examination', 'Chest X-ray', 'ECG'] },
  { name: 'Preoperative Profile', tests: ['Bleeding / clotting time', 'Chest X-ray', 'Complete blood count', 'Serum creatinine', 'Blood sugar fasting / PP', 'HBsAg', 'HIV', 'Blood urea', 'Urine routine examination', 'ECG'] },
  { name: 'Fertility Profile — Male', tests: ['Blood sugar fasting / PP', 'FSH', 'LH', 'Prolactin', 'Testosterone', 'Semen analysis', 'Semen analysis C/S'] },
];
export const LAB_PACKAGES = extracted.labPackages?.length >= 4 ? extracted.labPackages : FALLBACK_PACKAGES;

export const FACILITIES = extracted.facilities?.length >= 4 ? extracted.facilities : [
  { name: '640-Slice Cardiac CT', summary: 'Punjab’s first 640-slice cardiac CT scanner in a private hospital — fast, detailed cardiac imaging.' },
  { name: 'Robotic Surgery', summary: 'Advanced robotic systems with internationally trained surgeons: less pain, shorter stays.' },
  { name: 'ICU, CCU & PICU', summary: 'Advanced medical and surgical intensive care, cardiac care and paediatric ICU.' },
  { name: 'Neonatal Nursery Unit', summary: 'Fully equipped NNU for newborn critical and specialised care.' },
  { name: 'Dialysis Centre', summary: 'Modern dialysis machines with experienced nephrologists and trained staff.' },
  { name: '24/7 Ambulance', summary: 'ALS and BLS ambulances, critical-care transfers and rapid response across Lahore.' },
];

export const NEWS = (extracted.news || []).filter(n => n && n.title).slice(0, 12);

export const FAQS = extracted.faqs?.length ? extracted.faqs : [
  { q: 'Is the emergency department open round the clock?', a: 'Yes. DHMC’s emergency department and ambulance service operate 24/7. In an emergency call 042 111 223 377.' },
  { q: 'How do I book an appointment?', a: 'Use the Book Appointment page to request a visit, or call 042 111 223 377. A request is confirmed by the hospital before your visit.' },
  { q: 'Where is Doctors Hospital located?', a: 'Doctors Hospital & Medical Centre is in the heart of Lahore, with easy access from all parts of the city. See the Contact page for directions.' },
  { q: 'Does DHMC offer robotic surgery?', a: 'Yes — DHMC is among the pioneers of robotic surgery in Pakistan. For robotic surgery consultations call 0329-1223377.' },
  { q: 'What diagnostic services are available?', a: 'MRI, CT scan (including 640-slice cardiac CT), ultrasound, digital X-ray, mammography, nuclear medicine, PET scan, echocardiography and ETT.' },
];

export const CONFLICTS = extracted.conflicts || [];
export const deptBySlug = s => DEPARTMENTS.find(d => d.slug === s);
export const docById = id => DOCTORS.find(d => d.id === id);

/* Original DHMC photography extracted from the hospital's own website mirror
   (doctorshospital.com.pk/wp-content/uploads), resized + WebP-optimized. */
export const IMG = {
  hero: '/images/hero-building-1280.webp', heroSm: '/images/hero-building-860.webp', heroLg: '/images/hero-building-1672.webp', heroMobile: '/images/hero-building-mobile.webp', heroMobileSm: '/images/hero-building-mobile-sm.webp',
  aerial: '/images/hospital-aerial.webp', aerial2: '/images/hospital-aerial-2.webp',
  careTeam: '/images/care-team.webp', cathLab: '/images/cath-lab.webp',
  robotic: '/images/robotic.webp', theatre: '/images/theatre.webp',
  imaging: '/images/imaging.webp', icu: '/images/icu.webp', lab: '/images/lab.webp',
  pathology: '/images/pathology.webp', pediatrics: '/images/pediatrics.webp',
  pharmacy: '/images/pharmacy.webp', suite: '/images/suite.webp', room: '/images/room.webp',
  emergency: '/images/emergency.webp', emergencySign: '/images/emergency-sign.webp',
  bloodBank: '/images/blood-bank.webp', cafeteria: '/images/cafeteria.webp',
  records: '/images/records.webp', map: '/images/map.webp',
  newsPneumonia: '/images/news-pneumonia.webp', building: '/images/building-banner.webp',
};
export const DOCTOR_IMAGES = {"doc-4":"/images/doctors/doc-4.webp","doc-6":"/images/doctors/doc-6.webp","doc-8":"/images/doctors/doc-8.webp","doc-13":"/images/doctors/doc-13.webp","doc-14":"/images/doctors/doc-14.webp","doc-18":"/images/doctors/doc-18.webp","doc-20":"/images/doctors/doc-20.webp","doc-25":"/images/doctors/doc-25.webp","doc-26":"/images/doctors/doc-26.webp","doc-30":"/images/doctors/doc-30.webp","doc-34":"/images/doctors/doc-34.webp","doc-37":"/images/doctors/doc-37.webp","doc-41":"/images/doctors/doc-41.webp","doc-49":"/images/doctors/doc-49.webp","doc-51":"/images/doctors/doc-51.webp","doc-64":"/images/doctors/doc-64.webp","doc-65":"/images/doctors/doc-65.webp","doc-76":"/images/doctors/doc-76.webp","doc-81":"/images/doctors/doc-81.webp","doc-84":"/images/doctors/doc-84.webp","doc-86":"/images/doctors/doc-86.webp","doc-92":"/images/doctors/doc-92.webp","doc-100":"/images/doctors/doc-100.webp","doc-101":"/images/doctors/doc-101.webp","doc-102":"/images/doctors/doc-102.webp","doc-106":"/images/doctors/doc-106.webp","doc-115":"/images/doctors/doc-115.webp","doc-120":"/images/doctors/doc-120.webp","doc-122":"/images/doctors/doc-122.webp"};
export const doctorImage = d => DOCTOR_IMAGES[d?.id] || null;
const DEPT_IMG = [
  [/robot/, IMG.robotic], [/cardio|heart|vascular/, IMG.cathLab],
  [/radio|imaging|diagnos/, IMG.imaging], [/lab|patho/, IMG.lab],
  [/pediatr|neonat/, IMG.pediatrics], [/emergency/, IMG.emergency],
  [/cancer|oncol/, IMG.careTeam], [/obstet|gyne|women/, IMG.careTeam],
  [/ortho|spine|trauma/, IMG.theatre], [/surg|anesthesia|transplant/, IMG.theatre],
  [/nephro|kidney|dialysis|urolog/, IMG.icu], [/gastro|hepat|liver/, IMG.careTeam],
  [/primary|internal|nutrition|psych|derm|neuro|rheum|diabet|endocrin|pulmon|hemat|infect/, IMG.careTeam],
];
export const deptImage = d => { const n = (d?.name || '').toLowerCase(); const hit = DEPT_IMG.find(([re]) => re.test(n)); return hit ? hit[1] : IMG.aerial; };
export const NEWS_IMAGES = [IMG.lab, IMG.newsPneumonia, IMG.emergency, IMG.careTeam, IMG.imaging, IMG.pediatrics, IMG.pharmacy, IMG.pathology, IMG.icu, IMG.room, IMG.aerial2, IMG.cathLab];
