'use client';

import React, { useEffect, useState } from 'react';
import { usePdfLanguage } from '@/components/pdf/PdfLanguageContext';
import { dataUriToBlobUrl, getPdfDownloadUrl } from '@/lib/pdf/api';
import { CheckCircle2, Download, RefreshCw } from 'lucide-react';

interface ResultStat {
  label: string;
  value: string | number;
  highlight?: boolean;
}

interface ResultCardProps {
  downloadId: string;
  fileData?: string | null;
  filename: string;
  stats?: ResultStat[];
  onReset: () => void;
  isZip?: boolean;
}

export function ResultCard({
  downloadId,
  fileData = null,
  filename,
  stats = [],
  onReset,
  isZip = false,
}: ResultCardProps) {
  const { t } = usePdfLanguage();
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!fileData) {
      setBlobUrl(null);
      return;
    }
    const url = dataUriToBlobUrl(fileData);
    setBlobUrl(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [fileData]);

  useEffect(() => {
    // Smoothly focus user on the Success card so they see the result immediately
    const el = document.getElementById('pdf-result-card');
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  }, []);

  const downloadUrl = blobUrl || getPdfDownloadUrl(downloadId);

  return (
    <div
      id="pdf-result-card"
      className="w-full max-w-xl mx-auto p-6 sm:p-8 rounded-3xl bg-slate-900 border border-emerald-500/30 shadow-2xl text-center space-y-6 animate-in fade-in zoom-in-95 duration-300"
    >
      <div className="w-20 h-20 rounded-full bg-emerald-500/15 text-emerald-400 mx-auto flex items-center justify-center ring-8 ring-emerald-500/10">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-white">{t('status_success')}</h2>
        <p className="text-sm text-slate-400 mt-1 truncate max-w-md mx-auto">{filename}</p>
      </div>

      {stats.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
          {stats.map((s, idx) => (
            <div key={idx} className="flex flex-col items-center justify-center p-2">
              <span className="text-xs text-slate-400 font-medium">{s.label}</span>
              <span
                className={`text-base sm:text-lg font-bold mt-0.5 ${
                  s.highlight ? 'text-emerald-400' : 'text-white'
                }`}
              >
                {s.value}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <a
          href={downloadUrl}
          download={filename}
          className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 text-white font-semibold text-base shadow-lg shadow-rose-500/25 hover:from-rose-600 hover:to-indigo-700 transition-all"
        >
          <Download className="w-5 h-5" />
          <span>{isZip ? t('download_zip_btn') : t('download_btn')}</span>
        </a>

        <button
          type="button"
          onClick={onReset}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{t('process_another')}</span>
        </button>
      </div>
    </div>
  );
}
