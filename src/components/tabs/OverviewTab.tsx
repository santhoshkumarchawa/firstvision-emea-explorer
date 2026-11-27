import React, { useState } from 'react';
import {
  Layers,
  Users,
  CreditCard,
  Wallet,
  PieChart,
  ArrowRight,
  BookOpen,
  Calculator,
  AlertOctagon,
  ExternalLink,
  KeyRound,
} from 'lucide-react';
import { FIRSTVISION_OVERVIEW } from '../../data/journeys';
import { API_DOMAINS } from '../../data/apiCatalog';
import { ApiDomain, ApiEndpoint } from '../../types/firstvision';

interface Props {
  apis: ApiEndpoint[];
  onSelectDomainAndGoCatalog: (domain: ApiDomain) => void;
  onInspectApi: (api: ApiEndpoint) => void;
  onNavigateTab: (tab: string) => void;
}

export const OverviewTab: React.FC<Props> = ({
  apis,
  onSelectDomainAndGoCatalog,
  onInspectApi,
  onNavigateTab,
}) => {
  const [rawMinor, setRawMinor] = useState('13000');
  const [nod, setNod] = useState(2);

  const numericMinor = Number(rawMinor) || 0;
  const formattedConverted = (numericMinor / Math.pow(10, nod)).toLocaleString('en-GB', {
    minimumFractionDigits: nod,
    maximumFractionDigits: nod,
  });

  const jwtApi = apis.find((a) => a.operation === 'token/jwt/generate');

  const domainCounts = API_DOMAINS.map((domain) => ({
    domain,
    count: apis.filter((a) => a.domain === domain).length,
  }));

  const entityIcons = [Users, Wallet, CreditCard, PieChart];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-[#0F2442] to-slate-900 border border-slate-700/80 p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-300 text-xs font-semibold">
              <Layers className="w-3.5 h-3.5" /> Fiserv VisionPLUS® Core • EMEA Issuing Platform
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Understanding FirstVision - EMEA Visually
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">{FIRSTVISION_OVERVIEW.summary}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => onNavigateTab('journeys')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-fiserv-orange hover:bg-fiserv-orangeDark text-white text-xs font-semibold transition"
              >
                Explore 21 Self-Servicing Journeys <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigateTab('catalog')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-600 transition"
              >
                Browse All {apis.length} APIs
              </button>
              <a
                href={FIRSTVISION_OVERVIEW.portalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sky-300 hover:text-sky-200 text-xs font-medium"
              >
                Fiserv Portal Docs <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 text-center">
              <div className="text-2xl font-bold text-white">{apis.length}</div>
              <div className="text-xs text-slate-400">Total REST APIs</div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 text-center">
              <div className="text-2xl font-bold text-orange-400">21</div>
              <div className="text-xs text-slate-400">Core Journeys</div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 text-center">
              <div className="text-2xl font-bold text-sky-400">4</div>
              <div className="text-xs text-slate-400">VisionPLUS Entities</div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 text-center">
              <div className="text-2xl font-bold text-emerald-400">v1–v4</div>
              <div className="text-xs text-slate-400">+ CBES & OAuth2</div>
            </div>
          </div>
        </div>
      </div>

      {/* VisionPLUS 4-Pillar Data Model */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-4 h-4 text-orange-400" />
          <h2 className="text-base font-bold text-white">
            How FirstVision-EMEA Works: The 4 VisionPLUS® Core Entities
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {FIRSTVISION_OVERVIEW.terminology.map((item, idx) => {
            const Icon = entityIcons[idx];
            return (
              <div
                key={item.code}
                className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2 rounded-lg bg-orange-500/15 text-orange-400 border border-orange-500/20">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-sky-300">
                      {item.code}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{item.entity}</h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{item.summary}</p>
                  <ul className="mt-3 space-y-1.5">
                    {item.rules.map((r) => (
                      <li key={r} className="text-[11px] text-slate-400 flex items-start gap-1.5">
                        <span className="text-orange-400 mt-0.5">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-1.5">
                  {item.keyApis.map((op) => {
                    const found = apis.find((a) => a.operation === op);
                    return (
                      <button
                        key={op}
                        onClick={() => found && onInspectApi(found)}
                        className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[10px] font-mono text-sky-300 transition"
                      >
                        {op}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Data Conventions & Live currNod Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white">
              FirstVision API Data Rules & Validation (from API User Guide)
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FIRSTVISION_OVERVIEW.conventions.map((c) => (
              <div key={c.rule} className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
                <div className="text-xs font-semibold text-white">{c.rule}</div>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{c.detail}</p>
                <code className="block mt-2 text-[10px] font-mono text-emerald-300 bg-slate-900 px-2 py-1 rounded">
                  {c.example}
                </code>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive currNod Converter + Auth Quick Card */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-bold text-white">Live Minor-Unit (currNod) Visualizer</h3>
            </div>
            <p className="text-[11px] text-slate-400">
              FirstVision omits decimal points in JSON amounts. Try changing raw value or <code>currNod</code>:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">JSON Minor Units</label>
                <input
                  type="number"
                  value={rawMinor}
                  onChange={(e) => setRawMinor(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">currNod (Decimals)</label>
                <select
                  value={nod}
                  onChange={(e) => setNod(Number(e.target.value))}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-white"
                >
                  <option value={0}>0 (e.g. JPY)</option>
                  <option value={2}>2 (GBP / EUR / USD)</option>
                  <option value={3}>3 (BHD / KWD)</option>
                </select>
              </div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 flex items-center justify-between">
              <span className="text-xs text-slate-400">Formatted Display Amount:</span>
              <span className="text-lg font-bold font-mono text-emerald-400">{formattedConverted}</span>
            </div>
          </div>

          {jwtApi && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-orange-400" />
                <h3 className="text-sm font-bold text-white">Auth Entry Point (Required First)</h3>
              </div>
              <p className="text-[11px] text-slate-400">
                All <code>/fv_emea/</code> APIs require an OAuth2 Bearer token generated via signed JWT{' '}
                <code>client_assertion</code> with scope <code>emea_firstvision</code>.
              </p>
              <button
                onClick={() => onInspectApi(jwtApi)}
                className="w-full mt-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 border border-slate-700 transition"
              >
                Inspect Generate CC Token with JWT v1
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Domain Map across all 349 APIs */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
        <h2 className="text-sm font-bold text-white mb-1">
          Complete FirstVision-EMEA Capability Map ({apis.length} APIs)
        </h2>
        <p className="text-xs text-slate-400 mb-4">
          Click any domain card to jump straight to those APIs in the full 349-API Explorer.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {domainCounts.map((dc) => (
            <button
              key={dc.domain}
              onClick={() => onSelectDomainAndGoCatalog(dc.domain)}
              className="text-left rounded-xl bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-orange-500/40 p-3.5 transition group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white group-hover:text-orange-300">{dc.domain}</span>
                <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-300 text-xs font-bold">
                  {dc.count}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-amber-400"
                  style={{ width: `${Math.max(8, Math.round((dc.count / 55) * 100))}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
