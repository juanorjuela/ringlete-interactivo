import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { zipSync } from 'fflate';

const DEFAULT_WEBP_QUALITY = 0.88;
const DEFAULT_MAX_DIMENSION = 2200;
const MIN_MAX_DIMENSION = 512;
const MAX_MAX_DIMENSION = 4096;
const MAX_FILES = 60;
const MAX_TOTAL_BYTES = 250 * 1024 * 1024;

type FileResult = {
  name: string;
  status: 'success' | 'error';
  message?: string;
};

type Heic2AnyFn = (options: { blob: Blob; toType: string }) => Promise<Blob | Blob[]>;

function isHeicFile(file: File) {
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return type.includes('heic') || type.includes('heif') || name.endsWith('.heic') || name.endsWith('.heif');
}

function isSupportedImageFile(file: File) {
  if (isHeicFile(file)) return true;
  const allowedMimes = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/bmp',
    'image/svg+xml',
  ]);

  if (allowedMimes.has(file.type.toLowerCase())) return true;
  const lower = file.name.toLowerCase();
  return (
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.webp') ||
    lower.endsWith('.gif') ||
    lower.endsWith('.bmp') ||
    lower.endsWith('.svg')
  );
}

function replaceFileExtension(name: string, extension: string) {
  const trimmed = name.trim() || 'image';
  const lastDotIndex = trimmed.lastIndexOf('.');
  const base = lastDotIndex > 0 ? trimmed.slice(0, lastDotIndex) : trimmed;
  return `${base}.${extension}`;
}

function createZipName() {
  const now = new Date();
  const stamp = now.toISOString().replace(/[:.]/g, '-');
  return `ringlete-webp-${stamp}.zip`;
}

function blobToImage(blob: Blob) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image load failed'));
    };
    img.src = url;
  });
}

function canvasToWebpBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('WebP conversion failed'));
          return;
        }
        resolve(blob);
      },
      'image/webp',
      quality
    );
  });
}

async function convertHeicToPngBlob(file: File) {
  const heicModule = await import('heic2any');
  const converter = (heicModule.default ?? heicModule) as Heic2AnyFn;
  const converted = await converter({ blob: file, toType: 'image/png' });
  return Array.isArray(converted) ? converted[0] : converted;
}

async function convertFileToWebp(file: File, quality: number, maxDimension: number) {
  const sourceBlob = isHeicFile(file) ? await convertHeicToPngBlob(file) : file;
  const image = await blobToImage(sourceBlob);

  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const outWidth = Math.max(1, Math.round(image.width * scale));
  const outHeight = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outWidth;
  canvas.height = outHeight;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas context unavailable');
  context.drawImage(image, 0, 0, outWidth, outHeight);

  const webpBlob = await canvasToWebpBlob(canvas, quality);
  const bytes = new Uint8Array(await webpBlob.arrayBuffer());
  return {
    fileName: replaceFileExtension(file.name, 'webp'),
    bytes,
  };
}

export default function ImageConvertorPage() {
  const { t } = useTranslation();
  const { locale } = useParams<{ locale: string }>();

  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(DEFAULT_WEBP_QUALITY);
  const [maxDimension, setMaxDimension] = useState(DEFAULT_MAX_DIMENSION);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [results, setResults] = useState<FileResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [zipName, setZipName] = useState<string | null>(null);

  const homePath = locale ? `/${locale}` : '/';
  const selectedCount = files.length;
  const totalInputBytes = useMemo(() => files.reduce((sum, file) => sum + file.size, 0), [files]);

  useEffect(() => {
    return () => {
      if (zipUrl) URL.revokeObjectURL(zipUrl);
    };
  }, [zipUrl]);

  const onFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    setError(null);
    setResults([]);

    if (selectedFiles.length === 0) {
      setFiles([]);
      return;
    }

    if (selectedFiles.length > MAX_FILES) {
      setFiles([]);
      setError(t('imageConvertor.errors.fileLimit', { limit: MAX_FILES }));
      event.target.value = '';
      return;
    }

    const unsupported = selectedFiles.find((file) => !isSupportedImageFile(file));
    if (unsupported) {
      setFiles([]);
      setError(t('imageConvertor.errors.unsupported', { file: unsupported.name }));
      event.target.value = '';
      return;
    }

    const bytes = selectedFiles.reduce((sum, file) => sum + file.size, 0);
    if (bytes > MAX_TOTAL_BYTES) {
      setFiles([]);
      setError(t('imageConvertor.errors.totalSize', { maxMb: Math.round(MAX_TOTAL_BYTES / (1024 * 1024)) }));
      event.target.value = '';
      return;
    }

    setFiles(selectedFiles);
    event.target.value = '';
  };

  const clearSelection = () => {
    setFiles([]);
    setResults([]);
    setError(null);
    setProgress({ current: 0, total: 0 });
  };

  const convertAll = async () => {
    setError(null);
    setResults([]);
    setProgress({ current: 0, total: files.length });

    if (zipUrl) {
      URL.revokeObjectURL(zipUrl);
      setZipUrl(null);
      setZipName(null);
    }

    if (files.length === 0) {
      setError(t('imageConvertor.errors.empty'));
      return;
    }

    if (typeof HTMLCanvasElement === 'undefined' || !HTMLCanvasElement.prototype.toBlob) {
      setError(t('imageConvertor.errors.browser'));
      return;
    }

    setIsConverting(true);
    const zippedEntries: Record<string, Uint8Array> = {};
    let successCount = 0;

    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      try {
        const converted = await convertFileToWebp(file, quality, maxDimension);
        zippedEntries[converted.fileName] = converted.bytes;
        successCount += 1;
        setResults((prev) => [...prev, { name: file.name, status: 'success' }]);
      } catch {
        setResults((prev) => [...prev, { name: file.name, status: 'error', message: t('imageConvertor.errors.convert') }]);
      } finally {
        setProgress({ current: index + 1, total: files.length });
      }
    }

    if (successCount === 0) {
      setError(t('imageConvertor.errors.noSuccess'));
      setIsConverting(false);
      return;
    }

    const zipBytes = zipSync(zippedEntries, { level: 6 });
    const zipBlob = new Blob([zipBytes], { type: 'application/zip' });
    const nextZipUrl = URL.createObjectURL(zipBlob);
    setZipUrl(nextZipUrl);
    setZipName(createZipName());
    setIsConverting(false);
  };

  const pageTitle = t('imageConvertor.seo.title');
  const pageDescription = t('imageConvertor.seo.description');

  const successCount = results.filter((result) => result.status === 'success').length;
  const failureCount = results.filter((result) => result.status === 'error').length;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <header className="w-full px-6 py-6 flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-[JetBrains Mono] tracking-widest text-sm md:text-base select-none">{t('imageConvertor.title')}</h1>
          <p className="text-white/70 text-xs md:text-sm max-w-2xl">{t('imageConvertor.subtitle')}</p>
        </div>
        <Link
          to={homePath}
          className="text-xs md:text-sm font-[JetBrains Mono] tracking-widest border border-white/40 hover:border-white/80 px-4 py-2 transition"
        >
          {t('imageConvertor.back')}
        </Link>
      </header>

      <main className="flex-1 w-full px-6 pb-10">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="border border-white/15 bg-white/5 p-5 md:p-6">
            <label className="block text-xs font-[JetBrains Mono] tracking-widest mb-3">{t('imageConvertor.form.uploadLabel')}</label>
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,.heic,.heif,image/*"
              onChange={onFilesSelected}
              className="w-full text-xs md:text-sm bg-black border border-white/25 focus:border-white/60 outline-none px-3 py-2 file:mr-3 file:border-0 file:bg-white file:text-black file:px-3 file:py-1 file:font-[JetBrains Mono] file:text-xs"
            />
            <p className="mt-2 text-xs text-white/60">{t('imageConvertor.form.uploadHint')}</p>

            <div className="grid grid-cols-2 gap-4 mt-5">
              <div>
                <label className="block text-xs font-[JetBrains Mono] tracking-widest mb-2">{t('imageConvertor.form.quality')}</label>
                <input
                  type="range"
                  min={0.5}
                  max={1}
                  step={0.01}
                  value={quality}
                  onChange={(event) => setQuality(Number(event.target.value))}
                  className="w-full"
                />
                <p className="mt-1 text-xs text-white/70">{t('imageConvertor.form.qualityValue', { value: Math.round(quality * 100) })}</p>
              </div>
              <div>
                <label className="block text-xs font-[JetBrains Mono] tracking-widest mb-2">
                  {t('imageConvertor.form.maxDimension')}
                </label>
                <input
                  type="number"
                  min={MIN_MAX_DIMENSION}
                  max={MAX_MAX_DIMENSION}
                  step={128}
                  value={maxDimension}
                  onChange={(event) =>
                    setMaxDimension(
                      Math.max(MIN_MAX_DIMENSION, Math.min(MAX_MAX_DIMENSION, Number(event.target.value || DEFAULT_MAX_DIMENSION)))
                    )
                  }
                  className="w-full bg-black border border-white/25 focus:border-white/60 outline-none px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-4 text-xs text-white/70">
              <p>{t('imageConvertor.summary.selected', { count: selectedCount })}</p>
              <p>{t('imageConvertor.summary.totalSize', { mb: (totalInputBytes / (1024 * 1024)).toFixed(1) })}</p>
            </div>

            {error && <p className="mt-4 text-sm text-red-300">{error}</p>}

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={convertAll}
                disabled={isConverting || files.length === 0}
                className="bg-white text-black font-[JetBrains Mono] tracking-widest text-sm px-4 py-3 hover:bg-white/90 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {isConverting ? t('imageConvertor.form.converting') : t('imageConvertor.form.convert')}
              </button>
              <button
                type="button"
                onClick={clearSelection}
                disabled={isConverting}
                className="border border-white/40 hover:border-white/80 font-[JetBrains Mono] tracking-widest text-sm px-4 py-3 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {t('imageConvertor.form.clear')}
              </button>
            </div>
          </section>

          <section className="border border-white/15 bg-white/5 p-5 md:p-6 flex flex-col">
            <h2 className="text-xs font-[JetBrains Mono] tracking-widest mb-3">{t('imageConvertor.results.title')}</h2>
            <p className="text-xs text-white/70">
              {t('imageConvertor.summary.progress', { current: progress.current, total: progress.total })}
            </p>
            <p className="mt-1 text-xs text-white/70">{t('imageConvertor.summary.done', { success: successCount, failed: failureCount })}</p>

            <div className="mt-4 flex-1 border border-dashed border-white/25 p-3 overflow-auto max-h-[360px]">
              {results.length === 0 ? (
                <p className="text-sm text-white/50">{t('imageConvertor.results.empty')}</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {results.map((result, index) => (
                    <li key={`${result.name}-${index}`} className="flex justify-between gap-3 border-b border-white/10 pb-2">
                      <span className="truncate text-white/90">{result.name}</span>
                      <span className={result.status === 'success' ? 'text-green-300' : 'text-red-300'}>
                        {result.status === 'success' ? t('imageConvertor.results.success') : t('imageConvertor.results.failed')}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <a
              href={zipUrl ?? '#'}
              download={zipName ?? 'ringlete-webp.zip'}
              className={`mt-6 text-center border border-white/40 hover:border-white/80 px-4 py-3 text-xs font-[JetBrains Mono] tracking-widest transition ${
                zipUrl ? '' : 'pointer-events-none opacity-40'
              }`}
            >
              {t('imageConvertor.download.zip')}
            </a>
          </section>
        </div>
      </main>
    </div>
  );
}
