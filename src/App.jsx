import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { BackTop, Chat, Footer, Header, MobileBar } from './components';
const Home = lazy(() => import('./pages/Home'));
const Departments = lazy(() => import('./pages/Departments').then(m => ({ default: m.Departments })));
const DepartmentDetail = lazy(() => import('./pages/Departments').then(m => ({ default: m.DepartmentDetail })));
const Doctors = lazy(() => import('./pages/Doctors').then(m => ({ default: m.Doctors })));
const DoctorProfile = lazy(() => import('./pages/Doctors').then(m => ({ default: m.DoctorProfile })));
const Booking = lazy(() => import('./pages/Booking'));
const Portal = lazy(() => import('./pages/Portal'));
const Admin = lazy(() => import('./pages/Admin'));
const About = lazy(() => import('./pages/Misc').then(m => ({ default: m.About })));
const LabPackages = lazy(() => import('./pages/Misc').then(m => ({ default: m.LabPackages })));
const Emergency = lazy(() => import('./pages/Misc').then(m => ({ default: m.Emergency })));
const News = lazy(() => import('./pages/Misc').then(m => ({ default: m.News })));
const Contact = lazy(() => import('./pages/Misc').then(m => ({ default: m.Contact })));
const NotFound = lazy(() => import('./pages/Misc').then(m => ({ default: m.NotFound })));
export default function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) { const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 120); return () => clearTimeout(t); }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return <>
    <Header />
    <main><Suspense fallback={<div className="wrap" style={{ padding: '80px 0' }}><p className="lead">Loading…</p></div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/departments/:slug" element={<DepartmentDetail />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:id" element={<DoctorProfile />} />
        <Route path="/book" element={<Booking />} />
        <Route path="/portal" element={<Portal />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/about" element={<About />} />
        <Route path="/lab-packages" element={<LabPackages />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/news" element={<News />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense></main>
    <Footer /><MobileBar /><Chat /><BackTop />
  </>;
}
