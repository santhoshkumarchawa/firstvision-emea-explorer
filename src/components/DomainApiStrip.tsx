import React, { useState } from 'react';
import { Code2, Search, ChevronRight, ShieldCheck } from 'lucide-react';
import { ApiDomain, ApiEndpoint } from '../types/firstvision';

interface Props {
  title: string;
  domains: ApiDomain[];
  apis: ApiEndpoint[];
  onInspectApi: (api: ApiEndpoint) => void;
}

export const DomainApiStrip: React.FC<Props> = ({ title, domains, apis, onInspectApi }) => {
  const [filter, setFilter] = useState('');
  const domainApis = apis.filter(
    (a) =>
      domains.includes(a.domain) &&
      (filter.trim() === '' ||
        a.title.toLowerCase().includes(filter.toLowerCase()) ||
        a.path.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 mt-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-fiserv-orange" />
            <h3 className="text-sm font-bold text-white">{title}</h3>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {domainApis.length} APIs
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Click any FirstVision-EMEA API below to inspect Required vs. Optional fields and run a live simulation.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter APIs in this tab..."
            className="w-full rounded-lg bg-slate-950 border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1">
        {domainApis.map((api) => {
          const reqCount = api.requestFields.filter((f) => f.required).length;
          return (
            <button
              key={api.id}
              onClick={() => onInspectApi(api)}
              className="text-left rounded-lg border border-slate-800 bg-slate-950/70 hover:bg-slate-800/80 hover:border-orange-500/40 p-3 transition group"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-white group-hover:text-orange-300 truncate">
                  {api.title}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  {api.schemaSource === 'portal-verified' && (
                    <span title="Portal-Verified Schema">
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                    </span>
                  )}
                  <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-300">
                    {api.version}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-orange-400" />
                </div>
              </div>
              <div className="text-[11px] font-mono text-sky-400/90 truncate">{api.path}</div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[10px]">
                <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/20">
                  {reqCount} Required
                </span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 font-mono">
                  {api.mainframeImpact.impactedScreens.map((s) => s.screenCode).join(', ')}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded font-semibold ${
                    api.mainframeImpact.crudMode === 'CREATE'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : api.mainframeImpact.crudMode === 'UPDATE'
                      ? 'bg-amber-500/15 text-amber-300'
                      : api.mainframeImpact.crudMode === 'DELETE'
                      ? 'bg-rose-500/15 text-rose-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {api.mainframeImpact.crudMode}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
