import React, { useState } from 'react';
import { Wallet, ShieldAlert, TrendingUp, Layers, CheckCircle2 } from 'lucide-react';
import { AccountRecord, ApiEndpoint } from '../../types/firstvision';
import { formatMinorUnits } from '../../data/mockBankingState';
import { DomainApiStrip } from '../DomainApiStrip';

interface Props {
  activeAccount: AccountRecord;
  apis: ApiEndpoint[];
  onUpdateAccount: (patch: Partial<AccountRecord>) => void;
  onInspectApi: (api: ApiEndpoint) => void;
}

export const AccountsTab: React.FC<Props> = ({
  activeAccount,
  apis,
  onUpdateAccount,
  onInspectApi,
}) => {
  const [newLimitMajor, setNewLimitMajor] = useState(String(activeAccount.crlimMinor / 100));
  const [blockCodeInput, setBlockCodeInput] = useState(activeAccount.blkCd1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const utilPct = Math.min(
    100,
    Math.round((activeAccount.currBalMinor / Math.max(1, activeAccount.crlimMinor)) * 100)
  );

  const openApi = (op: string) => {
    const found = apis.find((a) => a.operation === op);
    if (found) onInspectApi(found);
  };

  const applyCreditLimit = () => {
    const crlimMinor = Math.max(50000, Math.round((Number(newLimitMajor) || 5000) * 100));
    const availCrMinor = Math.max(0, crlimMinor - activeAccount.currBalMinor);
    onUpdateAccount({ crlimMinor, availCrMinor });
    setFeedback(`Updated credit limit via POST /fv_emea/v1/creditLimitUpdate (crlim=${crlimMinor})`);
    setTimeout(() => setFeedback(null), 4000);
  };

  const applyBlockCode = (code: string) => {
    setBlockCodeInput(code);
    onUpdateAccount({ blkCd1: code });
    setFeedback(
      `Account blkCd1 set to "${code || 'CLEAR'}" via POST /fv_emea/v1/accountBlockCodeUpdate`
    );
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 px-4 py-3 flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Top Account Summary Powered by accountOverview v1 & accountDetailInquiry v3 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-orange-500/15 text-orange-400 border border-orange-500/30">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">{activeAccount.productName}</h2>
                <div className="text-xs text-slate-400 font-mono">
                  acct: {activeAccount.account} • org: {activeAccount.org} • logo: {activeAccount.logo} • currNod:{' '}
                  {activeAccount.currencyNod}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openApi('accountOverview')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 border border-slate-700"
              >
                accountOverview v1
              </button>
              <button
                onClick={() => openApi('accountDetailInquiry')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-orange-300 border border-slate-700"
              >
                accountDetailInquiry v3
              </button>
            </div>
          </div>

          {/* Balances & Utilization */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Current Balance (currBal)</div>
              <div className="text-lg font-bold text-white mt-0.5">
                {formatMinorUnits(activeAccount.currBalMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Available Credit (availCr)</div>
              <div className="text-lg font-bold text-emerald-400 mt-0.5">
                {formatMinorUnits(activeAccount.availCrMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Credit Limit (crlim)</div>
              <div className="text-lg font-bold text-sky-300 mt-0.5">
                {formatMinorUnits(activeAccount.crlimMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Min Due (pmtAmtDue)</div>
              <div className="text-lg font-bold text-amber-300 mt-0.5">
                {formatMinorUnits(activeAccount.pmtAmtDueMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">Due: {activeAccount.dtPmtDue}</div>
            </div>
          </div>

          {/* Credit Utilization Gauge */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Credit Utilization</span>
              <span className="font-mono font-bold text-white">{utilPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all ${
                  utilPct > 85 ? 'bg-rose-500' : utilPct > 55 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${utilPct}%` }}
              />
            </div>
          </div>

          {/* Account Flags & Block Codes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2">
              <span className="text-slate-400 block text-[10px]">Internal Status (intSta)</span>
              <span className="font-mono font-bold text-white">{activeAccount.intSta}</span>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2">
              <span className="text-slate-400 block text-[10px]">Block Code 1 (blkCd1)</span>
              <span className={`font-mono font-bold ${activeAccount.blkCd1 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {activeAccount.blkCd1 || 'NONE (Active)'}
              </span>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2">
              <span className="text-slate-400 block text-[10px]">Billing Cycle</span>
              <span className="font-mono font-bold text-white">Day {activeAccount.billingCycle}</span>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2">
              <span className="text-slate-400 block text-[10px]">Last Statement (dtLtStmt)</span>
              <span className="font-mono font-bold text-white">{activeAccount.dtLtStmt}</span>
            </div>
          </div>
        </div>

        {/* Right Interactive Controls: Limit Update, Block Code, TRIAD Scores */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Credit Limit Control
              </h3>
              <button
                onClick={() => openApi('creditLimitUpdate')}
                className="text-[11px] font-mono text-sky-400 hover:underline"
              >
                creditLimitUpdate v1
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={newLimitMajor}
                onChange={(e) => setNewLimitMajor(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
              />
              <button
                onClick={applyCreditLimit}
                className="px-3 py-1.5 rounded-lg bg-fiserv-orange hover:bg-fiserv-orangeDark text-white text-xs font-semibold shrink-0"
              >
                Update Limit
              </button>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> Account Block Code (blkCd1)
                </span>
                <button
                  onClick={() => openApi('accountBlockCodeUpdate')}
                  className="text-[11px] font-mono text-sky-400 hover:underline"
                >
                  API
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { code: '', label: 'Active (Clear)' },
                  { code: 'B', label: 'B (Delinquent)' },
                  { code: 'F', label: 'F (Freeze)' },
                  { code: 'C', label: 'C (Closed)' },
                ].map((b) => (
                  <button
                    key={b.label}
                    onClick={() => applyBlockCode(b.code)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium border transition ${
                      blockCodeInput === b.code
                        ? 'bg-rose-500/20 text-rose-200 border-rose-500/40'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                TRIAD Behaviour Scores (fiScrs[])
              </h3>
              <button
                onClick={() => openApi('triadDecisionInquiry')}
                className="text-[11px] font-mono text-sky-400 hover:underline"
              >
                triadDecisionInquiry
              </button>
            </div>
            {activeAccount.fiScrs.map((s) => (
              <div
                key={s.model}
                className="flex items-center justify-between rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs"
              >
                <span className="text-slate-300">{s.model}</span>
                <span className="font-mono font-bold text-sky-300">{s.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Plan Segments Table (VisionPLUS Plan Segments) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-orange-400" /> Plan Segments (VisionPLUS® Balance Buckets)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Each transaction posts into a 5-digit Plan Number + Record Number storing separate APRs, balances, and deferments.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => openApi('accountPlanInquiry')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 border border-slate-700"
            >
              accountPlanInquiry v2
            </button>
            <button
              onClick={() => openApi('planLevelMonthlyInterestInquiry')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700"
            >
              planLevelMonthlyInterestInquiry v2
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400">
              <tr>
                <th className="px-3 py-2.5">Plan # / Rec #</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Description</th>
                <th className="px-3 py-2.5">APR</th>
                <th className="px-3 py-2.5">Plan Balance</th>
                <th className="px-3 py-2.5">Billed Not Paid</th>
                <th className="px-3 py-2.5">Open Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {activeAccount.plans.map((p) => (
                <tr key={p.planNumber} className="bg-slate-900/40 hover:bg-slate-800/40">
                  <td className="px-3 py-2.5 font-mono text-orange-300">
                    {p.planNumber} / {p.recordNumber}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-[11px]">
                      {p.planType}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-200">{p.description}</td>
                  <td className="px-3 py-2.5 font-mono text-sky-300">{p.apr.toFixed(1)}%</td>
                  <td className="px-3 py-2.5 font-mono font-semibold text-white">
                    {formatMinorUnits(p.balanceMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-300">
                    {formatMinorUnits(p.billedNotPaidMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-400">{p.openDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DomainApiStrip
        title="All Accounts, Limits, Balances, Plans & Pricing APIs"
        domains={['Accounts, Limits & Plans']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
