import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ringleteWhite from '../icon_ringlete_WHI.webp';
import { loadTexturasMedia, type MosaicMediaItem } from '../data/texturasPercutivasMedia';
import { resolveTexturasLanguage, TEXTURAS_COPY, type TexturasLanguage } from '../data/texturasPercutivasCopy';
import './TexturasPercutivasPage.css';

type AssignedTile = {
  id: string;
  media: MosaicMediaItem;
};

const WHATSAPP_NUMBER = '573227452052';
const GRID_GAP_PX = 0;
const MEDIA_TILE_SIZE_PX = 200;

type GridSpec = {
  columns: number;
  rows: number;
  usedCells: number;
};

function createOverlayColor(index: number, baseHue: number): string {
  const hue = (baseHue + index * 137.5 + Math.random() * 20) % 360;
  const saturation = 82 + Math.random() * 16;
  const lightness = 40 + Math.random() * 24;
  return `hsla(${hue.toFixed(1)}, ${saturation.toFixed(1)}%, ${lightness.toFixed(1)}%, 0.4)`;
}

function tileBackground(hue: number): string {
  return `linear-gradient(140deg, hsl(${hue} 58% 28%), hsl(${(hue + 26) % 360} 52% 14%))`;
}

function TextTile({ language, compact = false }: { language: TexturasLanguage; compact?: boolean }) {
  const copy = TEXTURAS_COPY[language];
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(copy.whatsappMessage)}`;

  return (
    <article className={`h-full w-full bg-[#05080f] text-white flex flex-col border border-black shadow-2xl overflow-hidden ${compact ? 'tp-text-content' : 'p-5 md:p-7 lg:p-8'}`}>
      <h1 className={`font-space-grotesk font-bold tracking-tight leading-tight ${compact ? 'text-[20px]' : 'text-2xl md:text-3xl'}`}>
        {copy.title}
      </h1>

      <div className={`uppercase tracking-[0.12em] text-white/70 font-[JetBrains_Mono] italic ${compact ? 'mt-2 space-y-1 text-[8px]' : 'mt-4 space-y-1 text-[11px] md:text-[12px]'}`}>
        {copy.subheadingLines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>

      <div className={`text-white/90 font-outfit ${compact ? 'mt-2 space-y-1 text-[9px] leading-snug' : 'mt-5 space-y-3 text-sm md:text-[15px] leading-relaxed'}`}>
        {copy.bodyParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <p className={`mt-auto uppercase tracking-[0.12em] text-white/60 font-[JetBrains_Mono] ${compact ? 'pt-2 text-[8px]' : 'pt-5 text-[11px] md:text-xs'}`}>
        {copy.footer}
      </p>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex w-fit items-center justify-center border border-black bg-white text-black font-[JetBrains_Mono] uppercase hover:bg-transparent hover:text-white transition-colors ${compact ? 'mt-2 px-2 py-1 text-[7px] tracking-[0.1em]' : 'mt-4 px-4 py-2 md:px-5 md:py-2.5 text-[11px] md:text-xs tracking-[0.18em]'}`}
      >
        {copy.ctaLabel}
      </a>
    </article>
  );
}

function Header({
  language,
  onLanguageChange,
}: {
  language: TexturasLanguage;
  onLanguageChange: (nextLanguage: TexturasLanguage) => void;
}) {
  return (
    <header className="w-full m-0 p-0 flex items-center justify-center gap-4">
      <Link
        to={`/${language}`}
        className="text-white select-none inline-flex items-center gap-3 md:gap-4"
        style={{
          fontFamily: 'JetBrains Mono',
          fontWeight: 800,
          fontStyle: 'italic',
          letterSpacing: '0.1em',
          fontSize: 12,
          lineHeight: 1,
        }}
        aria-label="Go to home page"
      >
        <img
          src={ringleteWhite}
          alt="Ringlete logo"
          style={{
            height: 26,
            width: 'auto',
            animation: 'rotate-counterclockwise 10s linear infinite',
            transformOrigin: 'center center',
          }}
        />
        <span className="hidden sm:inline">RINGLETE INTERACTIVO //</span>
      </Link>

      <div
        className="flex items-center gap-2 px-3 py-1.5 bg-black/45 border border-black"
        style={{
          fontFamily: 'JetBrains Mono',
          fontWeight: 300,
          fontStyle: 'italic',
          letterSpacing: '0.1em',
          fontSize: 12,
        }}
      >
        {(['es', 'en'] as const).map((code, index) => (
          <span key={code} className="inline-flex items-center">
            <button
              type="button"
              onClick={() => onLanguageChange(code)}
              className={language === code ? 'text-white font-semibold' : 'text-white/60 hover:text-white transition-colors'}
            >
              {code.toUpperCase()}
            </button>
            {index < 1 && <span className="mx-2 text-white/30">//</span>}
          </span>
        ))}
      </div>
    </header>
  );
}

function TileSurface({ media }: { media: MosaicMediaItem }) {
  if (media.type === 'image' && media.src) {
    return (
      <div className="tp-media-frame">
        <img
          src={media.src}
          alt={media.alt}
          loading="lazy"
          decoding="async"
          className="tp-media-content"
        />
      </div>
    );
  }

  if (media.type === 'video' && media.src) {
    return (
      <div className="tp-media-frame">
        <video
          src={media.src}
          poster={media.poster}
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          controls={false}
          preload="metadata"
          className="tp-media-content"
        />
      </div>
    );
  }

  return (
    <div className="tp-media-frame">
      <div
        className="tp-placeholder h-full w-full"
        style={{ background: tileBackground(media.placeholderHue) }}
      >
        <div className="h-full w-full bg-black/10" />
      </div>
    </div>
  );
}

export default function TexturasPercutivasPage() {
  const { i18n } = useTranslation();
  const language = resolveTexturasLanguage(i18n.language);
  const copy = TEXTURAS_COPY[language];
  const [activeTile, setActiveTile] = useState<AssignedTile | null>(null);
  const [isModalMuted, setIsModalMuted] = useState(true);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const gridViewportRef = useRef<HTMLDivElement | null>(null);
  const [gridSpec, setGridSpec] = useState<GridSpec>({ columns: 4, rows: 3, usedCells: 12 });

  const allMediaTiles = useMemo<AssignedTile[]>(() => {
    const allMedia = [...loadTexturasMedia()].sort(() => Math.random() - 0.5);
    return allMedia.map((media, index) => ({ id: `media-${index + 1}`, media }));
  }, []);

  const mediaSlotCount = useMemo(() => Math.max(0, gridSpec.usedCells - 4), [gridSpec.usedCells]);

  const assignedMediaTiles = useMemo(() => {
    return allMediaTiles.slice(0, mediaSlotCount);
  }, [allMediaTiles, mediaSlotCount]);

  const textTilePosition = useMemo(() => {
    const anchors: Array<{ rowStart: number; colStart: number }> = [];
    for (let row = 0; row < gridSpec.rows - 1; row += 1) {
      for (let col = 0; col < gridSpec.columns - 1; col += 1) {
        const topLeft = row * gridSpec.columns + col;
        const topRight = topLeft + 1;
        const bottomLeft = topLeft + gridSpec.columns;
        const bottomRight = bottomLeft + 1;
        if (
          topLeft < gridSpec.usedCells &&
          topRight < gridSpec.usedCells &&
          bottomLeft < gridSpec.usedCells &&
          bottomRight < gridSpec.usedCells
        ) {
          anchors.push({ rowStart: row, colStart: col });
        }
      }
    }
    if (anchors.length === 0) return { rowStart: 0, colStart: 0 };
    return anchors[Math.floor(Math.random() * anchors.length)] ?? { rowStart: 0, colStart: 0 };
  }, [gridSpec.columns, gridSpec.rows, gridSpec.usedCells]);

  useEffect(() => {
    const htmlElement = document.documentElement;
    const bodyElement = document.body;
    const previousHtmlOverflow = htmlElement.style.overflow;
    const previousBodyOverflow = bodyElement.style.overflow;

    const applyOverflowMode = () => {
      htmlElement.style.overflow = 'hidden';
      bodyElement.style.overflow = 'hidden';
    };

    applyOverflowMode();
    window.addEventListener('resize', applyOverflowMode);

    return () => {
      window.removeEventListener('resize', applyOverflowMode);
      htmlElement.style.overflow = previousHtmlOverflow;
      bodyElement.style.overflow = previousBodyOverflow;
    };
  }, []);

  useEffect(() => {
    if (!gridViewportRef.current) return;

    const chooseBestGrid = (width: number, height: number, mediaCount: number): GridSpec => {
      const maxColumns = Math.max(2, Math.floor((width + GRID_GAP_PX) / (MEDIA_TILE_SIZE_PX + GRID_GAP_PX)));
      const maxRows = Math.max(2, Math.floor((height + GRID_GAP_PX) / (MEDIA_TILE_SIZE_PX + GRID_GAP_PX)));
      const maxCells = maxColumns * maxRows;
      const targetCells = Math.min(maxCells, Math.max(4, mediaCount + 4));

      let best = { columns: 2, rows: 2, usedCells: 4 };
      let bestScore = Number.NEGATIVE_INFINITY;
      for (let columns = 2; columns <= maxColumns; columns += 1) {
        for (let rows = 2; rows <= maxRows; rows += 1) {
          const cells = columns * rows;
          if (cells < targetCells) continue;
          const empties = cells - targetCells;
          const aspectPenalty = Math.abs(columns - rows);
          const score = -empties * 10 - aspectPenalty;
          if (score > bestScore) {
            bestScore = score;
            best = { columns, rows, usedCells: targetCells };
          }
        }
      }
      return best;
    };

    const recalculate = () => {
      if (!gridViewportRef.current) return;
      const rect = gridViewportRef.current.getBoundingClientRect();
      setGridSpec(chooseBestGrid(rect.width, rect.height, allMediaTiles.length));
    };

    recalculate();
    const observer = new ResizeObserver(recalculate);
    observer.observe(gridViewportRef.current);
    window.addEventListener('resize', recalculate);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', recalculate);
    };
  }, [allMediaTiles.length]);

  useEffect(() => {
    if (activeTile?.media.type === 'video' && modalVideoRef.current) {
      modalVideoRef.current.muted = isModalMuted;
    }
  }, [activeTile, isModalMuted]);

  const handleLanguageChange = (nextLanguage: TexturasLanguage) => {
    void i18n.changeLanguage(nextLanguage);
    localStorage.setItem('language', nextLanguage);
    document.documentElement.lang = nextLanguage;
  };

  const closeModal = () => {
    setActiveTile(null);
    setIsModalMuted(true);
  };

  const gridRenderItems = useMemo(() => {
    const items: Array<
      | { type: 'text'; key: string; row: number; col: number }
      | { type: 'media'; key: string; row: number; col: number; tile: AssignedTile }
    > = [];

    let mediaIndex = 0;
    for (let row = 0; row < gridSpec.rows; row += 1) {
      for (let col = 0; col < gridSpec.columns; col += 1) {
        const linearIndex = row * gridSpec.columns + col;
        if (linearIndex >= gridSpec.usedCells) {
          continue;
        }

        const insideTextBlock =
          row >= textTilePosition.rowStart &&
          row < textTilePosition.rowStart + 2 &&
          col >= textTilePosition.colStart &&
          col < textTilePosition.colStart + 2;
        const isTextAnchor = row === textTilePosition.rowStart && col === textTilePosition.colStart;

        if (insideTextBlock && !isTextAnchor) {
          continue;
        }

        if (isTextAnchor) {
          items.push({ type: 'text', key: `text-${row}-${col}`, row, col });
          continue;
        }

        const tile = assignedMediaTiles[mediaIndex];
        mediaIndex += 1;
        if (!tile) continue;
        items.push({ type: 'media', key: `media-${row}-${col}-${tile.id}`, row, col, tile });
      }
    }

    return items;
  }, [gridSpec.columns, gridSpec.rows, gridSpec.usedCells, textTilePosition.colStart, textTilePosition.rowStart, assignedMediaTiles]);

  const tileOverlays = useMemo(() => {
    const baseHue = Math.random() * 360;
    const map = new Map<string, string>();
    let mediaOverlayIndex = 0;

    for (const item of gridRenderItems) {
      if (item.type !== 'media') continue;
      map.set(item.key, createOverlayColor(mediaOverlayIndex, baseHue));
      mediaOverlayIndex += 1;
    }
    return map;
  }, [gridRenderItems]);

  return (
    <div className="tp-page text-white">
      <div className="w-screen h-screen min-h-screen min-h-dvh flex flex-col overflow-hidden">
        <Header language={language} onLanguageChange={handleLanguageChange} />

        <main ref={gridViewportRef} className="flex-1 min-h-0 overflow-hidden">
          <div
            className="h-full w-full grid"
            style={{
              justifyContent: 'center',
              alignContent: 'center',
              gap: `${GRID_GAP_PX}px`,
              gridTemplateColumns: `repeat(${gridSpec.columns}, ${MEDIA_TILE_SIZE_PX}px)`,
              gridTemplateRows: `repeat(${gridSpec.rows}, ${MEDIA_TILE_SIZE_PX}px)`,
            }}
          >
            {gridRenderItems.map((item) => {
              if (item.type === 'text') {
                return (
                  <div
                    key={item.key}
                    className="tp-tile tp-text-grid-cell rounded-sm overflow-hidden border border-black min-h-0 min-w-0"
                    style={{
                      gridColumn: `${item.col + 1} / span 2`,
                      gridRow: `${item.row + 1} / span 2`,
                    }}
                  >
                    <TextTile language={language} compact />
                  </div>
                );
              }

              const assigned =
                item.tile ??
                ({
                  id: `fallback-${item.row}-${item.col}`,
                  media: {
                    id: `fallback-media-${item.row}-${item.col}`,
                    type: 'placeholder',
                    alt: 'Fallback media tile',
                    placeholderHue: ((item.row * 37 + item.col * 61) % 360),
                  },
                } as AssignedTile);

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveTile(assigned);
                    setIsModalMuted(true);
                  }}
                  className="tp-tile tp-grid-cell tp-media-button rounded-sm overflow-hidden border border-black bg-black text-left flex items-center justify-center min-h-0 min-w-0"
                  style={{
                    gridColumn: `${item.col + 1}`,
                    gridRow: `${item.row + 1}`,
                    width: `${MEDIA_TILE_SIZE_PX}px`,
                    height: `${MEDIA_TILE_SIZE_PX}px`,
                  }}
                  aria-label={assigned.media.alt}
                >
                  <TileSurface media={assigned.media} />
                  <div
                    className="tp-color-overlay"
                    style={{ backgroundColor: tileOverlays.get(item.key) ?? 'hsla(0, 0%, 100%, 0.4)' }}
                    aria-hidden
                  />
                </button>
              );
            })}
          </div>
        </main>
      </div>

      {activeTile && (
        <div className="fixed inset-0 z-[120000] bg-black/95 p-4 md:p-8 flex flex-col">
          <div className="w-full flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={closeModal}
              className="border border-black px-4 py-2 text-[11px] uppercase tracking-[0.16em] font-[JetBrains_Mono] hover:bg-white hover:text-black transition-colors"
            >
              {copy.modalCloseLabel}
            </button>

            {activeTile.media.type === 'video' && activeTile.media.src && (
              <button
                type="button"
                onClick={() => setIsModalMuted((current) => !current)}
                className="border border-black px-4 py-2 text-[11px] uppercase tracking-[0.16em] font-[JetBrains_Mono] hover:bg-white hover:text-black transition-colors"
              >
                {isModalMuted ? copy.modalUnmuteLabel : copy.modalMuteLabel}
              </button>
            )}
          </div>

          <div className="flex-1 flex items-center justify-center overflow-hidden">
            {activeTile.media.type === 'image' && activeTile.media.src && (
              <img src={activeTile.media.src} alt={activeTile.media.alt} className="max-h-full max-w-full object-contain" />
            )}

            {activeTile.media.type === 'video' && activeTile.media.src && (
              <video
                ref={modalVideoRef}
                src={activeTile.media.src}
                autoPlay
                loop
                playsInline
                muted={isModalMuted}
                controls
                className="max-h-full max-w-full object-contain"
              />
            )}

            {activeTile.media.type === 'placeholder' && (
              <div
                className="w-full max-w-[980px] aspect-video rounded-sm border border-black tp-placeholder"
                style={{ background: tileBackground(activeTile.media.placeholderHue) }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
