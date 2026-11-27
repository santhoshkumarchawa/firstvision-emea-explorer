import React, { useEffect, useState } from 'react';
import {
  X,
  Play,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  FileCode2,
  Sparkles,
  Copy,
  Check,
  Monitor,
  Server,
} from 'lucide-react';
import { AccountRecord, ApiEndpoint } from '../types/firstvision';
import { simulateApiCall, SimulatedApiResponse } from '../utils/apiSimulator';

interface Props {
  api: ApiEndpoint | null;
  activeAccount: AccountRecord;
  onClose: () => void;
  onOpenImportModal: () => void;
}

export const ApiInspectorDrawer: React.FC<Props> = ({
  api,
  activeAccount,
  onClose,
  onOpenImportModal,
}) => {
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [simResult, setSimResult] = useState<SimulatedApiResponse | null>(null);
  const [copiedReq, setCopiedReq] = useState(false);

  useEffect(() => {
    if (!api) return;
    const defaults: Record<string, string> = {};
    for (const f of api.requestFields) {
      if (f.name === 'account' || f.name === 'acct') {
        defaults[f.name] = activeAccount.account;
      } else if (f.name === 'cardNbr') {
        defaults[f.name] = activeAccount.cards[0]?.cardNbrMasked.replace(/\s+/g, '') || '4539000011228821';
      } else if (f.name === 'customerNumber') {
        defaults[f.name] = activeAccount.customer.customerNumber;
      } else if (f.name === 'common.org') {
        defaults[f.name] = activeAccount.org;
      } else if (f.example) {
        defaults[f.name] = f.example;
      } else {
        defaults[f.name] = '';
      }
    }
    setFormValues(defaults);
    setSimResult(null);
  }, [api, activeAccount]);

  if (!api) return null;

  const requiredBodyCount = api.requestFields.filter((f) => f.required).length;
  const optionalBodyCount = api.requestFields.filter((f) => !f.required).length;
  const requiredHeaderCount = api.headers.filter((h) => h.required).length;

  const buildPayloadPreview = () => {
    const body: Record<string, any> = {};
    for (const f of api.requestFields) {
      const val = (formValues[f.name] ?? '').trim();
      if (!val) continue; // FirstVision rule: omit unused tags
      if (f.name.startsWith('common.')) {
        const subKey = f.name.split('.')[1];
        body.common = body.common || {};
        body.common[subKey] = val;
      } else if (f.type === 'number') {
        body[f.name] = Number(val) || 0;
      } else if (f.type === 'array') {
        try {
          body[f.name] = JSON.parse(val);
        } catch {
          body[f.name] = [val];
        }
      } else {
        body[f.name] = val;
      }
    }
    return body;
  };

  const handleRun = () => {
    setSimResult(simulateApiCall(api, formValues, activeAccount));
  };

  const copyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(buildPayloadPreview(), null, 2));
    setCopiedReq(true);
    setTimeout(() => setCopiedReq(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-3xl bg-slate-900 border-l border-slate-700/80 h-full overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 text-xs font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {api.method}
              </span>
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-800 text-slate-300 border border-slate-700">
                {api.version}
              </span>
              <span className="px-2 py-0.5 text-xs font-medium rounded bg-orange-500/15 text-orange-300 border border-orange-500/30">
                {api.domain}
              </span>
              {api.schemaSource === 'portal-verified' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" /> Portal-Verified Schema
                </span>
              ) : api.schemaSource === 'openapi-imported' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" /> OpenAPI ZIP Imported
                </span>
              ) : (
                <button
                  onClick={onOpenImportModal}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition"
                  title="Click to import Fiserv OpenAPI ZIP for full property-level schema"
                >
                  <FileCode2 className="w-3.5 h-3.5" /> Domain Template (Import ZIP for Full Spec)
                </button>
              )}
            </div>
            <h2 className="text-xl font-bold text-white truncate">{api.title}</h2>
            <code className="text-xs text-sky-300 font-mono break-all">{api.path}</code>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Plain English Box */}
          <div className="rounded-xl bg-slate-800/70 border border-slate-700/80 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-1.5">
              <Sparkles className="w-3.5 h-3.5" /> What This API Does
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{api.summary}</p>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">{api.plainEnglish}</p>
          </div>

          {/* Mainframe CICS Screens & VisionPLUS Impact */}
          <div className="rounded-xl border border-emerald-500/30 bg-[#05140D] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <Monitor className="w-4 h-4" /> Mainframe CICS Screens & VisionPLUS Impact
              </div>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono text-sky-300">
                  {api.mainframeImpact.subsystem}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                    api.mainframeImpact.crudMode === 'CREATE'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : api.mainframeImpact.crudMode === 'UPDATE'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : api.mainframeImpact.crudMode === 'DELETE'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                  }`}
                >
                  {api.mainframeImpact.crudMode === 'READ'
                    ? 'READ-ONLY (Inquiry)'
                    : `${api.mainframeImpact.crudMode} (Mutates Mainframe)`}
                </span>
              </div>
            </div>

            {/* Impacted CICS Screens Table */}
            <div className="overflow-x-auto rounded-lg border border-emerald-900/60">
              <table className="w-full text-left text-xs">
                <thead className="bg-emerald-950/60 text-emerald-300">
                  <tr>
                    <th className="px-3 py-2">CICS Screen</th>
                    <th className="px-3 py-2">Operation</th>
                    <th className="px-3 py-2">What Changes on This Screen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/40 bg-black/40">
                  {api.mainframeImpact.impactedScreens.map((sc) => (
                    <tr key={`${sc.screenCode}-${sc.screenName}`}>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span className="font-mono font-bold text-emerald-300">{sc.screenCode}</span>
                        <div className="text-[10px] text-slate-400">{sc.screenName}</div>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            sc.mode === 'CREATE'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : sc.mode === 'UPDATE'
                              ? 'bg-amber-500/20 text-amber-300'
                              : sc.mode === 'DELETE'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {sc.mode}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-slate-300">
                        {sc.whatChanges}
                        <div className="text-[10px] text-slate-500 mt-0.5">{sc.sourceNote}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Segments & Tables Touched */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-400 flex items-center gap-1 mr-1">
                <Server className="w-3 h-3 text-emerald-400" /> Segments / Tables:
              </span>
              {api.mainframeImpact.segmentsTouched.map((seg) => (
                <span
                  key={seg}
                  className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-slate-200 font-mono"
                >
                  {seg}
                </span>
              ))}
            </div>

            {/* Lifecycle & Portal References */}
            <div className="text-[11px] text-slate-400 space-y-1 pt-1 border-t border-emerald-900/40">
              {api.mainframeImpact.lifecycleNotes.onCreate && (
                <div>
                  <strong className="text-emerald-300">On Create:</strong>{' '}
                  {api.mainframeImpact.lifecycleNotes.onCreate}
                </div>
              )}
              {api.mainframeImpact.lifecycleNotes.onUpdate && (
                <div>
                  <strong className="text-amber-300">On Update:</strong>{' '}
                  {api.mainframeImpact.lifecycleNotes.onUpdate}
                </div>
              )}
              {api.mainframeImpact.lifecycleNotes.onDelete && (
                <div>
                  <strong className="text-rose-300">On Delete / Close:</strong>{' '}
                  {api.mainframeImpact.lifecycleNotes.onDelete}
                </div>
              )}
              {api.mainframeImpact.lifecycleNotes.onRead && (
                <div>
                  <strong className="text-sky-300">On Inquiry:</strong>{' '}
                  {api.mainframeImpact.lifecycleNotes.onRead}
                </div>
              )}
              {api.mainframeImpact.portalReferences.map((ref) => (
                <div key={ref} className="text-[10px] text-slate-400">
                  • {ref}
                </div>
              ))}
            </div>
          </div>

          {/* Required vs Optional Summary Strip */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-rose-950/30 border border-rose-500/30 p-3">
              <div className="text-xs text-rose-300 font-medium">Required Body Fields</div>
              <div className="text-xl font-bold text-white mt-0.5">{requiredBodyCount}</div>
            </div>
            <div className="rounded-lg bg-slate-800/60 border border-slate-700 p-3">
              <div className="text-xs text-slate-300 font-medium">Optional Body Fields</div>
              <div className="text-xl font-bold text-white mt-0.5">{optionalBodyCount}</div>
            </div>
            <div className="rounded-lg bg-amber-950/30 border border-amber-500/30 p-3">
              <div className="text-xs text-amber-300 font-medium">Required Headers</div>
              <div className="text-xl font-bold text-white mt-0.5">{requiredHeaderCount}</div>
            </div>
          </div>

          {/* Headers Table */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-2">Request Headers</h3>
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/90 text-slate-300">
                  <tr>
                    <th className="px-3 py-2">Header</th>
                    <th className="px-3 py-2">Required?</th>
                    <th className="px-3 py-2">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/60">
                  {api.headers.map((h) => (
                    <tr key={h.name}>
                      <td className="px-3 py-2 font-mono text-sky-300">{h.name}</td>
                      <td className="px-3 py-2">
                        {h.required ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold">
                            REQUIRED
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                            Optional
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-slate-300">{h.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Request Body Schema Table */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-2">
              Request Body Fields (Required vs. Optional)
            </h3>
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/90 text-slate-300">
                  <tr>
                    <th className="px-3 py-2">Field</th>
                    <th className="px-3 py-2">Type / Constraints</th>
                    <th className="px-3 py-2">Required?</th>
                    <th className="px-3 py-2">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/60">
                  {api.requestFields.map((f) => (
                    <tr key={f.name}>
                      <td className="px-3 py-2 font-mono text-orange-300">{f.name}</td>
                      <td className="px-3 py-2 text-slate-300">
                        <span className="font-mono">{f.type}</span>
                        {f.maxLength && <span className="text-slate-400"> (max {f.maxLength})</span>}
                        {f.format && (
                          <div className="text-[11px] text-sky-400 mt-0.5">Format: {f.format}</div>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {f.required ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold">
                            REQUIRED
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                            Optional
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-slate-300">
                        {f.description}
                        {f.enumValues && (
                          <div className="text-[11px] text-slate-400 mt-1">
                            Allowed: <code className="text-slate-200">{f.enumValues.join(', ')}</code>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive Try-It Simulator */}
          <div className="rounded-xl border border-slate-700 bg-slate-950/80 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Interactive Request & Validation Simulator</h3>
                <p className="text-xs text-slate-400">
                  Clear a <span className="text-rose-300">REQUIRED *</span> field or enter an invalid{' '}
                  <code>YYYYMMDD</code> date to observe FirstVision <code>453</code> validation errors.
                </p>
              </div>
              <button
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-fiserv-orange hover:bg-fiserv-orangeDark text-white text-xs font-semibold transition shadow"
              >
                <Play className="w-3.5 h-3.5" /> Execute Simulated Call
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {api.requestFields.map((f) => (
                <div key={f.name}>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    <span className="font-mono">{f.name}</span>{' '}
                    {f.required ? (
                      <span className="text-rose-400 font-bold">* required</span>
                    ) : (
                      <span className="text-slate-500">(optional)</span>
                    )}
                  </label>
                  {f.enumValues ? (
                    <select
                      value={formValues[f.name] ?? ''}
                      onChange={(e) => setFormValues({ ...formValues, [f.name]: e.target.value })}
                      className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                    >
                      <option value="">(Omit optional tag)</option>
                      {f.enumValues.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formValues[f.name] ?? ''}
                      placeholder={f.example || (f.required ? 'Required value' : 'Omitted if blank')}
                      onChange={(e) => setFormValues({ ...formValues, [f.name]: e.target.value })}
                      className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white font-mono focus:border-orange-500 focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Live Request JSON */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-slate-400">
                  Generated JSON Request Body (unused optional tags omitted per FirstVision rule)
                </span>
                <button
                  onClick={copyPayload}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                >
                  {copiedReq ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedReq ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="rounded-lg bg-slate-900 border border-slate-800 p-3 text-xs font-mono text-sky-200 overflow-x-auto">
                {JSON.stringify(buildPayloadPreview(), null, 2)}
              </pre>
            </div>

            {/* Simulation Output */}
            {simResult && (
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {simResult.httpStatus === 200 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      <CheckCircle2 className="w-3.5 h-3.5" /> HTTP 200 OK ({simResult.latencyMs} ms)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      <AlertTriangle className="w-3.5 h-3.5" /> HTTP {simResult.httpStatus} Validation Error
                    </span>
                  )}
                </div>
                <pre
                  className={`rounded-lg border p-3 text-xs font-mono overflow-x-auto ${
                    simResult.httpStatus === 200
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
                  }`}
                >
                  {JSON.stringify(simResult.payload, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Key Response Fields & Status Codes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Key Response Fields
              </h4>
              <ul className="space-y-2 text-xs">
                {api.responseFields.map((rf) => (
                  <li key={rf.name} className="border-b border-slate-800/80 pb-1.5 last:border-none">
                    <span className="font-mono text-emerald-300">{rf.name}</span>{' '}
                    <span className="text-slate-500">({rf.type})</span>
                    <div className="text-slate-400 mt-0.5">{rf.description}</div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                HTTP Status Codes
              </h4>
              <ul className="space-y-1.5 text-xs">
                {api.statusCodes.map((sc) => (
                  <li key={sc.code} className="flex gap-2">
                    <span className="font-mono font-bold text-amber-300 w-9 shrink-0">{sc.code}</span>
                    <span className="text-slate-300">{sc.meaning}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
