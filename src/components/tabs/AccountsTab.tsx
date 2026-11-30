import React, { useEffect, useState } from 'react';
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

  useEffect(() => {
    setNewLimitMajor(String(activeAccount.crlimMinor / 100));
    setBlockCodeInput(activeAccount.blkCd1);
  }, [activeAccount]);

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
    setFeedback(`Credit limit updated (POST /fv_emea/v1/creditLimitUpdate)`);
    setTimeout(() => setFeedback(null), 4000);
  };

  const applyBlockCode = (code: string) => {
    setBlockCodeInput(code);
    onUpdateAccount({ blkCd1: code });
    setFeedback(`Account block code updated to "${code || 'ACTIVE'}" (POST /fv_emea/v1/accountBlockCodeUpdate)`);
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] px-4 py-3 flex items-center gap-2 text-xs font-medium text-[#0F766E]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#EEF3F8] text-[#1E3A5F]">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{activeAccount.productName}</h2>
                <div className="text-xs text-slate-500 font-mono">
                  Account {activeAccount.account} • Org {activeAccount.org} • Logo {activeAccount.logo}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openApi('accountOverview')}
                className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] text-xs font-medium text-[#1E3A5F] border border-slate-200"
              >
                Overview API
              </button>
              <button
                onClick={() => openApi('accountDetailInquiry')}
                className="px-3 py-1.5 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] text-xs font-medium text-[#0F766E] border border-[#CCFBF1]"
              >
                Detail v3 API
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
              <div className="text-xs text-slate-500">Current Balance</div>
              <div className="text-lg font-bold text-[#1E3A5F] mt-1">
                {formatMinorUnits(activeAccount.currBalMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
              </div>
            </div>
            <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] p-3.5">
              <div className="text-xs text-[#0F766E]">Available Credit</div>
              <div className="text-lg font-bold text-[#0F766E] mt-1">
                {formatMinorUnits(activeAccount.availCrMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
              <div className="text-xs text-slate-500">Credit Limit</div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {formatMinorUnits(activeAccount.crlimMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
              <div className="text-xs text-slate-500">Min Payment Due</div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {formatMinorUnits(activeAccount.pmtAmtDueMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
              </div>
              <div className="text-[11px] text-slate-400 font-mono">Due {activeAccount.dtPmtDue}</div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-500 font-medium">Credit Limit Usage</span>
              <span className="font-mono font-bold text-[#1E3A5F]">{utilPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#0F766E] transition-all rounded-full"
                style={{ width: `${utilPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2.5">
              <span className="text-slate-400 block text-[11px]">Status (intSta)</span>
              <span className="font-mono font-semibold text-slate-900">{activeAccount.intSta}</span>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2.5">
              <span className="text-slate-400 block text-[11px]">Block Code</span>
              <span className="font-mono font-semibold text-[#0F766E]">
                {activeAccount.blkCd1 || 'ACTIVE'}
              </span>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2.5">
              <span className="text-slate-400 block text-[11px]">Billing Cycle</span>
              <span className="font-mono font-semibold text-slate-900">Day {activeAccount.billingCycle}</span>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2.5">
              <span className="text-slate-400 block text-[11px]">Last Statement</span>
              <span className="font-mono font-semibold text-slate-900">{activeAccount.dtLtStmt}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#0F766E]" /> Credit Limit
              </h3>
              <button
                onClick={() => openApi('creditLimitUpdate')}
                className="text-xs font-mono text-[#0F766E] hover:underline"
              >
                creditLimitUpdate
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={newLimitMajor}
                onChange={(e) => setNewLimitMajor(e.target.value)}
                className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
              />
              <button
                onClick={applyCreditLimit}
                className="px-4 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#152A45] text-white text-xs font-semibold shrink-0"
              >
                Update
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-[#1E3A5F]" /> Account Block Status
                </span>
                <button
                  onClick={() => openApi('accountBlockCodeUpdate')}
                  className="text-xs font-mono text-[#0F766E] hover:underline"
                >
                  API
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { code: '', label: 'Active (Clear)' },
                  { code: 'B', label: 'B (Delinquent)' },
                  { code: 'F', label: 'F (Freeze)' },
                  { code: 'C', label: 'C (Closed)' },
                ].map((b) => (
                  <button
                    key={b.label}
                    onClick={() => applyBlockCode(b.code)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition ${
                      blockCodeInput === b.code
                        ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                        : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900">TRIAD Risk Scores</h3>
              <button
                onClick={() => openApi('triadDecisionInquiry')}
                className="text-xs font-mono text-[#0F766E] hover:underline"
              >
                triadDecision
              </button>
            </div>
            {activeAccount.fiScrs.map((s) => (
              <div
                key={s.model}
                className="flex items-center justify-between rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs"
              >
                <span className="text-slate-600">{s.model}</span>
                <span className="font-mono font-bold text-[#1E3A5F]">{s.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0F766E]" /> Credit Plan Segments
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Balances grouped by plan type (Retail, Cash, Balance Transfer, Promotional / EPP).
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => openApi('accountPlanInquiry')}
              className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] text-xs font-medium text-[#1E3A5F] border border-slate-200"
            >
              accountPlanInquiry v2
            </button>
            <button
              onClick={() => openApi('planLevelMonthlyInterestInquiry')}
              className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] text-xs font-medium text-slate-700 border border-slate-200"
            >
              Monthly Interest API
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Plan # / Rec #</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Description</th>
                <th className="px-4 py-3 font-semibold">APR</th>
                <th className="px-4 py-3 font-semibold">Plan Balance</th>
                <th className="px-4 py-3 font-semibold">Billed Not Paid</th>
                <th className="px-4 py-3 font-semibold">Opened</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {activeAccount.plans.map((p) => (
                <tr key={p.planNumber} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-mono font-semibold text-[#1E3A5F]">
                    {p.planNumber} / {p.recordNumber}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3F8] text-[#1E3A5F] text-[11px] font-medium">
                      {p.planType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{p.description}</td>
                  <td className="px-4 py-3 font-mono text-[#0F766E] font-medium">{p.apr.toFixed(1)}%</td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">
                    {formatMinorUnits(p.balanceMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600">
                    {formatMinorUnits(p.billedNotPaidMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-500">{p.openDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DomainApiStrip
        title="Accounts, Limits, Balances, Plans & Pricing APIs"
        domains={['Accounts, Limits & Plans']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
