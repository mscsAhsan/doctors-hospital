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
