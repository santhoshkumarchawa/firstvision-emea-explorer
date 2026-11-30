import React, { useState } from 'react';
import {
  Users,
  CreditCard,
  Wallet,
  PieChart,
  ArrowRight,
  Calculator,
  ExternalLink,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { FIRSTVISION_OVERVIEW } from '../../data/journeys';
import { API_DOMAINS } from '../../data/apiCatalog';
import { AccountRecord, ApiDomain, ApiEndpoint } from '../../types/firstvision';
import { formatMinorUnits } from '../../data/mockBankingState';

interface Props {
  apis: ApiEndpoint[];
  activeAccount: AccountRecord;
  onSelectDomainAndGoCatalog: (domain: ApiDomain) => void;
  onInspectApi: (api: ApiEndpoint) => void;
  onNavigateTab: (tab: string) => void;
}

export const OverviewTab: React.FC<Props> = ({
  apis,
  activeAccount,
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
      {/* Clean Banking Welcome Card */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1E3A5F] to-[#174A5B] text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-teal-100 text-xs font-medium">
              FirstVision - EMEA • VisionPLUS® Banking Platform
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome, {activeAccount.customer.fullName}
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              {FIRSTVISION_OVERVIEW.summary}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => onNavigateTab('accounts')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#1E3A5F] hover:bg-slate-100 text-xs font-semibold transition shadow-sm"
              >
                Open Banking Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigateTab('journeys')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition"
              >
                View 21 Banking Journeys
              </button>
              <a
                href={FIRSTVISION_OVERVIEW.portalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-teal-100 hover:text-white text-xs font-medium"
              >
                Fiserv Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Active Account Snapshot */}
          <div className="rounded-2xl bg-white text-slate-900 p-5 min-w-[280px] shadow-md space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{activeAccount.productName}</span>
              <span className="font-mono font-semibold text-[#0F766E]">{activeAccount.currencyCode}</span>
            </div>
            <div>
              <div className="text-xs text-slate-500">Current Balance</div>
              <div className="text-2xl font-bold text-[#1E3A5F]">
                {formatMinorUnits(activeAccount.currBalMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
              <div>
                <div className="text-slate-500">Available Credit</div>
                <div className="font-semibold text-[#0F766E]">
                  {formatMinorUnits(activeAccount.availCrMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Payment Due</div>
                <div className="font-semibold text-slate-900">
                  {formatMinorUnits(activeAccount.pmtAmtDueMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Core Building Blocks */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-3">
          How FirstVision Organizes Banking Data (4 Core Entities)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {FIRSTVISION_OVERVIEW.terminology.map((item, idx) => {
            const Icon = entityIcons[idx];
            return (
              <div
                key={item.code}
                className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-[#EEF3F8] text-[#1E3A5F]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] font-medium">
                      {item.code}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{item.entity}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.summary}</p>
                  <ul className="mt-3 space-y-1.5">
                    {item.rules.map((r) => (
                      <li key={r} className="text-xs text-slate-500 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                  {item.keyApis.map((op) => {
                    const found = apis.find((a) => a.operation === op);
                    return (
                      <button
                        key={op}
                        onClick={() => found && onInspectApi(found)}
                        className="px-2 py-1 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-slate-200 text-[11px] font-mono text-[#1E3A5F] transition"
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

      {/* Data Rules & Minor Unit Helper */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">
            Important API Formatting Rules (Dates, Amounts & Validation)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FIRSTVISION_OVERVIEW.conventions.map((c) => (
              <div key={c.rule} className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
                <div className="text-xs font-semibold text-[#1E3A5F]">{c.rule}</div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{c.detail}</p>
                <code className="block mt-2 text-[11px] font-mono text-[#0F766E] bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
                  {c.example}
                </code>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#0F766E]" />
              <h3 className="text-sm font-bold text-slate-900">Amount Decimal Converter</h3>
            </div>
            <p className="text-xs text-slate-500">
              Amounts are returned in minor units (e.g. pence/cents) using <code>currNod</code>:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">JSON Value</label>
                <input
                  type="number"
                  value={rawMinor}
                  onChange={(e) => setRawMinor(e.target.value)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-1.5 text-xs font-mono text-slate-900"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">currNod</label>
                <select
                  value={nod}
                  onChange={(e) => setNod(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-1.5 text-xs font-mono text-slate-900"
                >
                  <option value={0}>0 (JPY)</option>
                  <option value={2}>2 (GBP / EUR)</option>
                  <option value={3}>3 (KWD / BHD)</option>
                </select>
              </div>
            </div>
            <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] p-3 flex items-center justify-between">
              <span className="text-xs text-[#0F766E] font-medium">Display Amount:</span>
              <span className="text-lg font-bold font-mono text-[#0F766E]">{formattedConverted}</span>
            </div>
          </div>

          {jwtApi && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5 shadow-sm">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#1E3A5F]" />
                <h3 className="text-sm font-bold text-slate-900">OAuth2 Token Entry</h3>
              </div>
              <p className="text-xs text-slate-600">
                All API calls require a Bearer token generated with scope <code>emea_firstvision</code>.
              </p>
              <button
                onClick={() => onInspectApi(jwtApi)}
                className="w-full py-2 rounded-xl bg-[#EEF3F8] hover:bg-slate-200 text-xs font-semibold text-[#1E3A5F] transition"
              >
                Inspect Token API
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Clean Domain Directory */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 mb-1">
          All {apis.length} FirstVision-EMEA APIs by Banking Area
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Select any category to open those APIs in the searchable explorer.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {domainCounts.map((dc) => (
            <button
              key={dc.domain}
              onClick={() => onSelectDomainAndGoCatalog(dc.domain)}
              className="text-left rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-slate-200 hover:border-[#1E3A5F]/40 p-3.5 transition flex items-center justify-between"
            >
              <span className="text-xs font-semibold text-slate-800">{dc.domain}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[#1E3A5F] text-xs font-bold">
                {dc.count}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
