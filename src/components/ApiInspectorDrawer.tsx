import React, { useEffect, useState } from 'react';
import {
  X,
  Play,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  FileCode2,
  Copy,
  Check,
  Monitor,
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
      if (!val) continue;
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
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px]">
      <div className="w-full max-w-3xl bg-white border-l border-slate-200 h-full overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-[#1E3A5F] text-white">
                {api.method}
              </span>
              <span className="px-2 py-0.5 text-xs font-medium rounded bg-slate-100 text-slate-700">
                {api.version}
              </span>
              <span className="px-2 py-0.5 text-xs font-medium rounded bg-[#EEF3F8] text-[#1E3A5F]">
                {api.domain}
              </span>
              {api.schemaSource === 'portal-verified' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]">
                  <ShieldCheck className="w-3.5 h-3.5" /> Portal-Verified
                </span>
              ) : api.schemaSource === 'openapi-imported' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> OpenAPI Imported
                </span>
              ) : (
                <button
                  onClick={onOpenImportModal}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                >
                  <FileCode2 className="w-3.5 h-3.5" /> Template (Import ZIP for Full Spec)
                </button>
              )}
            </div>
            <h2 className="text-lg font-bold text-slate-900 truncate">{api.title}</h2>
            <code className="text-xs text-[#0F766E] font-mono break-all">{api.path}</code>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Plain English */}
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4">
            <div className="text-xs font-semibold text-[#1E3A5F] mb-1">Overview</div>
            <p className="text-sm text-slate-700 leading-relaxed">{api.summary}</p>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">{api.plainEnglish}</p>
          </div>

          {/* Mainframe CICS Screens & VisionPLUS Impact */}
          <div className="rounded-xl border border-[#CCFBF1] bg-[#F0FDFA]/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
                <Monitor className="w-4 h-4" /> Mainframe CICS Screens & VisionPLUS Impact
              </div>
              <div className="flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
                  {api.mainframeImpact.subsystem}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#1E3A5F] text-white text-[11px] font-semibold">
                  {api.mainframeImpact.crudMode === 'READ'
                    ? 'READ-ONLY'
                    : `${api.mainframeImpact.crudMode} (Updates Mainframe)`}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 font-semibold">CICS Screen</th>
                    <th className="px-3 py-2 font-semibold">Action</th>
                    <th className="px-3 py-2 font-semibold">What Changes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {api.mainframeImpact.impactedScreens.map((sc) => (
                    <tr key={`${sc.screenCode}-${sc.screenName}`}>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span className="font-mono font-semibold text-[#1E3A5F]">{sc.screenCode}</span>
                        <div className="text-[11px] text-slate-500">{sc.screenName}</div>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-[#EEF3F8] text-[#1E3A5F] text-[10px] font-semibold">
                          {sc.mode}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-slate-700">
                        {sc.whatChanges}
                        <div className="text-[10px] text-slate-400 mt-0.5">{sc.sourceNote}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-500 font-medium mr-1">Segments:</span>
              {api.mainframeImpact.segmentsTouched.map((seg) => (
                <span
                  key={seg}
                  className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-mono"
                >
                  {seg}
                </span>
              ))}
            </div>
          </div>

          {/* Required vs Optional Count */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#EEF3F8] border border-slate-200 p-3">
              <div className="text-xs text-slate-600">Required Body Fields</div>
              <div className="text-xl font-bold text-[#1E3A5F] mt-0.5">{requiredBodyCount}</div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
              <div className="text-xs text-slate-600">Optional Body Fields</div>
              <div className="text-xl font-bold text-slate-800 mt-0.5">{optionalBodyCount}</div>
            </div>
            <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] p-3">
              <div className="text-xs text-[#0F766E]">Required Headers</div>
              <div className="text-xl font-bold text-[#0F766E] mt-0.5">{requiredHeaderCount}</div>
            </div>
          </div>

          {/* Headers Table */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Request Headers</h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Header</th>
                    <th className="px-3 py-2.5 font-semibold">Required?</th>
                    <th className="px-3 py-2.5 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {api.headers.map((h) => (
                    <tr key={h.name}>
                      <td className="px-3 py-2.5 font-mono text-[#1E3A5F] font-medium">{h.name}</td>
                      <td className="px-3 py-2.5">
                        {h.required ? (
                          <span className="px-2 py-0.5 rounded bg-[#1E3A5F] text-white font-semibold text-[11px]">
                            Required
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                            Optional
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{h.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Request Body Fields */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2">
              Request Body Fields (Required vs. Optional)
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Field</th>
                    <th className="px-3 py-2.5 font-semibold">Type</th>
                    <th className="px-3 py-2.5 font-semibold">Required?</th>
                    <th className="px-3 py-2.5 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {api.requestFields.map((f) => (
                    <tr key={f.name}>
                      <td className="px-3 py-2.5 font-mono text-[#1E3A5F] font-medium">{f.name}</td>
                      <td className="px-3 py-2.5 text-slate-600">
                        <span className="font-mono">{f.type}</span>
                        {f.maxLength && <span className="text-slate-400"> ({f.maxLength})</span>}
                        {f.format && (
                          <div className="text-[11px] text-[#0F766E] mt-0.5">{f.format}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        {f.required ? (
                          <span className="px-2 py-0.5 rounded bg-[#1E3A5F] text-white font-semibold text-[11px]">
                            Required
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                            Optional
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {f.description}
                        {f.enumValues && (
                          <div className="text-[11px] text-slate-500 mt-1">
                            Allowed: <code className="text-[#1E3A5F]">{f.enumValues.join(', ')}</code>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Try-It Simulator */}
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Try It & Validation Check</h3>
                <p className="text-xs text-slate-500">
                  Leave a required field empty or enter an invalid <code>YYYYMMDD</code> date to test{' '}
                  <code>HTTP 453</code> validation.
                </p>
              </div>
              <button
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#152A45] text-white text-xs font-semibold transition shadow-sm"
              >
                <Play className="w-3.5 h-3.5" /> Run Simulation
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {api.requestFields.map((f) => (
                <div key={f.name}>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    <span className="font-mono">{f.name}</span>{' '}
                    {f.required ? (
                      <span className="text-[#0F766E] font-semibold">* required</span>
                    ) : (
                      <span className="text-slate-400">(optional)</span>
                    )}
                  </label>
                  {f.enumValues ? (
                    <select
                      value={formValues[f.name] ?? ''}
                      onChange={(e) => setFormValues({ ...formValues, [f.name]: e.target.value })}
                      className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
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
                      className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-800 font-mono focus:border-[#1E3A5F] focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-slate-500">Request JSON</span>
                <button
                  onClick={copyPayload}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#1E3A5F]"
                >
                  {copiedReq ? <Check className="w-3.5 h-3.5 text-[#0F766E]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedReq ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="rounded-xl bg-white border border-slate-200 p-3 text-xs font-mono text-slate-800 overflow-x-auto">
                {JSON.stringify(buildPayloadPreview(), null, 2)}
              </pre>
            </div>

            {simResult && (
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {simResult.httpStatus === 200 ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> HTTP 200 OK ({simResult.latencyMs} ms)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      <AlertTriangle className="w-3.5 h-3.5" /> HTTP {simResult.httpStatus} Validation Error
                    </span>
                  )}
                </div>
                <pre className="rounded-xl bg-white border border-slate-200 p-3 text-xs font-mono text-slate-800 overflow-x-auto">
                  {JSON.stringify(simResult.payload, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Key Response Fields & Status Codes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="text-xs font-semibold text-slate-900 mb-2">Key Response Fields</h4>
              <ul className="space-y-2 text-xs">
                {api.responseFields.map((rf) => (
                  <li key={rf.name} className="border-b border-slate-100 pb-1.5 last:border-none">
                    <span className="font-mono text-[#0F766E] font-medium">{rf.name}</span>{' '}
                    <span className="text-slate-400">({rf.type})</span>
                    <div className="text-slate-600 mt-0.5">{rf.description}</div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="text-xs font-semibold text-slate-900 mb-2">HTTP Status Codes</h4>
              <ul className="space-y-1.5 text-xs">
                {api.statusCodes.map((sc) => (
                  <li key={sc.code} className="flex gap-2">
                    <span className="font-mono font-bold text-[#1E3A5F] w-9 shrink-0">{sc.code}</span>
                    <span className="text-slate-600">{sc.meaning}</span>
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
