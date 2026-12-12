import { useState, useRef, useEffect } from 'react';
import '@fontsource/space-grotesk';
import '@fontsource/outfit';
import { createPortal } from 'react-dom';
import { Routes, Route, useLocation, useParams, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './App.css';

import { DEFAULT_LOCALE, isSupportedLocale, resolveVisitorLocale } from './i18n/config';
import Ringlete from './components/Ringlete';
import ContactForm from './components/ContactForm';
import LanguageSwitcher from './components/LanguageSwitcher';
import SEOHead from './components/SEOHead';
import PitchPage from './pages/PitchPage';
import QRMakerPage from './pages/QRMakerPage';
import ImageConvertorPage from './pages/ImageConvertorPage';
import RitmazooPage from './pages/RitmazooPage';
import TexturasPercutivasPage from './pages/TexturasPercutivasPage';
import ringleteWhite from './icon_ringlete_WHI.webp';

type NavButton = { labelKey: string; view: string };

// Navigation overlay component (fixed, always visible)
function NavigationOverlay({ onNavigate, activeView }: { onNavigate: (view: string) => void; activeView?: string }) {
  const { t } = useTranslation();
  const overlayRoot = typeof window !== 'undefined' ? document.getElementById('ui-overlay-root') : null;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoverColor, setHoverColor] = useState<string>('#fff');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const NAV_BUTTONS: NavButton[] = [
    { labelKey: 'nav.home', view: 'home' },
    { labelKey: 'nav.about', view: 'about' },
    { labelKey: 'nav.projects', view: 'projects' },
    { labelKey: 'nav.contact', view: 'contact' },
  ];

  function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  }

  if (!overlayRoot) return null;
  return createPortal(
    <>
      {/* Top-left logo and social (fixed) */}
      <div 
        className="fixed top-8 left-8 z-[99999] flex flex-col items-start" 
        style={{ position: 'relative', zIndex: 99999, mixBlendMode: 'normal', pointerEvents: 'auto', margin: '3%' }}
      >
        <h1
          className="text-white select-none"
          style={{
            fontFamily: 'JetBrains Mono',
            fontWeight: 800,
            fontStyle: 'italic',
            fontSize: 18.4,
            lineHeight: 0.6,
            letterSpacing: '0.1em',
            color: 'white',
            zIndex: 99999,
            mixBlendMode: 'normal',
            opacity: 1,
            marginBottom: 18,
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
          }}
        >
          <img
            src={ringleteWhite}
            alt="Ringlete logo"
            style={{
              height: '40px',
              width: 'auto',
              animation: 'rotate-counterclockwise 10s linear infinite',
              transformOrigin: 'center center',
            }}
          />
          RINGLETE INTERACTIVO //
        </h1>
        <div className="flex flex-row items-center gap-4 mt-2"
          style={{
            zIndex: 9,
            mixBlendMode: 'normal',
            opacity: 1,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-start',
            flexWrap: 'nowrap',
            alignContent: 'flex-start',
          }}
        >
          {/* Instagram Icon */}
          <a href="https://www.instagram.com/ringlete_interactivo/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-white hover:opacity-100 transition" style={{ color: 'white', zIndex: 99999, mixBlendMode: 'normal', opacity: 1, fontSize: 32, display: 'flex', alignItems: 'center', margin: '0 10px 0 0', padding: 0 }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke="currentColor" fill="none"/>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke="currentColor" fill="none"/>
              <line x1="17.5" y1="6.5" x2="17.5" y2="6.5" stroke="currentColor"/>
            </svg>
          </a>
          {/* LinkedIn Icon */}
          <a href="https://co.linkedin.com/company/ringlete-interactivo" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-white hover:opacity-100 transition" style={{ color: 'white', zIndex: 99999, mixBlendMode: 'normal', opacity: 1, fontSize: 32, display: 'flex', alignItems: 'center', margin: '0 10px 0 0', padding: 0 }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" stroke="currentColor" fill="none"/>
              <rect x="2" y="9" width="4" height="12" stroke="currentColor" fill="none"/>
              <circle cx="4" cy="4" r="2" stroke="currentColor" fill="none"/>
            </svg>
          </a>
          {/* Email Icon */}
          <a href="mailto:ringleteinteractivo@gmail.com" aria-label="Email" className="text-white hover:opacity-100 transition" style={{ color: 'white', zIndex: 99999, mixBlendMode: 'normal', opacity: 1, fontSize: 32, display: 'flex', alignItems: 'center' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
              <rect x="2" y="4" width="20" height="16" rx="2" ry="2" stroke="currentColor" fill="none"/>
              <polyline points="22,6 12,13 2,6" stroke="currentColor" fill="none"/>
            </svg>
          </a>
        </div>
      </div>

      {/* Navigation buttons (fixed, lower left) */}
      <div
        className="rg-desktop-only rg-nav-rail fixed left-0 bottom-5% z-[99999] flex flex-col items-start gap-8"
        style={{
          position: 'fixed',
          left: 0,
          bottom: '5%',
          zIndex: 99999,
          mixBlendMode: 'difference',
          opacity: 1,
          pointerEvents: 'none',
          width: '100%',
          paddingLeft: 0,
        }}
      >
        {NAV_BUTTONS.map((btn: NavButton, idx: number) => {
          const isActive = activeView === btn.view;
          return (
            <button
              key={btn.view}
              onClick={() => onNavigate(btn.view)}
              className={`bg-white text-black text-left shadow-lg tracking-widest rounded-none font-[JetBrains Mono] transition-all ${isActive ? 'ring-2 ring-blue-400 ring-offset-2 ring-offset-black' : 'border-2 border-black'}`}
              style={{
                fontFamily: 'JetBrains Mono',
                fontWeight: 300,
                fontStyle: 'italic',
                letterSpacing: '0.3em',
                minWidth: 180,
                maxWidth: 200,
                minHeight: 40,
                maxHeight: 40,
                width: '100%',
                fontSize: 14.4,
                padding: '0 1em',
                display: 'block',
                marginTop: 10,
                border: 'none',
                pointerEvents: 'auto',
                textAlign: 'left',
                background: hoveredIdx === idx ? hoverColor : 'white',
                color: hoveredIdx === idx ? 'white' : 'black',
                mixBlendMode: 'difference',
                opacity: 1,
                cursor: 'pointer',
              }}
              onMouseEnter={() => {
                setHoveredIdx(idx);
                setHoverColor(getRandomColor());
              }}
              onMouseLeave={() => setHoveredIdx(null)}
              type="button"
            >
              {t(btn.labelKey)}
            </button>
          );
        })}
      </div>

      {/* Mobile: full-screen menu */}
      {menuOpen && (
        <div
          className="rg-mobile-flex"
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.menu', 'MENÚ//')}
          style={{ position: 'fixed', inset: 0, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: '#000', zIndex: 99995, pointerEvents: 'auto', padding: '0 8vw' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          {NAV_BUTTONS.map((btn: NavButton) => {
            const isActive = activeView === btn.view;
            return (
              <button
                key={btn.view}
                type="button"
                onClick={() => { setMenuOpen(false); onNavigate(btn.view); }}
                className="text-left"
                style={{
                  fontFamily: 'JetBrains Mono',
                  fontWeight: 800,
                  fontStyle: 'italic',
                  letterSpacing: '0.15em',
                  fontSize: 28,
                  lineHeight: 1.2,
                  padding: '14px 0',
                  background: 'none',
                  border: 'none',
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
                  cursor: 'pointer',
                }}
              >
                {t(btn.labelKey)}
              </button>
            );
          })}
          </div>
        </div>
      )}

      {/* Mobile: menu button, lower right within thumb reach */}
      <button
        type="button"
        className="rg-mobile-block"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((o) => !o)}
        style={{
          position: 'fixed',
          right: 16,
          bottom: 'calc(16px + env(safe-area-inset-bottom))',
          zIndex: 99999,
          pointerEvents: 'auto',
          background: menuOpen ? '#000' : '#fff',
          color: menuOpen ? '#fff' : '#000',
          border: '2px solid #fff',
          fontFamily: 'JetBrains Mono',
          fontWeight: 300,
          fontStyle: 'italic',
          letterSpacing: '0.3em',
          fontSize: 14.4,
          height: 48,
          padding: '0 1.1em',
          cursor: 'pointer',
        }}
      >
        {menuOpen ? t('nav.close', 'CERRAR//') : t('nav.menu', 'MENÚ//')}
      </button>
    </>,
    overlayRoot
  );
}

// Section component for each page section
function Section({ 
  id, 
  title, 
  children, 
  sectionRef,
  bgColor = 'bg-black',
  textColor = 'text-white',
  backgroundContent,
  contentWrapperClassName,
  contentWrapperStyle,
  textClassName,
  textStyle,
  wrapInParagraph = true,
}: { 
  id: string; 
  title: string; 
  children: React.ReactNode;
  sectionRef: React.RefObject<HTMLDivElement>;
  bgColor?: string;
  textColor?: string;
  backgroundContent?: React.ReactNode;
  contentWrapperClassName?: string;
  contentWrapperStyle?: React.CSSProperties;
  textClassName?: string;
  textStyle?: React.CSSProperties;
  wrapInParagraph?: boolean;
}) {
  const defaultWrapperClass = 'max-w-4xl mx-auto px-8 text-center z-10 relative';
  const defaultTextClass = 'font-outfit text-base md:text-lg leading-relaxed opacity-90';
  const defaultTextStyle: React.CSSProperties = {
    fontFamily: 'Outfit',
    maxWidth: '800px',
    margin: '0 auto',
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`${bgColor} ${textColor} w-screen h-screen flex flex-col items-center justify-center relative overflow-hidden snap-start snap-always`}
      style={{ minHeight: '100vh', height: '100vh' }}
    >
      {/* Background content (like Ringlete animation) */}
      {backgroundContent && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          {backgroundContent}
        </div>
      )}
      
      {/* Content */}
      <div
        className={contentWrapperClassName ?? defaultWrapperClass}
        style={contentWrapperStyle}
      >
        <h2
          className="font-space-grotesk text-3xl md:text-4xl font-bold tracking-widest mb-8"
          style={{
            fontFamily: 'Space Grotesk',
            letterSpacing: '0.2em',
          }}
        >
          {title}
        </h2>
        {wrapInParagraph ? (
          <p
            className={textClassName ?? defaultTextClass}
            style={{ ...defaultTextStyle, ...textStyle }}
          >
            {children}
          </p>
        ) : (
          <div className={textClassName ?? defaultTextClass} style={{ ...defaultTextStyle, ...textStyle }}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

function MainPage() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const homeRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const [activeView, setActiveView] = useState<string>('home');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const locale = i18n.resolvedLanguage || DEFAULT_LOCALE;

  // Scroll to hash anchor on load (e.g. /en#projects redirect from old URLs)
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash]);

  // Mobile detection for lighter animation (no blur, smaller scale)
  useEffect(() => {
    const m = window.matchMedia('(max-width: 768px)');
    setIsMobile(m.matches);
    const handler = () => setIsMobile(m.matches);
    m.addEventListener('change', handler);
    return () => m.removeEventListener('change', handler);
  }, []);

  // Start at top on load so animation is centered in HOME section
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Scroll progress 0 (top) -> 1 (bottom) for Ringlete scale 100% -> 300%
  useEffect(() => {
    const updateScrollProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll <= 0 ? 0 : Math.min(1, window.scrollY / maxScroll);
      setScrollProgress(progress);
    };
    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress);
    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, []);

  // Scroll-spy: highlight nav item for the section that has the most area in view
  useEffect(() => {
    const sectionRefs = [
      { view: 'home', ref: homeRef },
      { view: 'about', ref: aboutRef },
      { view: 'projects', ref: projectsRef },
      { view: 'contact', ref: contactRef },
    ];
    const ratios = new Map<Element, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target, entry.intersectionRatio);
        });
        let maxRatio = 0;
        let active: string | null = null;
        sectionRefs.forEach(({ view, ref }) => {
          if (!ref.current) return;
          const r = ratios.get(ref.current) ?? 0;
          if (r > maxRatio) {
            maxRatio = r;
            active = view;
          }
        });
        if (active) setActiveView(active);
      },
      { root: null, threshold: [0, 0.1, 0.25, 0.5, 0.75, 1], rootMargin: '-5% 0px -5% 0px' }
    );

    sectionRefs.forEach(({ ref }) => {
      if (ref.current) observer.observe(ref.current);
    });

    const updateActiveFromScroll = () => {
      const vh = window.innerHeight;
      let bestView: string | null = null;
      let maxVisible = 0;
      sectionRefs.forEach(({ view, ref }) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const visibleTop = Math.max(0, rect.top);
        const visibleBottom = Math.min(vh, rect.bottom);
        const visibleHeight = Math.max(0, visibleBottom - visibleTop);
        if (visibleHeight > maxVisible) {
          maxVisible = visibleHeight;
          bestView = view;
        }
      });
      if (bestView) setActiveView(bestView);
    };

    const scrollTarget = document.scrollingElement ?? document.documentElement;
    let scrollTick: number | null = null;
    const onScroll = () => {
      if (scrollTick != null) return;
      scrollTick = window.requestAnimationFrame(() => {
        updateActiveFromScroll();
        scrollTick = null;
      });
    };
    scrollTarget.addEventListener('scroll', onScroll, { passive: true });
    updateActiveFromScroll();

    return () => {
      observer.disconnect();
      scrollTarget.removeEventListener('scroll', onScroll);
      if (scrollTick != null) window.cancelAnimationFrame(scrollTick);
    };
  }, []);

  const scrollToSection = (view: string) => {
    let targetRef: React.RefObject<HTMLDivElement> | null = null;
    
    switch (view) {
      case 'home':
        targetRef = homeRef;
        break;
      case 'about':
        targetRef = aboutRef;
        break;
      case 'projects':
        targetRef = projectsRef;
        break;
      case 'contact':
        targetRef = contactRef;
        break;
    }

    if (targetRef?.current) {
      targetRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };


  // MAIN ANIMATION LOGIC (lighter on mobile: no blur, scale 0.8 -> 2.8)
  const scrollScale = isMobile ? 0.5 + scrollProgress * 3 : 0.8 + scrollProgress * 10;
  const scrollBlur = isMobile ? 0 : scrollProgress * 9;

  return (
    <>
      {/* Animation container: anchored at top 12%, centered (position absolute as requested) */}
      <div
        className="z-0 pointer-events-none"
        style={{
          position: 'absolute',
          top: '-7%',
          left: '50%',
          width: '100vw',
          height: '100vh',
          transformOrigin: '50% 75%',
          transform: `translate(-50%, 0) scale(${scrollScale})`,
          filter: isMobile ? 'none' : `blur(${scrollBlur}px)`,
        }}
        aria-hidden
      >
        <Ringlete initialWhiteRotation={0} />
      </div>

      <NavigationOverlay onNavigate={scrollToSection} activeView={activeView} />
      <LanguageSwitcher />

      {/* Home Section */}
      <Section
        id="home"
        title={t('sections.home.title')}
        sectionRef={homeRef}
        bgColor="bg-black"
        textColor="text-white"
        contentWrapperClassName="px-8 z-[100000]"
        contentWrapperStyle={{
          position: 'absolute',
          top: '15%',
          right: '5%',
          maxWidth: '300px',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          opacity: 0,
          zIndex: 100000,
          padding: '5%',
        }}
      >
        {t('sections.home.content')}
      </Section>

      {/* About Section */}
      <Section
        id="about"
        title={t('sections.about.title')}
        sectionRef={aboutRef}
        bgColor="bg-black"
        textColor="text-white"
        contentWrapperClassName="px-8 z-[100000] rg-section-content"
        contentWrapperStyle={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(720px, 90vw)',
          boxSizing: 'border-box',
          textAlign: 'left',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          opacity: 1,
          zIndex: 100000,
          padding: '5%',
        }}
      >
        <h1 className="text-xs font-semibold mb-4">
          {t('sections.about.welcome')}
        </h1>
        <h2 className="text-xs font-semibold mb-4">
          {t('sections.about.subtitle')}
        </h2>
        <p className="text-[0.75rem] font-normal text-white/90">
          {t('sections.about.description')}
        </p>
      </Section>

      {/* Projects Section */}
      <Section
        id="projects"
        title={t('sections.projects.title')}
        sectionRef={projectsRef}
        bgColor="bg-black"
        textColor="text-white"
        wrapInParagraph={false}
        contentWrapperClassName="px-8 z-[100000] rg-section-content"
        contentWrapperStyle={{
          position: 'absolute',
          top: '55%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(720px, 90vw)',
          boxSizing: 'border-box',
          textAlign: 'left',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          opacity: 1,
          zIndex: 100000,
          padding: '5%',
        }}
      >

        <h2 className="text-xs font-semibold mb-4">
          {t('sections.projects.subtitle')}
        </h2>
        <p className="text-[0.75rem] font-normal text-white/90">
          {t('sections.projects.description')}
        </p>
        <ul
          className="mt-4 text-left"
          style={{
            listStyle: 'none',
            padding: 0,
            marginBottom: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            alignItems: 'flex-start',
          }}
        >
          <li>
            <a
              href="https://umbral-three-tau.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="project-link text-[0.75rem]"
              style={{ display: 'block' }}
            >
              _umbral
            </a>
          </li>
          <li>
            <a
              href="https://polifonia-carcelaria.web.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="project-link text-[0.75rem]"
              style={{ display: 'block' }}
            >
              _polifonia carcelaria
            </a>
          </li>
          <li>
            <a
              href="https://bogota-divierte.web.app/login"
              target="_blank"
              rel="noopener noreferrer"
              className="project-link text-[0.75rem]"
              style={{ display: 'block' }}
            >
              _bogotá divierte
            </a>
          </li>
          <li>
            <a
              href={`/${locale}/ritmazoo`}
              className="project-link text-[0.75rem]"
              style={{ display: 'block' }}
            >
              _ritmazoo
            </a>
          </li>
          <li>
            <a
              href={`/${locale}/texturas-percutivas`}
              className="project-link text-[0.75rem]"
              style={{ display: 'block' }}
            >
              _texturas percutivas
            </a>
          </li>
        </ul>
      </Section>

      {/* Contact Section */}
      <Section
        id="contact"
        title={t('sections.contact.title')}
        sectionRef={contactRef}
        bgColor="bg-black"
        textColor="text-white"
        contentWrapperClassName="px-8 z-[100000] rg-section-content"
        contentWrapperStyle={{
          position: 'absolute',
          top: '80%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(720px, 90vw)',
          boxSizing: 'border-box',
          textAlign: 'left',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 100000,
          padding: '5%',
        }}
        wrapInParagraph={false}
      >
        <p className="font-outfit text-xs text-white/90 mb-4">
          {t('sections.contact.description')}
        </p>
        <ContactForm />
      </Section>

      {/* Copyright footer (fixed, bottom center) */}
      <div 
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[99999] w-full flex flex-col items-center pointer-events-none" 
        style={{ mixBlendMode: 'normal' }}
      >
        <span 
          className="text-white text-xs opacity-60 font-[JetBrains Mono] select-none" 
          style={{ zIndex: 99999, fontFamily: 'JetBrains Mono', letterSpacing: '0.04em', fontSize: '8px' }}
        >
          {t('footer.copyright')}
        </span>
        <nav
          className="mt-1 flex items-center gap-3 pointer-events-auto"
          aria-label={t('footer.tools.label')}
        >
          <a
            href={`/${locale}/qr-maker`}
            className="text-white opacity-40 hover:opacity-70 transition font-[JetBrains Mono] select-none"
            style={{ fontFamily: 'JetBrains Mono', letterSpacing: '0.04em', fontSize: '8px' }}
          >
            {t('footer.tools.qrMaker')}
          </a>
          <span className="text-white opacity-30" style={{ fontSize: '8px' }}>·</span>
          <a
            href={`/${locale}/image-convertor`}
            className="text-white opacity-40 hover:opacity-70 transition font-[JetBrains Mono] select-none"
            style={{ fontFamily: 'JetBrains Mono', letterSpacing: '0.04em', fontSize: '8px' }}
          >
            {t('footer.tools.imageConvertor')}
          </a>
        </nav>
      </div>
    </>
  );
}

// URLs without a locale (/, /pitch, /qr-maker, ...) go to the visitor's language:
// explicit switcher choice, else browser language (es/en/de), else Spanish.
function RedirectToLocale({ suffix = '' }: { suffix?: string }) {
  const location = useLocation();
  return <Navigate to={`/${resolveVisitorLocale()}${suffix}${location.search}${location.hash}`} replace />;
}

// Sync i18n and document.lang to URL locale; redirect if invalid
function LocaleGuard({ children }: { children: React.ReactNode }) {
  const { locale } = useParams<{ locale: string }>();
  const { i18n } = useTranslation();
  const location = useLocation();
  const isPitch = location.pathname.endsWith('/pitch');
  const validLocale = locale && isSupportedLocale(locale) ? locale : null;

  useEffect(() => {
    if (!validLocale) return;
    i18n.changeLanguage(validLocale);
    document.documentElement.lang = validLocale;
  }, [validLocale, i18n]);

  if (!validLocale) {
    const fallbackLocale = resolveVisitorLocale();
    const fallback = isPitch ? `/${fallbackLocale}/pitch` : `/${fallbackLocale}`;
    return <Navigate to={fallback} replace />;
  }

  return (
    <>
      <SEOHead />
      {children}
    </>
  );
}

function App() {
  const location = useLocation();

  return (
    <Routes location={location}>
      <Route path="/" element={<RedirectToLocale />} />
      <Route path="/pitch" element={<RedirectToLocale suffix="/pitch" />} />
      <Route path="/qr-maker" element={<RedirectToLocale suffix="/qr-maker" />} />
      <Route path="/image-convertor" element={<RedirectToLocale suffix="/image-convertor" />} />
      <Route path="/texturas-percutivas" element={<RedirectToLocale suffix="/texturas-percutivas" />} />
      <Route path="/ritmazoo" element={<RedirectToLocale suffix="/ritmazoo" />} />
      <Route
        path="/:locale"
        element={
          <LocaleGuard>
            <MainPage />
          </LocaleGuard>
        }
      />
      <Route
        path="/:locale/pitch"
        element={
          <LocaleGuard>
            <PitchPage />
          </LocaleGuard>
        }
      />
      <Route
        path="/:locale/qr-maker"
        element={
          <LocaleGuard>
            <QRMakerPage />
          </LocaleGuard>
        }
      />
      <Route
        path="/:locale/ritmazoo"
        element={
          <LocaleGuard>
            <RitmazooPage />
          </LocaleGuard>
        }
      />
      <Route
        path="/:locale/image-convertor"
        element={
          <LocaleGuard>
            <ImageConvertorPage />
          </LocaleGuard>
        }
      />
      <Route
        path="/:locale/texturas-percutivas"
        element={
          <LocaleGuard>
            <TexturasPercutivasPage />
          </LocaleGuard>
        }
      />
    </Routes>
  );
}

export default App;
