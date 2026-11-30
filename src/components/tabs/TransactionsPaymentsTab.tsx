import React, { useState } from 'react';
import { ArrowLeftRight, CreditCard, Banknote, Search, CheckCircle2, Clock } from 'lucide-react';
import { AccountRecord, ApiEndpoint } from '../../types/firstvision';
import { formatMinorUnits } from '../../data/mockBankingState';
import { DomainApiStrip } from '../DomainApiStrip';

interface Props {
  activeAccount: AccountRecord;
  apis: ApiEndpoint[];
  onMakePayment: (amountMinor: number, memo: string) => void;
  onUpdateDirectDebit: (patch: Partial<AccountRecord['directDebit']>) => void;
  onInspectApi: (api: ApiEndpoint) => void;
}

export const TransactionsPaymentsTab: React.FC<Props> = ({
  activeAccount,
  apis,
  onMakePayment,
  onUpdateDirectDebit,
  onInspectApi,
}) => {
  const [keyword, setKeyword] = useState('');
  const [txnDetail, setTxnDetail] = useState<'B' | 'C' | 'R' | 'M'>('B');
  const [txnDateSel, setTxnDateSel] = useState<'E' | 'P'>('E');
  const [foreignOnly, setForeignOnly] = useState<'all' | '0' | '1'>('all');

  const [payMajor, setPayMajor] = useState('150');
  const [payMemo, setPayMemo] = useState('Faster Payment Transfer');
  const [ddEnabled, setDdEnabled] = useState(activeAccount.directDebit.enabled);
  const [ddType, setDdType] = useState(activeAccount.directDebit.collectionType);
  const [notice, setNotice] = useState<string | null>(null);

  const openApi = (op: string) => {
    const found = apis.find((a) => a.operation === op);
    if (found) onInspectApi(found);
  };

  const filteredTxns = activeAccount.transactions.filter((t) => {
    if (keyword && !t.description.toLowerCase().includes(keyword.toLowerCase())) return false;
    if (foreignOnly !== 'all' && t.foreignUse !== foreignOnly) return false;
    return true;
  });

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    const minor = Math.round((Number(payMajor) || 0) * 100);
    if (minor <= 0) return;
    onMakePayment(minor, payMemo);
    setNotice(
      `Payment of ${formatMinorUnits(minor, activeAccount.currencyCode, activeAccount.currencyNod)} posted (realTimePaymentWithMemo v2)`
    );
    setTimeout(() => setNotice(null), 4000);
  };

  const handleSaveDD = () => {
    onUpdateDirectDebit({ enabled: ddEnabled, collectionType: ddType });
    setNotice('Direct Debit mandate updated (directDebitUpdate v2)');
    setTimeout(() => setNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] px-4 py-3 flex items-center gap-2 text-xs font-medium text-[#0F766E]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-[#0F766E]" /> Recent Transactions
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Powered by <code>POST /fv_emea/v4/transactionInquiry</code> (up to 50 items per call).
            </p>
          </div>
          <button
            onClick={() => openApi('transactionInquiry')}
            className="px-3 py-1.5 rounded-xl bg-[#EEF3F8] hover:bg-slate-200 text-xs font-semibold text-[#1E3A5F]"
          >
            Inspect transactionInquiry v4
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search merchant..."
              className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900"
            />
          </div>
          <select
            value={txnDetail}
            onChange={(e) => setTxnDetail(e.target.value as any)}
            className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-800"
          >
            <option value="B">All (Current & Statemented)</option>
            <option value="C">Current Cycle Only</option>
            <option value="R">Recent Statemented</option>
            <option value="M">Specific Month</option>
          </select>
          <select
            value={txnDateSel}
            onChange={(e) => setTxnDateSel(e.target.value as any)}
            className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-800"
          >
            <option value="E">Date: Effective Date</option>
            <option value="P">Date: Posting Date</option>
          </select>
          <select
            value={foreignOnly}
            onChange={(e) => setForeignOnly(e.target.value as any)}
            className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-800"
          >
            <option value="all">Currency: All</option>
            <option value="0">Domestic Only</option>
            <option value="1">Foreign Currency Only</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">{txnDateSel === 'E' ? 'Effective Date' : 'Posting Date'}</th>
                <th className="px-4 py-3 font-semibold">Merchant / Description</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredTxns.map((t) => (
                <tr key={t.recNbr} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-mono text-slate-500">
                    {txnDateSel === 'E' ? t.effDate : t.postDate}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {t.description}
                    {t.foreignUse === '1' && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-[#EEF3F8] text-[#1E3A5F] text-[10px] font-semibold">
                        FX
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{t.type}</td>
                  <td className="px-4 py-3 font-mono text-[#0F766E]">{t.plan}</td>
                  <td
                    className={`px-4 py-3 text-right font-mono font-bold ${
                      t.amtMinor < 0 ? 'text-[#0F766E]' : 'text-slate-900'
                    }`}
                  >
                    {formatMinorUnits(t.amtMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#1E3A5F]" /> Pending Authorisations
            </h3>
            <button
              onClick={() => openApi('outstandingAuthorisationInquiry')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              API
            </button>
          </div>
          <div className="space-y-2">
            {activeAccount.authorisations.map((au) => (
              <div
                key={au.authCode}
                className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-900">{au.merchant}</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {au.authCode} • {au.date}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-slate-900">
                    {formatMinorUnits(au.amtMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </div>
                  <span className="text-[11px] font-medium text-[#0F766E]">{au.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#0F766E]" /> Direct Debit
            </h3>
            <button
              onClick={() => openApi('directDebitInquiry')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              API
            </button>
          </div>
          <div className="text-xs text-slate-600 font-mono bg-[#F8FAFC] rounded-xl p-3 border border-slate-200">
            {activeAccount.directDebit.bankName} • {activeAccount.directDebit.ibanOrSortAccount}
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={ddEnabled}
              onChange={(e) => setDdEnabled(e.target.checked)}
              className="accent-[#0F766E]"
            />
            Direct Debit Active
          </label>
          <select
            value={ddType}
            onChange={(e) => setDdType(e.target.value as any)}
            className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-800"
          >
            <option value="Minimum Due">Minimum Payment Due</option>
            <option value="Full Balance">Full Statement Balance</option>
            <option value="Fixed Amount">Fixed Amount</option>
          </select>
          <button
            onClick={handleSaveDD}
            className="w-full py-2.5 rounded-xl bg-[#EEF3F8] hover:bg-slate-200 text-xs font-semibold text-[#1E3A5F]"
          >
            Save Direct Debit Mandate
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Banknote className="w-4 h-4 text-[#0F766E]" /> Make a Payment
            </h3>
            <button
              onClick={() => openApi('realTimePaymentWithMemo')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              API
            </button>
          </div>
          <form onSubmit={handlePay} className="space-y-2.5">
            <div>
              <label className="text-xs text-slate-600 block mb-1">
                Amount ({activeAccount.currencyCode})
              </label>
              <input
                type="number"
                value={payMajor}
                onChange={(e) => setPayMajor(e.target.value)}
                className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1">Reference / Memo</label>
              <input
                value={payMemo}
                onChange={(e) => setPayMemo(e.target.value)}
                className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold transition"
            >
              Pay Now
            </button>
          </form>
        </div>
      </div>

      <DomainApiStrip
        title="Transactions, Authorisations, Payments & Direct Debit APIs"
        domains={['Transactions & Authorisations', 'Payments & Direct Debit']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
