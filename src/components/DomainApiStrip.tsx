import React, { useState } from 'react';
import { Code2, Search, ChevronRight, ChevronDown, ShieldCheck } from 'lucide-react';
import { ApiDomain, ApiEndpoint } from '../types/firstvision';

interface Props {
  title: string;
  domains: ApiDomain[];
  apis: ApiEndpoint[];
  onInspectApi: (api: ApiEndpoint) => void;
}

export const DomainApiStrip: React.FC<Props> = ({ title, domains, apis, onInspectApi }) => {
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState('');

  const allDomainApis = apis.filter((a) => domains.includes(a.domain));
  const filteredApis = allDomainApis.filter(
    (a) =>
      filter.trim() === '' ||
      a.title.toLowerCase().includes(filter.toLowerCase()) ||
      a.path.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden mt-6">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#EEF3F8] text-[#1E3A5F]">
            <Code2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]">
                {allDomainApis.length} APIs
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {expanded
                ? 'Click any API below to inspect Required vs. Optional fields and Mainframe screen impact.'
                : 'Expand to view all underlying FirstVision-EMEA APIs and Mainframe screen mappings for this section.'}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {expanded && (
        <div className="border-t border-slate-200 bg-[#F8FAFC] p-5 space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter APIs in this section..."
              className="w-full rounded-xl bg-white border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-800 focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
            {filteredApis.map((api) => {
              const reqCount = api.requestFields.filter((f) => f.required).length;
              return (
                <button
                  key={api.id}
                  onClick={() => onInspectApi(api)}
                  className="text-left rounded-xl border border-slate-200 bg-white hover:border-[#0F766E] hover:shadow-sm p-3.5 transition group"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-slate-900 group-hover:text-[#0F766E] truncate">
                      {api.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {api.schemaSource === 'portal-verified' && (
                        <span title="Portal-Verified Schema">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                        </span>
                      )}
                      <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 text-slate-600">
                        {api.version}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0F766E]" />
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-[#1E3A5F] truncate">{api.path}</div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-[#EEF3F8] text-[#1E3A5F] font-medium">
                      {reqCount} Required
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#F0FDFA] text-[#0F766E] font-mono">
                      {api.mainframeImpact.impactedScreens.map((s) => s.screenCode).join(', ')}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                      {api.mainframeImpact.crudMode}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
