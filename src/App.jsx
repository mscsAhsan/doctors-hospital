import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { BackTop, Chat, Footer, Header, MobileBar } from './components';
import Home from './pages/Home';
import { idlePrefetchAll, importers, prefetchFor } from './prefetch';

/* Home is eager (first paint, hero preload). Other routes are lazy but
   prefetched on hover/focus/touch + idle, so navigation is instant and
   NO loading UI ever appears — Suspense fallback is invisible. */
const Departments = lazy(() => importers.departments().then(m => ({ default: m.Departments })));
const DepartmentDetail = lazy(() => importers.departments().then(m => ({ default: m.DepartmentDetail })));
const Doctors = lazy(() => importers.doctors().then(m => ({ default: m.Doctors })));
const DoctorProfile = lazy(() => importers.doctors().then(m => ({ default: m.DoctorProfile })));
const Booking = lazy(importers.booking);
const Portal = lazy(importers.portal);
const Admin = lazy(importers.admin);
const VideoRoom = lazy(importers.video);
const About = lazy(() => importers.misc().then(m => ({ default: m.About })));
const LabPackages = lazy(() => importers.misc().then(m => ({ default: m.LabPackages })));
const Emergency = lazy(() => importers.misc().then(m => ({ default: m.Emergency })));
const News = lazy(() => importers.misc().then(m => ({ default: m.News })));
const Contact = lazy(() => importers.misc().then(m => ({ default: m.Contact })));
const NotFound = lazy(() => importers.misc().then(m => ({ default: m.NotFound })));

export default function App() {
  const { pathname, hash } = useLocation();
  /* v6: /portal and /admin are full dashboard apps with their own shell —
     public Header/Footer/MobileBar/BackTop are hidden there (chat FAB
     stays and keeps working). In the video room the FAB + mobile bar are
     hidden too: the room has its own in-call chat, and floating buttons
     would cover the call controls. */
  const isDash = pathname === '/portal' || pathname === '/admin';
  const isVideo = pathname.startsWith('/video/');
  useEffect(() => {
    document.body.classList.toggle('dash-mode', isDash);
    document.body.classList.toggle('video-mode', isVideo);
  }, [isDash, isVideo]);
  useEffect(() => {
    if (hash) { const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 60); return () => clearTimeout(t); }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  useEffect(() => {
    idlePrefetchAll();
    const warm = e => {
      const a = e.target.closest?.('a[href^="/"]');
      if (a) prefetchFor(a.getAttribute('href'));
    };
    document.addEventListener('mouseover', warm, { passive: true });
    document.addEventListener('focusin', warm);
    document.addEventListener('touchstart', warm, { passive: true });
    return () => {
      document.removeEventListener('mouseover', warm);
      document.removeEventListener('focusin', warm);
      document.removeEventListener('touchstart', warm);
    };
  }, []);
  return <div className={isDash ? 'in-dash' : isVideo ? 'in-video' : undefined}>
    {!isDash && <Header />}
    <main><Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/departments/:slug" element={<DepartmentDetail />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:id" element={<DoctorProfile />} />
        <Route path="/book" element={<Booking />} />
        <Route path="/portal" element={<Portal />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/video/:ref" element={<VideoRoom />} />
        <Route path="/about" element={<About />} />
        <Route path="/lab-packages" element={<LabPackages />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/news" element={<News />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense></main>
    {!isDash && <Footer />}
    {!isDash && !isVideo && <MobileBar />}
    {!isVideo && <Chat />}
    {!isDash && <BackTop />}
  </div>;
}
