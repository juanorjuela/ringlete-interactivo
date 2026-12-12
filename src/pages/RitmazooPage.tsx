import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import coverImage from '../assets/ritmazoo-cover.png';
import { DEFAULT_LOCALE, isSupportedLocale } from '../i18n/config';
import './RitmazooPage.css';

const VIDEO_DELAY_MS = 2000;
const RITMAZOO_EMBED_URL = 'https://www.youtube.com/embed/5dEyNlbrdyk';

export default function RitmazooPage() {
  const { locale } = useParams<{ locale: string }>();
  const [isVideoVisible, setIsVideoVisible] = useState(false);
  const homePath = locale && isSupportedLocale(locale) ? `/${locale}` : `/${DEFAULT_LOCALE}`;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsVideoVisible(true);
    }, VIDEO_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <main className="ritmazoo-page">
      <img src={coverImage} alt="Ritmazoo cover" className="ritmazoo-cover" />
      <div className="ritmazoo-overlay" aria-hidden="true" />
      <Link to={homePath} className="ritmazoo-back-home" aria-label="Back to home">
        HOME
      </Link>

      <div className={`ritmazoo-video-shell ${isVideoVisible ? 'is-visible' : ''}`}>
        <iframe
          className="ritmazoo-video-frame"
          src={RITMAZOO_EMBED_URL}
          title="Ritmazoo video"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </main>
  );
}
