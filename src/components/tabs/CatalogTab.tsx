import React, { useMemo, useState } from 'react';
import { Search, ShieldCheck, FileCode2, CheckCircle2, ChevronRight } from 'lucide-react';
import { API_DOMAINS } from '../../data/apiCatalog';
import { ApiDomain, ApiEndpoint, ApiVersion, CrudOperationMode } from '../../types/firstvision';

interface Props {
  apis: ApiEndpoint[];
  initialDomainFilter: ApiDomain | 'All';
  onInspectApi: (api: ApiEndpoint) => void;
  onOpenImportModal: () => void;
}

export const CatalogTab: React.FC<Props> = ({
  apis,
  initialDomainFilter,
  onInspectApi,
  onOpenImportModal,
}) => {
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<ApiDomain | 'All'>(initialDomainFilter);
  const [versionFilter, setVersionFilter] = useState<ApiVersion | 'All'>('All');
  const [crudFilter, setCrudFilter] = useState<CrudOperationMode | 'All'>('All');
  const [subsystemFilter, setSubsystemFilter] = useState<string>('All');
  const [schemaFilter, setSchemaFilter] = useState<'All' | 'portal-verified' | 'openapi-imported'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apis.filter((a) => {
      if (domainFilter !== 'All' && a.domain !== domainFilter) return false;
      if (versionFilter !== 'All' && a.version !== versionFilter) return false;
      if (crudFilter !== 'All' && a.mainframeImpact.crudMode !== crudFilter) return false;
      if (subsystemFilter !== 'All' && !a.mainframeImpact.subsystem.startsWith(subsystemFilter)) return false;
      if (schemaFilter !== 'All' && a.schemaSource !== schemaFilter) return false;
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.path.toLowerCase().includes(q) &&
        !a.domain.toLowerCase().includes(q) &&
        !a.summary.toLowerCase().includes(q) &&
        !a.mainframeImpact.impactedScreens.some((s) => s.screenCode.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [apis, search, domainFilter, versionFilter, crudFilter, subsystemFilter, schemaFilter]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All FirstVision - EMEA APIs ({filtered.length} of {apis.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any API to view Required vs. Optional parameters, Mainframe CICS screen impact, and run a simulation.
            </p>
          </div>
          <button
            onClick={onOpenImportModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF3F8] hover:bg-slate-200 text-xs font-semibold text-[#1E3A5F] shrink-0"
          >
            <FileCode2 className="w-4 h-4" /> Import OpenAPI ZIP
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search API name, path, or CICS screen (e.g. ARMB, directDebit)..."
              className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value as any)}
            className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-800"
          >
            <option value="All">All Banking Areas ({apis.length})</option>
            {API_DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={versionFilter}
            onChange={(e) => setVersionFilter(e.target.value as any)}
            className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-800"
          >
            <option value="All">All Versions</option>
            <option value="v4">v4</option>
            <option value="v3">v3</option>
            <option value="v2">v2</option>
            <option value="v1">v1</option>
            <option value="security/v1">security/v1</option>
            <option value="cbes/v2">cbes/v2</option>
            <option value="cbes/v3">cbes/v3</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={subsystemFilter}
            onChange={(e) => setSubsystemFilter(e.target.value)}
            className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-1.5 text-xs text-[#1E3A5F] font-medium"
          >
            <option value="All">All Subsystems</option>
            <option value="CMS">CMS (ARMB/ARNM/AREM/ARCB/ARTB)</option>
            <option value="ASM">ASM (Servicing & Memos)</option>
            <option value="CTA">CTA (Collections CT*)</option>
            <option value="LTS">LTS (Letters LT*)</option>
            <option value="LMS">LMS (Loyalty LM*)</option>
            <option value="FAS">FAS (Auth / 3DS / Fraud)</option>
            <option value="TRAMS">TRAMS / ITS</option>
            <option value="CBES">CBES Controls</option>
          </select>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'CREATE', 'UPDATE', 'DELETE', 'READ'] as const).map((cm) => (
              <button
                key={cm}
                onClick={() => setCrudFilter(cm)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium transition ${
                  crudFilter === cm
                    ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white'
                    : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cm === 'All' ? 'All Modes' : cm}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 ml-auto">
            {(['All', 'portal-verified', 'openapi-imported'] as const).map((sf) => (
              <button
                key={sf}
                onClick={() => setSchemaFilter(sf)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium transition ${
                  schemaFilter === sf
                    ? 'bg-[#0F766E] border-[#0F766E] text-white'
                    : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {sf === 'All'
                  ? 'All Schemas'
                  : sf === 'portal-verified'
                  ? 'Portal-Verified'
                  : 'OpenAPI Imported'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-600 border-b border-slate-200 z-10">
              <tr>
                <th className="px-4 py-3 font-semibold">API Name</th>
                <th className="px-4 py-3 font-semibold">Endpoint Path</th>
                <th className="px-4 py-3 font-semibold">Mainframe Screens & Impact</th>
                <th className="px-4 py-3 font-semibold">Fields</th>
                <th className="px-4 py-3 font-semibold">Schema</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((api) => {
                const reqCnt = api.requestFields.filter((f) => f.required).length;
                const optCnt = api.requestFields.filter((f) => !f.required).length;
                return (
                  <tr
                    key={api.id}
                    onClick={() => onInspectApi(api)}
                    className="hover:bg-[#F8FAFC] cursor-pointer transition"
                  >
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="font-bold text-slate-900">{api.title}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{api.summary}</div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-[#1E3A5F] whitespace-nowrap">
                      <span className="px-1.5 py-0.5 rounded bg-[#EEF3F8] text-[#1E3A5F] mr-1.5 font-semibold">
                        {api.method}
                      </span>
                      {api.path}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-[#1E3A5F] text-white text-[10px] font-semibold">
                          {api.mainframeImpact.crudMode}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#F0FDFA] border border-[#CCFBF1] font-mono text-[11px] text-[#0F766E]">
                          {api.mainframeImpact.impactedScreens.map((s) => s.screenCode).join(', ')}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        {api.mainframeImpact.subsystem}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-[#EEF3F8] text-[#1E3A5F] text-[11px] font-medium mr-1">
                        {reqCnt} Req
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                        {optCnt} Opt
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {api.schemaSource === 'portal-verified' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#0F766E] font-medium">
                          <ShieldCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : api.schemaSource === 'openapi-imported' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#0F766E] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Imported
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Template</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <ChevronRight className="w-4 h-4 text-slate-400 inline" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
