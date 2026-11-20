'use client';

import React, { useState, useRef } from 'react';
import { usePdfLanguage } from '@/components/pdf/PdfLanguageContext';
import { getPdfApiBase, formatBytes, parsePdfApiError, uploadWithProgress } from '@/lib/pdf/api';
import { FileDropzone } from '@/components/pdf/FileDropzone';
import { ResultCard } from '@/components/pdf/ResultCard';
import { ProgressBar } from '@/components/pdf/ProgressBar';
import { Minimize2, Zap, Award, Sparkles, AlertCircle } from 'lucide-react';

type CompressionLevel = 'extreme' | 'recommended' | 'low';

export function CompressTool() {
  const { t } = usePdfLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [level, setLevel] = useState<CompressionLevel>('recommended');
  const [loading, setLoading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState<number | undefined>(undefined);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [subProgressMessage, setSubProgressMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    downloadId: string;
    fileData?: string | null;
    filename: string;
    originalSize: number;
    newSize: number;
    percentSaved: number;
  } | null>(null);

  const toolContainerRef = useRef<HTMLDivElement>(null);

  const scrollToTool = () => {
    if (toolContainerRef.current) {
      const yOffset = -90;
      const y = toolContainerRef.current.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  const handleCompress = async () => {
    if (files.length === 0) return;
    setLoading(true);
    setError(null);
    setUploadPercent(0);
    setProgressMessage('Uploading file to server...');
    setSubProgressMessage(`0 Bytes / ${formatBytes(files[0].size)}`);
    scrollToTool();

    const formData = new FormData();
    formData.append('file', files[0]);
    formData.append('level', level);

    try {
      const data = await uploadWithProgress(
        `${getPdfApiBase()}/compress`,
        formData,
        (evt) => {
          setUploadPercent(evt.percent);
          if (evt.phase === 'uploading') {
            setProgressMessage(`Uploading PDF (${evt.percent}%)...`);
            setSubProgressMessage(`${formatBytes(evt.loaded)} / ${formatBytes(evt.total)}`);
          } else {
            setProgressMessage('Compressing & optimizing PDF...');
            setSubProgressMessage('Ghostscript high-speed compression in progress...');
          }
        }
      );

      setResult({
        downloadId: data.download_id,
        fileData: data.file_data || null,
        filename: data.filename,
        originalSize: data.original_size,
        newSize: data.new_size,
        percentSaved: data.percent_saved,
      });
      setTimeout(scrollToTool, 50);
    } catch (err: any) {
      setError(err?.message || t('error_generic'));
    } finally {
      setLoading(false);
      setUploadPercent(undefined);
    }
  };

  const reset = () => {
    setFiles([]);
    setResult(null);
    setError(null);
  };

  return (
    <div ref={toolContainerRef} className="max-w-3xl mx-auto space-y-8 scroll-mt-24">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 mb-2">
          <Minimize2 className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{t('tool_compress_title')}</h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">{t('tool_compress_desc')}</p>
      </div>

      <div className="min-h-[360px] flex flex-col justify-start">
        {result ? (
          <ResultCard
            downloadId={result.downloadId}
            fileData={result.fileData}
            filename={result.filename}
            stats={[
              { label: t('original_size'), value: formatBytes(result.originalSize) },
              { label: t('new_size'), value: formatBytes(result.newSize) },
              { label: t('saved'), value: `${result.percentSaved}%`, highlight: true },
            ]}
            onReset={reset}
          />
        ) : loading ? (
          <div className="py-12">
            <ProgressBar
              progress={uploadPercent}
              message={progressMessage || t('processing')}
              subMessage={subProgressMessage}
            />
          </div>
        ) : (
          <div className="space-y-6">
            <FileDropzone
              accept="application/pdf"
              files={files}
              onFilesChange={setFiles}
              multiple={false}
            />

            {files.length > 0 && (
              <div className="space-y-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
                <label className="block text-sm font-semibold text-slate-200">
                  {t('compress_select_level')}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setLevel('extreme')}
                    className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      level === 'extreme'
                        ? 'border-rose-500 bg-rose-500/10 ring-2 ring-rose-500/20'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Zap className="w-5 h-5 text-rose-400" />
                      <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">
                        Max
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white">{t('compress_extreme_title')}</h4>
                      <p className="text-xs text-slate-400 mt-1">{t('compress_extreme_desc')}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLevel('recommended')}
                    className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      level === 'recommended'
                        ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/20'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Award className="w-5 h-5 text-indigo-400" />
                      <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                        Best
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white">
                        {t('compress_recommended_title')}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">{t('compress_recommended_desc')}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLevel('low')}
                    className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      level === 'low'
                        ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/20'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Sparkles className="w-5 h-5 text-emerald-400" />
                      <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        HD
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white">{t('compress_low_title')}</h4>
                      <p className="text-xs text-slate-400 mt-1">{t('compress_low_desc')}</p>
                    </div>
                  </button>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCompress}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 text-white font-semibold text-base shadow-lg shadow-rose-500/20 hover:from-rose-600 hover:to-indigo-700 transition-all"
                >
                  {t('compress_action')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
