import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import QRCode from 'qrcode';

type Generated = {
  svg: string;
  pngDataUrl: string;
  url: string;
};

function normalizeUrl(input: string) {
  const raw = input.trim();
  if (!raw) return null;

  // Allow users to paste without protocol: "example.com"
  const withProto = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(raw) ? raw : `https://${raw}`;
  const u = new URL(withProto);
  return u.toString();
}

export default function QRMakerPage() {
  const { t } = useTranslation();
  const { locale } = useParams<{ locale: string }>();

  const [input, setInput] = useState('');
  const [size, setSize] = useState(768);
  const [margin, setMargin] = useState(2);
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
      const [svg, pngDataUrl] = await Promise.all([
        QRCode.toString(normalized, {
          type: 'svg',
          margin,
          errorCorrectionLevel: 'M',
        }),
        QRCode.toDataURL(normalized, {
          width: size,
          margin,
          errorCorrectionLevel: 'M',
        }),
      ]);

      setGenerated({ svg, pngDataUrl, url: normalized });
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

            {error && <p className="mt-4 text-sm text-red-300">{error}</p>}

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

