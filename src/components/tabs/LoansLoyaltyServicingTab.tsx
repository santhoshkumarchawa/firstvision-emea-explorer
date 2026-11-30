import React, { useState } from 'react';
import {
  Calculator,
  Gift,
  FileText,
  ShieldCheck,
  Plane,
  MessageSquarePlus,
  CheckCircle2,
  KeyRound,
  Lock,
} from 'lucide-react';
import { AccountRecord, ApiEndpoint } from '../../types/firstvision';
import { formatMinorUnits } from '../../data/mockBankingState';
import { DomainApiStrip } from '../DomainApiStrip';

interface BaseProps {
  activeAccount: AccountRecord;
  apis: ApiEndpoint[];
  onInspectApi: (api: ApiEndpoint) => void;
}

export const LoansTab: React.FC<BaseProps> = ({ activeAccount, apis, onInspectApi }) => {
  const [principalMajor, setPrincipalMajor] = useState('600');
  const [months, setMonths] = useState(6);
  const [apr, setApr] = useState(7.9);
  const [bookedMsg, setBookedMsg] = useState<string | null>(null);

  const principal = Math.max(100, Number(principalMajor) || 600);
  const monthlyRate = apr / 100 / 12;
  const monthlyPayment =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));

  const openApi = (op: string) => {
    const found = apis.find((a) => a.operation === op);
    if (found) onInspectApi(found);
  };

  return (
    <div className="space-y-6">
      {bookedMsg && (
        <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] px-4 py-3 flex items-center gap-2 text-xs font-medium text-[#0F766E]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{bookedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#0F766E]" /> Instalment Plan Calculator (EPP / FPP)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulate splitting a purchase or balance into monthly instalments.
              </p>
            </div>
            <button
              onClick={() => openApi('instalmentSimulate')}
              className="px-3 py-1.5 rounded-xl bg-[#EEF3F8] hover:bg-slate-200 text-xs font-medium text-[#1E3A5F]"
            >
              instalmentSimulate v1
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">
                Amount ({activeAccount.currencyCode})
              </label>
              <input
                type="number"
                value={principalMajor}
                onChange={(e) => setPrincipalMajor(e.target.value)}
                className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">Term</label>
              <select
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-800"
              >
                <option value={3}>3 Months</option>
                <option value={6}>6 Months</option>
                <option value={12}>12 Months</option>
                <option value={24}>24 Months</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">APR (%)</label>
              <select
                value={apr}
                onChange={(e) => setApr(Number(e.target.value))}
                className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-800"
              >
                <option value={0}>0.0% (Promo EPP)</option>
                <option value={7.9}>7.9% (Fixed Plan)</option>
                <option value={14.9}>14.9% (Standard)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] p-3.5">
              <div className="text-xs text-[#0F766E]">Monthly Payment</div>
              <div className="text-lg font-bold text-[#0F766E] font-mono mt-0.5">
                {activeAccount.currencyCode === 'GBP' ? '£' : '€'}
                {monthlyPayment.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
              <div className="text-xs text-slate-500">Total Payable</div>
              <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
                {activeAccount.currencyCode === 'GBP' ? '£' : '€'}
                {(monthlyPayment * months).toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
              <div className="text-xs text-slate-500">Total Interest</div>
              <div className="text-lg font-bold text-[#1E3A5F] font-mono mt-0.5">
                {activeAccount.currencyCode === 'GBP' ? '£' : '€'}
                {Math.max(0, monthlyPayment * months - principal).toFixed(2)}
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              setBookedMsg(
                `Simulated ${months}-month EPP plan booking (POST /fv_emea/v2/eppTransactionPlanAdd)`
              )
            }
            className="px-4 py-2.5 rounded-xl bg-[#1E3A5F] hover:bg-[#152A45] text-white text-xs font-semibold transition"
          >
            Book Instalment Plan
          </button>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900">Plan Types Explained</h3>
          <div className="space-y-2.5 text-xs">
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
              <div className="font-bold text-[#1E3A5F]">EPP (Equal Payment Plan)</div>
              <p className="text-slate-600 mt-1">
                Convert an eligible posted card purchase into fixed monthly instalments.
              </p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
              <div className="font-bold text-[#0F766E]">FPP / Loan Plans</div>
              <p className="text-slate-600 mt-1">
                Fixed Payment Plans and structured instalment loans under your credit limit.
              </p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
              <div className="font-bold text-[#1E3A5F]">Payment Protection Insurance</div>
              <p className="text-slate-600 mt-1">
                Enrol and view insurance policies attached to the account.
              </p>
            </div>
          </div>
        </div>
      </div>

      <DomainApiStrip
        title="Loans, Instalments (EPP/FPP/FRP) & Insurance APIs"
        domains={['Loans, Instalments & Insurance']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};

export const LoyaltyTab: React.FC<
  BaseProps & { onRedeemPoints: (pts: number) => void }
> = ({ activeAccount, apis, onRedeemPoints, onInspectApi }) => {
  const [redeemPts, setRedeemPts] = useState('2500');
  const [msg, setMsg] = useState<string | null>(null);

  const openApi = (op: string) => {
    const found = apis.find((a) => a.operation === op);
    if (found) onInspectApi(found);
  };

  const handleRedeem = () => {
    const pts = Math.min(activeAccount.loyalty.totalPtsBal, Math.max(0, Number(redeemPts) || 0));
    if (pts <= 0) return;
    onRedeemPoints(pts);
    setMsg(`Redeemed ${pts.toLocaleString()} points (POST /fv_emea/v2/loyaltyRedemption)`);
    setTimeout(() => setMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] px-4 py-3 flex items-center gap-2 text-xs font-medium text-[#0F766E]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Gift className="w-4 h-4 text-[#0F766E]" /> {activeAccount.loyalty.schemeName}
            </h2>
            <button
              onClick={() => openApi('loyaltyAccountInquiry')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              API
            </button>
          </div>
          <div className="rounded-xl bg-[#EEF3F8] p-4">
            <div className="text-xs text-slate-600">Available Points</div>
            <div className="text-3xl font-bold text-[#1E3A5F] font-mono mt-1">
              {activeAccount.loyalty.totalPtsBal.toLocaleString()} pts
            </div>
            <div className="text-[11px] text-[#0F766E] font-medium mt-1">
              {activeAccount.loyalty.redemptionRate}
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              value={redeemPts}
              onChange={(e) => setRedeemPts(e.target.value)}
              className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
            />
            <button
              onClick={handleRedeem}
              className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold shrink-0"
            >
              Redeem
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Plane className="w-4 h-4 text-[#1E3A5F]" /> Airport Lounge & Benefits
            </h3>
            <button
              onClick={() => openApi('loungeEligibilityInquiry')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              API
            </button>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Lounge Access</span>
              <span className="font-bold text-[#0F766E]">
                {activeAccount.loyalty.loungeEligible ? 'Eligible' : 'Not Eligible'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Visits Remaining</span>
              <span className="font-mono font-bold text-slate-900">
                {activeAccount.loyalty.loungeVisitsRemaining}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['benefitEnrolmentInquiry', 'benefitPartnerInquiry', 'referralSetupInquiry'].map((op) => (
              <button
                key={op}
                onClick={() => openApi(op)}
                className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[11px] font-mono text-[#1E3A5F]"
              >
                {op}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Cardholder Offers</h3>
            <button
              onClick={() => openApi('offerInquiry')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              API
            </button>
          </div>
          {[
            { name: '10% Cashback — British Airways', code: 'OFFER-BA-10' },
            { name: '3x Bonus Points — Waitrose UK', code: 'OFFER-WAIT-3X' },
          ].map((o) => (
            <div
              key={o.code}
              className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-semibold text-slate-900">{o.name}</div>
                <div className="text-[11px] font-mono text-slate-400">{o.code}</div>
              </div>
              <button
                onClick={() => setMsg(`Enrolled in ${o.code} (POST /fv_emea/v1/offerEnrolmentAdd)`)}
                className="px-3 py-1 rounded-lg bg-[#1E3A5F] hover:bg-[#152A45] text-white text-[11px] font-semibold"
              >
                Activate
              </button>
            </div>
          ))}
        </div>
      </div>

      <DomainApiStrip
        title="Loyalty, Offers, Benefits & Referral APIs"
        domains={['Loyalty, Offers & Benefits']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};

export const ServicingTab: React.FC<
  BaseProps & { onAddMemo: (text: string, category: string) => void }
> = ({ activeAccount, apis, onAddMemo, onInspectApi }) => {
  const [memoText, setMemoText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const openApi = (op: string) => {
    const found = apis.find((a) => a.operation === op);
    if (found) onInspectApi(found);
  };

  const handleAddMemo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memoText.trim()) return;
    onAddMemo(memoText.trim(), 'SERVICING');
    setMemoText('');
    setNotice('Memo saved (POST /fv_emea/v1/memoAdd)');
    setTimeout(() => setNotice(null), 3500);
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] px-4 py-3 flex items-center gap-2 text-xs font-medium text-[#0F766E]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#1E3A5F]" /> Monthly Statements
            </h3>
            <button
              onClick={() => openApi('statementSummaryInquiry')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              API
            </button>
          </div>
          <div className="space-y-2">
            {activeAccount.statements.map((st) => (
              <div
                key={st.stmtDate}
                className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-mono font-bold text-slate-900">{st.stmtDate}</div>
                  <div className="text-[11px] text-slate-500">
                    Min Due: {formatMinorUnits(st.minDueMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-[#1E3A5F]">
                    {formatMinorUnits(st.closingBalMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </div>
                  <button
                    onClick={() => openApi('statementPdfUrl')}
                    className="text-[11px] text-[#0F766E] hover:underline font-medium"
                  >
                    Download PDF API
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-[#0F766E]" /> Servicing Notes (Memos)
            </h3>
            <button
              onClick={() => openApi('memoInquiry')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              API
            </button>
          </div>
          <div className="space-y-2 max-h-44 overflow-y-auto">
            {activeAccount.memos.map((m) => (
              <div key={m.id} className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 text-xs">
                <div className="flex justify-between text-[11px] text-slate-400 font-mono mb-1">
                  <span>{m.category} • {m.author}</span>
                  <span>{m.date}</span>
                </div>
                <div className="text-slate-700">{m.text}</div>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddMemo} className="flex gap-2">
            <input
              value={memoText}
              onChange={(e) => setMemoText(e.target.value)}
              placeholder="Add servicing note..."
              className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1E3A5F] text-white text-xs font-semibold shrink-0"
            >
              Add
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Collections Status</h3>
            <button
              onClick={() => openApi('collectionsAccountInquiry')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              API
            </button>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Queue Status</span>
              <span className="font-bold text-[#0F766E]">
                {activeAccount.collectionsStatus.inCollections ? 'In Collections' : 'Up to Date'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Past-Due Cycles</span>
              <span className="font-mono font-semibold text-slate-900">
                {activeAccount.collectionsStatus.delinquencyCycles}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['collectionsPromiseToPayAdd', 'delinquencyAdjustmentsInquiry', 'letterRequest'].map((op) => (
              <button
                key={op}
                onClick={() => openApi(op)}
                className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[11px] font-mono text-[#1E3A5F]"
              >
                {op}
              </button>
            ))}
          </div>
        </div>
      </div>

      <DomainApiStrip
        title="Statements, Letters, Memos & Collections APIs"
        domains={['Statements, Letters & Collections']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};

export const SecurityFraudTab: React.FC<BaseProps> = ({ apis, onInspectApi }) => {
  const [tokenGenerated, setTokenGenerated] = useState(false);

  const openApi = (op: string) => {
    const found = apis.find((a) => a.operation === op);
    if (found) onInspectApi(found);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#1E3A5F]" /> OAuth 2.0 JWT Authentication
            </h2>
            <button
              onClick={() => openApi('token/jwt/generate')}
              className="text-xs font-mono text-[#0F766E] hover:underline"
            >
              Inspect Spec
            </button>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Generate a Bearer token via <code>POST /fv_emea/security/v1/token/jwt/generate</code> using{' '}
            <code>grant_type=client_credentials</code> and <code>scope=emea_firstvision</code>.
          </p>
          <button
            onClick={() => setTokenGenerated(true)}
            className="px-4 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#152A45] text-white text-xs font-semibold"
          >
            Test Token Generation
          </button>
          {tokenGenerated && (
            <pre className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] p-3 text-xs font-mono text-[#0F766E] overflow-x-auto">
{`{
  "access_token": "eyJhbGciOiJSUzI1NiIs...emea_firstvision",
  "token_type": "Bearer",
  "expires_in": 1799,
  "scope": "emea_firstvision"
}`}
            </pre>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#0F766E]" /> 3-D Secure, PIN & Fraud Protection
            </h2>
            <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
          </div>
          <div className="space-y-2 text-xs">
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
              <div className="font-semibold text-[#1E3A5F]">3DS & OTP Step-Up Flow</div>
              <div className="text-slate-500 mt-1 font-mono text-[11px]">
                _3dsAuthenticationInquiry → otpRequestAndVerification → _3dsAuthenticationInquiryPostOtp
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
              <div className="font-semibold text-[#0F766E]">PIN, CVV2 & Network Tokens</div>
              <div className="text-slate-600 mt-1">
                PEK key exchange, encrypted PIN validation, and Apple/Google Pay token lifecycle management.
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['_3dsAuthenticationInquiry', 'falconNotify', 'pinValidation', 'tokenLifeCycleManagement'].map(
              (op) => (
                <button
                  key={op}
                  onClick={() => openApi(op)}
                  className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[11px] font-mono text-[#1E3A5F]"
                >
                  {op}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <DomainApiStrip
        title="Security, OAuth2, 3DS, Fraud, PIN & CVV2 APIs"
        domains={['Security & OAuth2', '3DS, Fraud & PIN/CVV2']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
