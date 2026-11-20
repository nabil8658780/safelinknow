'use client';

import React, { useState } from 'react';
import { usePdfLanguage } from '@/components/pdf/PdfLanguageContext';
import { getPdfApiBase, formatBytes, parsePdfApiError } from '@/lib/pdf/api';
import { FileDropzone } from '@/components/pdf/FileDropzone';
import { ResultCard } from '@/components/pdf/ResultCard';
import { ProgressBar } from '@/components/pdf/ProgressBar';
import { Unlock, Eye, EyeOff, ShieldAlert, AlertCircle } from 'lucide-react';

export function UnlockTool() {
  const { t } = usePdfLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    downloadId: string;
    fileData?: string | null;
    filename: string;
    fileSize: number;
  } | null>(null);

  const handleUnlock = async () => {
    if (files.length === 0) return;

    if (!password) {
      setError(t('error_pass_empty'));
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', files[0]);
    formData.append('password', password);

    try {
      const res = await fetch(`${getPdfApiBase()}/unlock`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const msg = await parsePdfApiError(res, t('error_wrong_pass'));
        setError(msg);
        return;
      }

      const data = await res.json();
      setResult({
        downloadId: data.download_id,
        fileData: data.file_data || null,
        filename: data.filename,
        fileSize: data.file_size,
      });
    } catch {
      setError(t('error_generic'));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFiles([]);
    setPassword('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-pink-500/15 border border-pink-500/30 text-pink-400 mb-2">
          <Unlock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{t('tool_unlock_title')}</h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">{t('tool_unlock_desc')}</p>
      </div>

      {result ? (
        <ResultCard
          downloadId={result.downloadId}
          fileData={result.fileData}
          filename={result.filename}
          stats={[
            { label: 'Security Status', value: 'Unlocked', highlight: true },
            { label: t('file_size'), value: formatBytes(result.fileSize) },
          ]}
          onReset={reset}
        />
      ) : loading ? (
        <ProgressBar message={t('processing')} />
      ) : (
        <div className="space-y-6">
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex gap-3 text-sm">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold">{t('unlock_disclaimer_title')}</h4>
              <p className="text-xs sm:text-sm text-amber-200/80 leading-relaxed">
                {t('unlock_disclaimer_text')}
              </p>
            </div>
          </div>

          <FileDropzone
            accept="application/pdf"
            files={files}
            onFilesChange={setFiles}
            multiple={false}
          />

          {files.length > 0 && (
            <div className="space-y-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-200">
                  {t('unlock_password_label')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    placeholder={t('unlock_password_placeholder')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-950 text-white text-sm pr-11 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleUnlock}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold text-base shadow-lg shadow-pink-500/20 hover:from-pink-600 hover:to-rose-700 transition-all"
              >
                {t('unlock_action')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
