import { Link, useParams } from 'react-router-dom';
import { DEFAULT_LOCALE, isSupportedLocale } from '../i18n/config';
import { resolveTexturasLanguage, TEXTURAS_COPY } from '../data/texturasPercutivasCopy';
import poster from '../assets/texturas-percutivas/texturas-poster.webp';
import videoDesktopWebm from '../assets/texturas-percutivas/texturas-desktop.webm';
import videoDesktopMp4 from '../assets/texturas-percutivas/texturas-desktop.mp4';
import videoMobileWebm from '../assets/texturas-percutivas/texturas-mobile.webm';
import './TexturasPercutivasPage.css';

// Booking contact recovered from archivo/web-2026-04 (958ad7e).
const WHATSAPP_NUMBER = '573227452052';

export default function TexturasPercutivasPage() {
  const { locale } = useParams<{ locale: string }>();
  const homePath = locale && isSupportedLocale(locale) ? `/${locale}` : `/${DEFAULT_LOCALE}`;
  const copy = TEXTURAS_COPY[resolveTexturasLanguage(locale)];
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(copy.whatsappMessage)}`;

  return (
    <main className="tp-page">
      <section className="tp-hero">
        <video
          className="tp-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          aria-label="Texturas Percutivas"
        >
          <source src={videoMobileWebm} type="video/webm" media="(max-width: 768px)" />
          <source src={videoDesktopWebm} type="video/webm" />
          <source src={videoDesktopMp4} type="video/mp4" />
        </video>
        <Link to={homePath} className="tp-back" aria-label="Back to home">
          HOME
        </Link>
        <h1 className="tp-title">TEXTURAS PERCUTIVAS</h1>
      </section>

      <section className="tp-info" aria-label={copy.title}>
        <div className="tp-info-inner">
          <div className="tp-subheadings">
            {copy.subheadingLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="tp-body">
            {copy.bodyParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="tp-footer">{copy.footer}</p>
          <a className="tp-cta" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            {copy.ctaLabel}
          </a>
        </div>
      </section>
    </main>
  );
}
