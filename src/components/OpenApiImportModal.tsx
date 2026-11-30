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
        `Parsed ${res.filesParsed} OpenAPI spec files and hydrated exact request/response schemas for ${res.matchedCount} endpoints.`
      );
    } catch (err: any) {
      setStatus('error');
      setResultMsg(err?.message || 'Failed to read ZIP file.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#EEF3F8] text-[#1E3A5F]">
              <FileArchive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Import Fiserv OpenAPI ZIP Spec</h2>
              <p className="text-xs text-slate-500">
                Hydrate 100% exact OpenAPI fields across all 349 FirstVision-EMEA endpoints locally.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 text-xs text-slate-600 space-y-2">
          <p>
            This application already includes all <strong className="text-slate-900">349 endpoints</strong>, the{' '}
            <strong className="text-slate-900">21 self-servicing journeys</strong>, VisionPLUS® terminology, and{' '}
            <strong className="text-[#0F766E]">portal-verified schemas</strong> for core APIs.
          </p>
          <p>
            Download the OpenAPI ZIP from Fiserv Developer Studio and drop it below to load every property across all 349 specs:
          </p>
          <a
            href={FIRSTVISION_OVERVIEW.openApiZipUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[#1E3A5F] hover:underline font-semibold pt-1"
          >
            Download FirstVisionEMEA_prod_api_specs.zip <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 hover:border-[#0F766E] bg-[#F8FAFC] p-8 cursor-pointer transition">
          <Upload className="w-8 h-8 text-[#1E3A5F] mb-2" />
          <span className="text-sm font-semibold text-slate-900">
            {status === 'loading' ? 'Parsing OpenAPI ZIP...' : 'Click to select FirstVisionEMEA_prod_api_specs.zip'}
          </span>
          <span className="text-xs text-slate-500 mt-1">
            Processed 100% locally in your browser
          </span>
          <input
            type="file"
            accept=".zip"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </label>

        {importedCount > 0 && status === 'idle' && (
          <div className="flex items-center gap-2 text-xs text-[#0F766E] bg-[#F0FDFA] border border-[#CCFBF1] rounded-lg p-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Currently hydrated {importedCount} endpoints from imported OpenAPI ZIP.</span>
          </div>
        )}

        {status === 'done' && (
          <div className="flex items-center gap-2 text-xs text-[#0F766E] bg-[#F0FDFA] border border-[#CCFBF1] rounded-lg p-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{resultMsg}</span>
          </div>
        )}

        {status === 'error' && (
          <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{resultMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
