import { Link, useParams } from 'react-router-dom';
import { DEFAULT_LOCALE, isSupportedLocale } from '../i18n/config';
import poster from '../assets/texturas-percutivas/texturas-poster.webp';
import videoDesktopWebm from '../assets/texturas-percutivas/texturas-desktop.webm';
import videoDesktopMp4 from '../assets/texturas-percutivas/texturas-desktop.mp4';
import videoMobileWebm from '../assets/texturas-percutivas/texturas-mobile.webm';
import './TexturasPercutivasPage.css';

export default function TexturasPercutivasPage() {
  const { locale } = useParams<{ locale: string }>();
  const homePath = locale && isSupportedLocale(locale) ? `/${locale}` : `/${DEFAULT_LOCALE}`;

  return (
    <main className="tp-page">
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
    </main>
  );
}
