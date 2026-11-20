'use client';

import React, { useState } from 'react';
import { usePdfLanguage } from '@/components/pdf/PdfLanguageContext';
import { getPdfApiBase, formatBytes, parsePdfApiError } from '@/lib/pdf/api';
import { FileDropzone } from '@/components/pdf/FileDropzone';
import { ResultCard } from '@/components/pdf/ResultCard';
import { ProgressBar } from '@/components/pdf/ProgressBar';
import { Lock, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';

export function ProtectTool() {
  const { t } = usePdfLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    downloadId: string;
    fileData?: string | null;
    filename: string;
    fileSize: number;
    encryption: string;
  } | null>(null);

  const handleProtect = async () => {
    if (files.length === 0) return;

    if (!password) {
      setError(t('error_pass_empty'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('error_pass_mismatch'));
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', files[0]);
    formData.append('password', password);
    formData.append('confirm_password', confirmPassword);

    try {
      const res = await fetch(`${getPdfApiBase()}/protect`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const msg = await parsePdfApiError(res, t('error_generic'));
        setError(msg);
        return;
      }

      const data = await res.json();
      setResult({
        downloadId: data.download_id,
        fileData: data.file_data || null,
        filename: data.filename,
        fileSize: data.file_size,
        encryption: data.encryption,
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
    setConfirmPassword('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-purple-500/15 border border-purple-500/30 text-purple-400 mb-2">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{t('tool_protect_title')}</h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">{t('tool_protect_desc')}</p>
      </div>

      {result ? (
        <ResultCard
          downloadId={result.downloadId}
          fileData={result.fileData}
          filename={result.filename}
          stats={[
            { label: 'Encryption', value: result.encryption, highlight: true },
            { label: t('file_size'), value: formatBytes(result.fileSize) },
          ]}
          onReset={reset}
        />
      ) : loading ? (
        <ProgressBar message={t('processing')} />
      ) : (
        <div className="space-y-6">
          <FileDropzone
            accept="application/pdf"
            files={files}
            onFilesChange={setFiles}
            multiple={false}
          />

          {files.length > 0 && (
            <div className="space-y-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
              <div className="flex items-center gap-2 text-xs text-purple-300 bg-purple-500/10 p-3 rounded-xl border border-purple-500/30">
                <ShieldCheck className="w-4 h-4 shrink-0 text-purple-400" />
                <span>{t('protect_notice')}</span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-200">
                  {t('protect_password_label')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    placeholder={t('protect_password_placeholder')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-950 text-white text-sm pr-11 focus:outline-none focus:ring-2 focus:ring-purple-500"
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

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-200">
                  {t('protect_confirm_label')}
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder={t('protect_confirm_placeholder')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleProtect}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold text-base shadow-lg shadow-purple-500/20 hover:from-purple-600 hover:to-indigo-700 transition-all"
              >
                {t('protect_action')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
