import { type ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import QRCode from 'qrcode';

const DEFAULT_LOGO_SIZE_PERCENT = 22;
const MIN_LOGO_SIZE_PERCENT = 12;
const MAX_LOGO_SIZE_PERCENT = 30;
const MAX_LOGO_FILE_BYTES = 4 * 1024 * 1024;
const ALLOWED_LOGO_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

type Generated = {
  svg: string;
  pngDataUrl: string;
  url: string;
  hasLogo: boolean;
};

function normalizeUrl(input: string) {
  const raw = input.trim();
  if (!raw) return null;

  // Allow users to paste without protocol: "example.com"
  const withProto = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(raw) ? raw : `https://${raw}`;
  const u = new URL(withProto);
  return u.toString();
}

function getSvgDimensions(svgMarkup: string) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const svg = doc.documentElement;
  const viewBox = svg.getAttribute('viewBox');

  if (viewBox) {
    const parts = viewBox.split(/\s+/).map(Number);
    if (parts.length === 4 && Number.isFinite(parts[2]) && Number.isFinite(parts[3])) {
      return { width: parts[2], height: parts[3] };
    }
  }

  const width = Number(svg.getAttribute('width') ?? 0);
  const height = Number(svg.getAttribute('height') ?? 0);
  if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
    return { width, height };
  }

  return { width: 256, height: 256 };
}

function composeSvgWithLogo(svgMarkup: string, logoDataUrl: string, logoSizePercent: number) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const svg = doc.documentElement;
  const { width, height } = getSvgDimensions(svgMarkup);
  const logoSize = (Math.min(width, height) * logoSizePercent) / 100;
  const pad = logoSize * 0.18;
  const frameSize = logoSize + pad * 2;
  const x = (width - logoSize) / 2;
  const y = (height - logoSize) / 2;
  const frameX = x - pad;
  const frameY = y - pad;

  const whiteFrame = doc.createElementNS('http://www.w3.org/2000/svg', 'rect');
  whiteFrame.setAttribute('x', frameX.toString());
  whiteFrame.setAttribute('y', frameY.toString());
  whiteFrame.setAttribute('width', frameSize.toString());
  whiteFrame.setAttribute('height', frameSize.toString());
  whiteFrame.setAttribute('fill', '#ffffff');

  const logo = doc.createElementNS('http://www.w3.org/2000/svg', 'image');
  logo.setAttribute('x', x.toString());
  logo.setAttribute('y', y.toString());
  logo.setAttribute('width', logoSize.toString());
  logo.setAttribute('height', logoSize.toString());
  logo.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  logo.setAttribute('href', logoDataUrl);

  svg.append(whiteFrame);
  svg.append(logo);

  return new XMLSerializer().serializeToString(doc);
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image load failed'));
    image.src = src;
  });
}

async function composePngWithLogo(basePngDataUrl: string, logoDataUrl: string, logoSizePercent: number) {
  const [qrImage, logoImage] = await Promise.all([loadImage(basePngDataUrl), loadImage(logoDataUrl)]);
  const canvas = document.createElement('canvas');
  canvas.width = qrImage.width;
  canvas.height = qrImage.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas context unavailable');
  }

  ctx.drawImage(qrImage, 0, 0);

  const logoSize = (Math.min(canvas.width, canvas.height) * logoSizePercent) / 100;
  const pad = logoSize * 0.18;
  const frameSize = logoSize + pad * 2;
  const x = (canvas.width - logoSize) / 2;
  const y = (canvas.height - logoSize) / 2;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - pad, y - pad, frameSize, frameSize);
  ctx.drawImage(logoImage, x, y, logoSize, logoSize);

  return canvas.toDataURL('image/png');
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
        return;
      }
      reject(new Error('Unexpected reader result'));
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

function isSupportedLogoFile(file: File) {
  if (ALLOWED_LOGO_MIME_TYPES.has(file.type)) return true;
  return file.name.toLowerCase().endsWith('.svg');
}

export default function QRMakerPage() {
  const { t } = useTranslation();
  const { locale } = useParams<{ locale: string }>();

  const [input, setInput] = useState('');
  const [size, setSize] = useState(768);
  const [margin, setMargin] = useState(2);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [logoSizePercent, setLogoSizePercent] = useState(DEFAULT_LOGO_SIZE_PERCENT);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState<Generated | null>(null);

  const svgBlobUrl = useMemo(() => {
    if (!generated?.svg) return null;
    const blob = new Blob([generated.svg], { type: 'image/svg+xml;charset=utf-8' });
    return URL.createObjectURL(blob);
  }, [generated?.svg]);

  useEffect(() => {
    return () => {
      if (svgBlobUrl) URL.revokeObjectURL(svgBlobUrl);
    };
  }, [svgBlobUrl]);

  const onLogoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    if (!isSupportedLogoFile(file)) {
      setError(t('qrMaker.errors.logoType'));
      event.target.value = '';
      return;
    }

    if (file.size > MAX_LOGO_FILE_BYTES) {
      setError(t('qrMaker.errors.logoSize'));
      event.target.value = '';
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setLogoDataUrl(dataUrl);
      setLogoName(file.name);
    } catch {
      setError(t('qrMaker.errors.logoRead'));
    } finally {
      event.target.value = '';
    }
  };

  const onRemoveLogo = () => {
    setLogoDataUrl(null);
    setLogoName(null);
  };

  const onGenerate = async () => {
    setError(null);
    setGenerated(null);

    let normalized: string | null = null;
    try {
      normalized = normalizeUrl(input);
      if (!normalized) {
        setError(t('qrMaker.errors.empty'));
        return;
      }
    } catch {
      setError(t('qrMaker.errors.invalid'));
      return;
    }

    setIsGenerating(true);
    try {
      const correctionLevel = logoDataUrl ? 'H' : 'M';
      const [baseSvg, basePngDataUrl] = await Promise.all([
        QRCode.toString(normalized, {
          type: 'svg',
          margin,
          errorCorrectionLevel: correctionLevel,
        }),
        QRCode.toDataURL(normalized, {
          width: size,
          margin,
          errorCorrectionLevel: correctionLevel,
        }),
      ]);

      let svg = baseSvg;
      let pngDataUrl = basePngDataUrl;
      if (logoDataUrl) {
        try {
          svg = composeSvgWithLogo(baseSvg, logoDataUrl, logoSizePercent);
          pngDataUrl = await composePngWithLogo(basePngDataUrl, logoDataUrl, logoSizePercent);
        } catch {
          setError(t('qrMaker.errors.logoApply'));
        }
      }

      setGenerated({ svg, pngDataUrl, url: normalized, hasLogo: Boolean(logoDataUrl) });
    } catch {
      setError(t('qrMaker.errors.generate'));
    } finally {
      setIsGenerating(false);
    }
  };

  const pageTitle = t('qrMaker.seo.title');
  const pageDescription = t('qrMaker.seo.description');
  const homePath = locale ? `/${locale}` : '/';

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <header className="w-full px-6 py-6 flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-[JetBrains Mono] tracking-widest text-sm md:text-base select-none">
            {t('qrMaker.title')}
          </h1>
          <p className="text-white/70 text-xs md:text-sm max-w-2xl">{t('qrMaker.subtitle')}</p>
        </div>
        <Link
          to={homePath}
          className="text-xs md:text-sm font-[JetBrains Mono] tracking-widest border border-white/40 hover:border-white/80 px-4 py-2 transition"
        >
          {t('qrMaker.back')}
        </Link>
      </header>

      <main className="flex-1 w-full px-6 pb-10">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="border border-white/15 bg-white/5 p-5 md:p-6">
            <label className="block text-xs font-[JetBrains Mono] tracking-widest mb-3">
              {t('qrMaker.form.linkLabel')}
            </label>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('qrMaker.form.linkPlaceholder')}
              className="w-full bg-black border border-white/25 focus:border-white/60 outline-none px-4 py-3 text-sm"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              inputMode="url"
            />

            <div className="grid grid-cols-2 gap-4 mt-5">
              <div>
                <label className="block text-xs font-[JetBrains Mono] tracking-widest mb-2">
                  {t('qrMaker.form.size')}
                </label>
                <input
                  type="number"
                  value={size}
                  onChange={(e) => setSize(Math.max(128, Math.min(2048, Number(e.target.value || 0))))}
                  className="w-full bg-black border border-white/25 focus:border-white/60 outline-none px-3 py-2 text-sm"
                  min={128}
                  max={2048}
                  step={64}
                />
              </div>
              <div>
                <label className="block text-xs font-[JetBrains Mono] tracking-widest mb-2">
                  {t('qrMaker.form.margin')}
                </label>
                <input
                  type="number"
                  value={margin}
                  onChange={(e) => setMargin(Math.max(0, Math.min(10, Number(e.target.value || 0))))}
                  className="w-full bg-black border border-white/25 focus:border-white/60 outline-none px-3 py-2 text-sm"
                  min={0}
                  max={10}
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="block text-xs font-[JetBrains Mono] tracking-widest mb-2">
                {t('qrMaker.form.logo')}
              </label>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={onLogoChange}
                className="w-full text-xs md:text-sm bg-black border border-white/25 focus:border-white/60 outline-none px-3 py-2 file:mr-3 file:border-0 file:bg-white file:text-black file:px-3 file:py-1 file:font-[JetBrains Mono] file:text-xs"
              />
              <p className="mt-2 text-xs text-white/60">{t('qrMaker.form.logoHint')}</p>
              {logoDataUrl && (
                <div className="mt-3 border border-white/20 bg-black/30 p-3">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-white/80 truncate">{logoName}</p>
                    <button
                      type="button"
                      onClick={onRemoveLogo}
                      className="text-xs font-[JetBrains Mono] tracking-widest border border-white/40 hover:border-white/80 px-3 py-1 transition"
                    >
                      {t('qrMaker.form.logoRemove')}
                    </button>
                  </div>
                  <div className="mt-3">
                    <label className="block text-xs font-[JetBrains Mono] tracking-widest mb-2">
                      {t('qrMaker.form.logoSize')}
                    </label>
                    <input
                      type="range"
                      value={logoSizePercent}
                      min={MIN_LOGO_SIZE_PERCENT}
                      max={MAX_LOGO_SIZE_PERCENT}
                      onChange={(e) =>
                        setLogoSizePercent(
                          Math.max(
                            MIN_LOGO_SIZE_PERCENT,
                            Math.min(MAX_LOGO_SIZE_PERCENT, Number(e.target.value || DEFAULT_LOGO_SIZE_PERCENT))
                          )
                        )
                      }
                      className="w-full"
                    />
                    <p className="mt-1 text-xs text-white/70">
                      {t('qrMaker.form.logoSizeValue', { value: logoSizePercent })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
            {logoDataUrl && <p className="mt-2 text-xs text-green-300">{t('qrMaker.form.eccHigh')}</p>}

            <button
              type="button"
              onClick={onGenerate}
              disabled={isGenerating}
              className="mt-6 w-full bg-white text-black font-[JetBrains Mono] tracking-widest text-sm px-4 py-3 hover:bg-white/90 disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {isGenerating ? t('qrMaker.form.generating') : t('qrMaker.form.generate')}
            </button>

            <p className="mt-4 text-xs text-white/60 leading-relaxed">
              {t('qrMaker.tip')}
            </p>
          </section>

          <section className="border border-white/15 bg-white/5 p-5 md:p-6 flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xs font-[JetBrains Mono] tracking-widest mb-1">{t('qrMaker.preview.title')}</h2>
                <p className="text-xs text-white/60 break-all">
                  {generated ? generated.url : t('qrMaker.preview.empty')}
                </p>
                {generated?.hasLogo && <p className="text-xs text-white/60 mt-1">{t('qrMaker.preview.logoEnabled')}</p>}
              </div>
            </div>

            <div className="mt-6 flex-1 flex flex-col items-center justify-center">
              {generated?.svg ? (
                <div
                  className="bg-white p-4"
                  style={{ width: 'min(420px, 100%)' }}
                  dangerouslySetInnerHTML={{ __html: generated.svg }}
                />
              ) : (
                <div className="w-full h-[320px] border border-dashed border-white/25 flex items-center justify-center text-white/50 text-sm">
                  {t('qrMaker.preview.placeholder')}
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
              <a
                href={generated?.pngDataUrl ?? '#'}
                download="ringlete-qr.png"
                className={`text-center border border-white/40 hover:border-white/80 px-4 py-3 text-xs font-[JetBrains Mono] tracking-widest transition ${
                  generated ? '' : 'pointer-events-none opacity-40'
                }`}
              >
                {t('qrMaker.download.png')}
              </a>
              <a
                href={svgBlobUrl ?? '#'}
                download="ringlete-qr.svg"
                className={`text-center border border-white/40 hover:border-white/80 px-4 py-3 text-xs font-[JetBrains Mono] tracking-widest transition ${
                  generated ? '' : 'pointer-events-none opacity-40'
                }`}
              >
                {t('qrMaker.download.svg')}
              </a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

