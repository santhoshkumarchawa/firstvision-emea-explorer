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
  const [payMemo, setPayMemo] = useState('Mobile Banking Faster Payment');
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
      `Posted real-time payment of ${formatMinorUnits(minor, activeAccount.currencyCode, activeAccount.currencyNod)} via POST /fv_emea/v2/realTimePaymentWithMemo`
    );
    setTimeout(() => setNotice(null), 4000);
  };

  const handleSaveDD = () => {
    onUpdateDirectDebit({ enabled: ddEnabled, collectionType: ddType });
    setNotice('Direct Debit mandate updated via POST /fv_emea/v2/directDebitUpdate');
    setTimeout(() => setNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 px-4 py-3 flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Transaction Inquiry v4 Visual Workbench */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-orange-400" /> Transaction Ledger (`Transaction Inquiry v4`)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              <code>POST /fv_emea/v4/transactionInquiry</code> — up to 50 txns/page, Effective vs Posting date filter &
              keyset pagination.
            </p>
          </div>
          <button
            onClick={() => openApi('transactionInquiry')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 border border-slate-700"
          >
            Inspect transactionInquiry v4
          </button>
        </div>

        {/* v4 Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="keyword (max 20 chars)..."
              className="w-full rounded-lg bg-slate-950 border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white"
            />
          </div>
          <select
            value={txnDetail}
            onChange={(e) => setTxnDetail(e.target.value as any)}
            className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
          >
            <option value="B">txnDetail: B (Both Current & Statemented)</option>
            <option value="C">txnDetail: C (Current Cycle)</option>
            <option value="R">txnDetail: R (Recent Statemented)</option>
            <option value="M">txnDetail: M (Specific Month)</option>
          </select>
          <select
            value={txnDateSel}
            onChange={(e) => setTxnDateSel(e.target.value as any)}
            className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
          >
            <option value="E">txnDateSel: E (Effective Date)</option>
            <option value="P">txnDateSel: P (Posting Date)</option>
          </select>
          <select
            value={foreignOnly}
            onChange={(e) => setForeignOnly(e.target.value as any)}
            className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
          >
            <option value="all">foreignUse: All (Local & Foreign)</option>
            <option value="0">foreignUse: 0 (Local Only)</option>
            <option value="1">foreignUse: 1 (Foreign Only)</option>
          </select>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400">
              <tr>
                <th className="px-3 py-2.5">{txnDateSel === 'E' ? 'effDate' : 'postDate'}</th>
                <th className="px-3 py-2.5">Description</th>
                <th className="px-3 py-2.5">Type / Code</th>
                <th className="px-3 py-2.5">Plan / Seq</th>
                <th className="px-3 py-2.5">AuthCode</th>
                <th className="px-3 py-2.5 text-right">Amount (amt)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredTxns.map((t) => (
                <tr key={t.recNbr} className="bg-slate-900/40 hover:bg-slate-800/40">
                  <td className="px-3 py-2.5 font-mono text-slate-300">
                    {txnDateSel === 'E' ? t.effDate : t.postDate}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-white">
                    {t.description}
                    {t.foreignUse === '1' && (
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[10px]">
                        FX
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-slate-400 font-mono">
                    {t.type} ({t.txnCode})
                  </td>
                  <td className="px-3 py-2.5 font-mono text-orange-300">
                    {t.plan}/{t.planSeq}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-400">{t.authCode}</td>
                  <td
                    className={`px-3 py-2.5 text-right font-mono font-bold ${
                      t.amtMinor < 0 ? 'text-emerald-400' : 'text-white'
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

      {/* Bottom 3 Cards: Authorizations, Direct Debit, Real-Time Payment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Authorisations */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" /> Authorisations
            </h3>
            <button
              onClick={() => openApi('outstandingAuthorisationInquiry')}
              className="text-[11px] font-mono text-sky-400 hover:underline"
            >
              outstandingAuth v2
            </button>
          </div>
          <div className="space-y-2">
            {activeAccount.authorisations.map((au) => (
              <div
                key={au.authCode}
                className="rounded-lg bg-slate-950 border border-slate-800 p-2.5 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{au.merchant}</div>
                  <div className="text-[10px] font-mono text-slate-400">
                    {au.authCode} • {au.date}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-white">
                    {formatMinorUnits(au.amtMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </div>
                  <span
                    className={`text-[10px] font-semibold ${
                      au.status === 'Pending' ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {au.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Direct Debit Mandate */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-sky-400" /> Direct Debit Mandate
            </h3>
            <button
              onClick={() => openApi('directDebitInquiry')}
              className="text-[11px] font-mono text-sky-400 hover:underline"
            >
              directDebitInquiry v2
            </button>
          </div>
          <div className="text-xs text-slate-400 font-mono bg-slate-950 rounded-lg p-2.5 border border-slate-800">
            {activeAccount.directDebit.bankName} • {activeAccount.directDebit.ibanOrSortAccount}
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={ddEnabled}
              onChange={(e) => setDdEnabled(e.target.checked)}
              className="accent-orange-500"
            />
            Direct Debit Active (<code>achAmtPctFlg</code>)
          </label>
          <select
            value={ddType}
            onChange={(e) => setDdType(e.target.value as any)}
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
          >
            <option value="Minimum Due">Collect Minimum Payment Due</option>
            <option value="Full Balance">Collect Full Statement Balance</option>
            <option value="Fixed Amount">Collect Fixed Amount</option>
          </select>
          <button
            onClick={handleSaveDD}
            className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700"
          >
            Save via directDebitUpdate v2
          </button>
        </div>

        {/* Real-Time Payment */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Banknote className="w-4 h-4 text-emerald-400" /> Real-Time Payment
            </h3>
            <button
              onClick={() => openApi('realTimePaymentWithMemo')}
              className="text-[11px] font-mono text-sky-400 hover:underline"
            >
              realTimePayment v2
            </button>
          </div>
          <form onSubmit={handlePay} className="space-y-2.5">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Payment Amount ({activeAccount.currencyCode})
              </label>
              <input
                type="number"
                value={payMajor}
                onChange={(e) => setPayMajor(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Payment Memo</label>
              <input
                value={payMemo}
                onChange={(e) => setPayMemo(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
            >
              Post Payment Now
            </button>
          </form>
        </div>
      </div>

      <DomainApiStrip
        title="All Transactions, Authorisations, Payments & Direct Debit APIs"
        domains={['Transactions & Authorisations', 'Payments & Direct Debit']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
