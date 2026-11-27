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
  const [actionFilter, setActionFilter] = useState<string>('All');
  const [crudFilter, setCrudFilter] = useState<CrudOperationMode | 'All'>('All');
  const [subsystemFilter, setSubsystemFilter] = useState<string>('All');
  const [schemaFilter, setSchemaFilter] = useState<'All' | 'portal-verified' | 'openapi-imported'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apis.filter((a) => {
      if (domainFilter !== 'All' && a.domain !== domainFilter) return false;
      if (versionFilter !== 'All' && a.version !== versionFilter) return false;
      if (actionFilter !== 'All' && a.actionType !== actionFilter) return false;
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
  }, [apis, search, domainFilter, versionFilter, actionFilter, crudFilter, subsystemFilter, schemaFilter]);

  return (
    <div className="space-y-5">
      {/* Filter Header */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">
              Complete FirstVision - EMEA API Catalog ({filtered.length} of {apis.length} APIs)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Every API from Fiserv Developer Studio under <code>FirstVisionEMEA</code> (`prod`). Click any endpoint to
              inspect Required vs. Optional parameters and run a live simulation.
            </p>
          </div>
          <button
            onClick={onOpenImportModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-amber-300 shrink-0"
          >
            <FileCode2 className="w-3.5 h-3.5" /> Import OpenAPI ZIP
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by API name, path, or keyword (e.g. directDebit, pin, loyalty)..."
              className="w-full rounded-lg bg-slate-950 border border-slate-700 pl-9 pr-3 py-2 text-xs text-white focus:border-orange-500 focus:outline-none"
            />
          </div>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value as any)}
            className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
          >
            <option value="All">All Domains ({apis.length})</option>
            {API_DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={versionFilter}
            onChange={(e) => setVersionFilter(e.target.value as any)}
            className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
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
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
          >
            <option value="All">All Action Types</option>
            <option value="Inquiry">Inquiry / Read</option>
            <option value="Create">Create / Add</option>
            <option value="Update">Update / Action</option>
            <option value="Delete">Delete / Cancel</option>
            <option value="Security">Security / Auth</option>
            <option value="Notification">Notification</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400">Mainframe Subsystem:</span>
          <select
            value={subsystemFilter}
            onChange={(e) => setSubsystemFilter(e.target.value)}
            className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1 text-xs text-emerald-300"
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

          <span className="text-slate-400 ml-2">Mainframe CRUD Impact:</span>
          {(['All', 'CREATE', 'UPDATE', 'DELETE', 'READ'] as const).map((cm) => (
            <button
              key={cm}
              onClick={() => setCrudFilter(cm)}
              className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition ${
                crudFilter === cm
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cm === 'All' ? 'All Modes' : cm}
            </button>
          ))}

          <span className="text-slate-400 ml-2">Schema:</span>
          {(['All', 'portal-verified', 'openapi-imported'] as const).map((sf) => (
            <button
              key={sf}
              onClick={() => setSchemaFilter(sf)}
              className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition ${
                schemaFilter === sf
                  ? 'bg-sky-500/20 border-sky-500/40 text-sky-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {sf === 'All'
                ? 'All'
                : sf === 'portal-verified'
                ? 'Portal-Verified'
                : 'OpenAPI Imported'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden">
        <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-950 text-slate-400 border-b border-slate-800 z-10">
              <tr>
                <th className="px-4 py-3">API Name & Plain-English Summary</th>
                <th className="px-4 py-3">Endpoint Path</th>
                <th className="px-4 py-3">Mainframe Screens & CRUD Impact</th>
                <th className="px-4 py-3">Required / Optional</th>
                <th className="px-4 py-3">Schema</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((api) => {
                const reqCnt = api.requestFields.filter((f) => f.required).length;
                const optCnt = api.requestFields.filter((f) => !f.required).length;
                return (
                  <tr
                    key={api.id}
                    onClick={() => onInspectApi(api)}
                    className="hover:bg-slate-800/60 cursor-pointer transition"
                  >
                    <td className="px-4 py-3 max-w-xs">
                      <div className="font-bold text-white">{api.title}</div>
                      <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{api.summary}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-sky-300 whitespace-nowrap">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 mr-1.5 font-bold">
                        {api.method}
                      </span>
                      {api.path}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            api.mainframeImpact.crudMode === 'CREATE'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : api.mainframeImpact.crudMode === 'UPDATE'
                              ? 'bg-amber-500/20 text-amber-300'
                              : api.mainframeImpact.crudMode === 'DELETE'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {api.mainframeImpact.crudMode}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 font-mono text-[10px] text-emerald-300">
                          {api.mainframeImpact.impactedScreens.map((s) => s.screenCode).join(', ')}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {api.mainframeImpact.subsystem}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[11px] font-semibold mr-1">
                        {reqCnt} Req
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[11px]">
                        {optCnt} Opt
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {api.schemaSource === 'portal-verified' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-sky-300">
                          <ShieldCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : api.schemaSource === 'openapi-imported' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Imported
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500">Template</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ChevronRight className="w-4 h-4 text-slate-500 inline" />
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
