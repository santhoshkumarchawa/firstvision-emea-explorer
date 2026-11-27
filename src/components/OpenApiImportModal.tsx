import React, { useState } from 'react';
import { X, Upload, CheckCircle2, ExternalLink, FileArchive, AlertCircle } from 'lucide-react';
import { FIRSTVISION_OVERVIEW } from '../data/journeys';

interface Props {
  open: boolean;
  onClose: () => void;
  onImportZip: (file: File) => Promise<{ matchedCount: number; filesParsed: number }>;
  importedCount: number;
}

export const OpenApiImportModal: React.FC<Props> = ({
  open,
  onClose,
  onImportZip,
  importedCount,
}) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [resultMsg, setResultMsg] = useState('');

  if (!open) return null;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setStatus('loading');
    try {
      const res = await onImportZip(file);
      setStatus('done');
      setResultMsg(
        `Parsed ${res.filesParsed} OpenAPI spec files and hydrated exact request/response schemas for ${res.matchedCount} FirstVision-EMEA endpoints.`
      );
    } catch (err: any) {
      setStatus('error');
      setResultMsg(err?.message || 'Failed to read ZIP file.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400">
              <FileArchive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Import Fiserv OpenAPI ZIP Spec</h2>
              <p className="text-xs text-slate-400">
                Hydrate 100% exact OpenAPI fields across all 349 FirstVision-EMEA endpoints client-side.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs text-slate-300 space-y-2">
          <p>
            This app already includes all <strong className="text-white">349 endpoints</strong>, the{' '}
            <strong className="text-white">21 self-servicing journeys</strong>, VisionPLUS® terminology, and{' '}
            <strong className="text-sky-300">portal-verified schemas</strong> for core APIs (Auth JWT, CBES{' '}
            <code>getCardList</code>, <code>accountOverview v1</code>, <code>accountDetailInquiry v3</code>,{' '}
            <code>transactionInquiry v4</code>).
          </p>
          <p className="text-slate-400">
            Because Fiserv’s portal distributes the full 672 kB OpenAPI bundle as a ZIP download, you can
            download it from Developer Studio and drop it here to unlock every property across all 349 specs:
          </p>
          <a
            href={FIRSTVISION_OVERVIEW.openApiZipUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-medium pt-1"
          >
            Download FirstVisionEMEA_prod_api_specs.zip from Fiserv Portal <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 hover:border-orange-500/60 bg-slate-950/60 p-8 cursor-pointer transition">
          <Upload className="w-8 h-8 text-orange-400 mb-2" />
          <span className="text-sm font-semibold text-white">
            {status === 'loading' ? 'Parsing OpenAPI ZIP...' : 'Click to select FirstVisionEMEA_prod_api_specs.zip'}
          </span>
          <span className="text-xs text-slate-400 mt-1">
            Processed 100% locally in your browser — no files uploaded externally
          </span>
          <input
            type="file"
            accept=".zip"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </label>

        {importedCount > 0 && status === 'idle' && (
          <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/30 border border-emerald-500/30 rounded-lg p-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Currently hydrated {importedCount} endpoints from imported OpenAPI ZIP.</span>
          </div>
        )}

        {status === 'done' && (
          <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/30 border border-emerald-500/30 rounded-lg p-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{resultMsg}</span>
          </div>
        )}

        {status === 'error' && (
          <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/30 border border-rose-500/30 rounded-lg p-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{resultMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
