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
        <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 px-4 py-3 flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{bookedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Calculator className="w-4 h-4 text-orange-400" /> EPP / FPP Instalment Plan Simulator
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Simulates converting a retail spend or balance into a structured Plan Segment (<code>instalmentSimulate v1</code> &{' '}
                <code>fppQuoteGeneration v2</code>).
              </p>
            </div>
            <button
              onClick={() => openApi('instalmentSimulate')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 border border-slate-700"
            >
              instalmentSimulate v1
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                Amount ({activeAccount.currencyCode})
              </label>
              <input
                type="number"
                value={principalMajor}
                onChange={(e) => setPrincipalMajor(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Term (Months)</label>
              <select
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
              >
                <option value={3}>3 Months</option>
                <option value={6}>6 Months</option>
                <option value={12}>12 Months</option>
                <option value={24}>24 Months</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Promotional APR (%)</label>
              <select
                value={apr}
                onChange={(e) => setApr(Number(e.target.value))}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
              >
                <option value={0}>0.0% (Zero-Interest EPP)</option>
                <option value={7.9}>7.9% (Fixed Payment Plan)</option>
                <option value={14.9}>14.9% (Standard Instalment)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Monthly Instalment</div>
              <div className="text-lg font-bold text-emerald-400 font-mono">
                {activeAccount.currencyCode === 'GBP' ? '£' : '€'}
                {monthlyPayment.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Total Payable</div>
              <div className="text-lg font-bold text-white font-mono">
                {activeAccount.currencyCode === 'GBP' ? '£' : '€'}
                {(monthlyPayment * months).toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Total Interest</div>
              <div className="text-lg font-bold text-amber-300 font-mono">
                {activeAccount.currencyCode === 'GBP' ? '£' : '€'}
                {Math.max(0, monthlyPayment * months - principal).toFixed(2)}
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              setBookedMsg(
                `Simulated booking ${months}-month EPP Plan Segment via POST /fv_emea/v2/eppTransactionPlanAdd`
              )
            }
            className="px-4 py-2 rounded-lg bg-fiserv-orange hover:bg-fiserv-orangeDark text-white text-xs font-semibold transition"
          >
            Book Instalment Plan (eppTransactionPlanAdd v2)
          </button>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">EPP vs FPP vs FRP vs Insurance</h3>
          <div className="space-y-2.5 text-xs">
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="font-bold text-orange-300">EPP (Equal Payment Plan)</div>
              <p className="text-slate-400 mt-0.5">
                Converts an eligible posted retail transaction into equal monthly instalments (<code>eppEligiblePlansInquiry</code>,{' '}
                <code>eppTransactionPlanAdd v2</code>).
              </p>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="font-bold text-sky-300">FPP / Loan Plans</div>
              <p className="text-slate-400 mt-0.5">
                Fixed Payment Plans & structured loans on card credit lines (<code>fppQuoteGeneration v2</code>,{' '}
                <code>loanPlanAdd v2</code>, <code>loanScheduleInquiry</code>).
              </p>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="font-bold text-emerald-300">Payment Protection Insurance</div>
              <p className="text-slate-400 mt-0.5">
                Enrolment & policy inquiry via <code>insuranceInquiry v3</code> and <code>insuranceAdd v1</code>.
              </p>
            </div>
          </div>
        </div>
      </div>

      <DomainApiStrip
        title="All Loans, Instalments (EPP/FPP/FRP) & Insurance APIs"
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
    setMsg(`Redeemed ${pts.toLocaleString()} points via POST /fv_emea/v2/loyaltyRedemption!`);
    setTimeout(() => setMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 px-4 py-3 flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Gift className="w-4 h-4 text-orange-400" /> {activeAccount.loyalty.schemeName}
            </h2>
            <button
              onClick={() => openApi('loyaltyAccountInquiry')}
              className="text-[11px] font-mono text-sky-400 hover:underline"
            >
              loyaltyAccount v2
            </button>
          </div>
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-4">
            <div className="text-xs text-slate-400">Available Points (totalPtsBal)</div>
            <div className="text-3xl font-bold text-orange-400 font-mono mt-1">
              {activeAccount.loyalty.totalPtsBal.toLocaleString()} pts
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              LMS Account: <code>{activeAccount.loyalty.lmsAcctNbr}</code>
            </div>
            <div className="text-[11px] text-emerald-300 mt-1">{activeAccount.loyalty.redemptionRate}</div>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              value={redeemPts}
              onChange={(e) => setRedeemPts(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
            />
            <button
              onClick={handleRedeem}
              className="px-3 py-1.5 rounded-lg bg-fiserv-orange hover:bg-fiserv-orangeDark text-white text-xs font-semibold shrink-0"
            >
              Redeem
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Plane className="w-4 h-4 text-sky-400" /> Lounge & Benefits
            </h3>
            <button
              onClick={() => openApi('loungeEligibilityInquiry')}
              className="text-[11px] font-mono text-sky-400 hover:underline"
            >
              loungeEligibility
            </button>
          </div>
          <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Airport Lounge Access</span>
              <span className="font-bold text-emerald-400">
                {activeAccount.loyalty.loungeEligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Complimentary Visits Left</span>
              <span className="font-mono font-bold text-white">
                {activeAccount.loyalty.loungeVisitsRemaining}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['benefitEnrolmentInquiry', 'benefitPartnerInquiry', 'referralSetupInquiry'].map((op) => (
              <button
                key={op}
                onClick={() => openApi(op)}
                className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] font-mono text-sky-300"
              >
                {op}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Targeted Merchant Offers</h3>
            <button
              onClick={() => openApi('offerInquiry')}
              className="text-[11px] font-mono text-sky-400 hover:underline"
            >
              offerInquiry v1
            </button>
          </div>
          {[
            { name: '10% Cashback — British Airways', code: 'OFFER-BA-10' },
            { name: '3x Bonus Points — Waitrose UK', code: 'OFFER-WAIT-3X' },
          ].map((o) => (
            <div
              key={o.code}
              className="rounded-lg bg-slate-950 border border-slate-800 p-3 flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-semibold text-white">{o.name}</div>
                <div className="text-[10px] font-mono text-slate-400">{o.code}</div>
              </div>
              <button
                onClick={() => setMsg(`Enrolled in ${o.code} via POST /fv_emea/v1/offerEnrolmentAdd`)}
                className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold"
              >
                Activate
              </button>
            </div>
          ))}
        </div>
      </div>

      <DomainApiStrip
        title="All Loyalty, Offers, Benefits & Referral APIs"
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
    setNotice('Memo saved via POST /fv_emea/v1/memoAdd');
    setTimeout(() => setNotice(null), 3500);
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 px-4 py-3 flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Statements */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-400" /> Monthly Statements
            </h3>
            <button
              onClick={() => openApi('statementSummaryInquiry')}
              className="text-[11px] font-mono text-sky-400 hover:underline"
            >
              statementSummary v2
            </button>
          </div>
          <div className="space-y-2">
            {activeAccount.statements.map((st) => (
              <div
                key={st.stmtDate}
                className="rounded-lg bg-slate-950 border border-slate-800 p-3 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-mono font-bold text-white">{st.stmtDate}</div>
                  <div className="text-[11px] text-slate-400">
                    Min Due: {formatMinorUnits(st.minDueMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-sky-300">
                    {formatMinorUnits(st.closingBalMinor, activeAccount.currencyCode, activeAccount.currencyNod)}
                  </div>
                  <button
                    onClick={() => openApi('statementPdfUrl')}
                    className="text-[10px] text-orange-400 hover:underline"
                  >
                    statementPdfUrl
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Servicing Memos */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-orange-400" /> Account Memos
            </h3>
            <button
              onClick={() => openApi('memoInquiry')}
              className="text-[11px] font-mono text-sky-400 hover:underline"
            >
              memoInquiry v2
            </button>
          </div>
          <div className="space-y-2 max-h-44 overflow-y-auto">
            {activeAccount.memos.map((m) => (
              <div key={m.id} className="rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs">
                <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-1">
                  <span>{m.category} • {m.author}</span>
                  <span>{m.date}</span>
                </div>
                <div className="text-slate-200">{m.text}</div>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddMemo} className="flex gap-2">
            <input
              value={memoText}
              onChange={(e) => setMemoText(e.target.value)}
              placeholder="Add servicing memo..."
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-fiserv-orange text-white text-xs font-semibold shrink-0"
            >
              Add
            </button>
          </form>
        </div>

        {/* Collections */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Collections & Delinquency</h3>
            <button
              onClick={() => openApi('collectionsAccountInquiry')}
              className="text-[11px] font-mono text-sky-400 hover:underline"
            >
              collectionsInquiry
            </button>
          </div>
          <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Collections Queue Status</span>
              <span
                className={`font-bold ${
                  activeAccount.collectionsStatus.inCollections ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {activeAccount.collectionsStatus.inCollections ? 'IN COLLECTIONS' : 'CURRENT / CLEAN'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Delinquency Cycles</span>
              <span className="font-mono text-white">{activeAccount.collectionsStatus.delinquencyCycles}</span>
            </div>
            {activeAccount.collectionsStatus.promiseToPayDate && (
              <div className="flex justify-between">
                <span className="text-slate-400">Promise To Pay</span>
                <span className="font-mono text-amber-300">
                  {activeAccount.collectionsStatus.promiseToPayDate}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['collectionsPromiseToPayAdd', 'delinquencyAdjustmentsInquiry', 'letterRequest'].map((op) => (
              <button
                key={op}
                onClick={() => openApi(op)}
                className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] font-mono text-sky-300"
              >
                {op}
              </button>
            ))}
          </div>
        </div>
      </div>

      <DomainApiStrip
        title="All Statements, Letters, Memos & Collections APIs"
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
        {/* OAuth2 JWT Card */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-orange-400" /> OAuth 2.0 JWT Token Lifecycle
            </h2>
            <button
              onClick={() => openApi('token/jwt/generate')}
              className="text-xs font-mono text-sky-400 hover:underline"
            >
              Inspect Full Spec
            </button>
          </div>
          <p className="text-xs text-slate-300">
            <code>POST /fv_emea/security/v1/token/jwt/generate</code> requires{' '}
            <code>Content-Type: application/x-www-form-urlencoded</code> and 5 required parameters:{' '}
            <code>grant_type</code>, <code>scope=emea_firstvision</code>, <code>client_assertion</code>,{' '}
            <code>client_assertion_type</code>, and <code>client_id</code>.
          </p>
          <button
            onClick={() => setTokenGenerated(true)}
            className="px-4 py-2 rounded-lg bg-fiserv-orange hover:bg-fiserv-orangeDark text-white text-xs font-semibold"
          >
            Simulate Token Generation
          </button>
          {tokenGenerated && (
            <pre className="rounded-lg bg-slate-950 border border-emerald-500/30 p-3 text-xs font-mono text-emerald-300 overflow-x-auto">
{`{
  "access_token": "eyJhbGciOiJSUzI1NiIs...emea_firstvision",
  "token_type": "Bearer",
  "expires_in": 1799,
  "scope": "emea_firstvision"
}`}
            </pre>
          )}
        </div>

        {/* 3DS & Fraud Flow */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-sky-400" /> 3-D Secure, PIN/CVV2 & Falcon Fraud
            </h2>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="space-y-2 text-xs">
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="font-bold text-sky-300">3DS Authentication Sequence</div>
              <div className="text-slate-400 mt-1 font-mono text-[11px]">
                _3dsAuthenticationInquiry → otpRequestAndVerification → _3dsAuthenticationInquiryPostOtp
              </div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="font-bold text-orange-300">Encrypted PIN, CVV2 & Tokenization</div>
              <div className="text-slate-400 mt-1">
                PEK key exchange (<code>pekDynamicKeyExchange</code>), PIN block change/validation, and{' '}
                <code>tokenLifeCycleManagement</code> (Apple Pay / Google Pay network tokens).
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['_3dsAuthenticationInquiry', 'falconNotify', 'pinValidation', 'tokenLifeCycleManagement'].map(
              (op) => (
                <button
                  key={op}
                  onClick={() => openApi(op)}
                  className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] font-mono text-sky-300"
                >
                  {op}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <DomainApiStrip
        title="All Security, OAuth2, 3DS, Fraud, PIN & CVV2 APIs"
        domains={['Security & OAuth2', '3DS, Fraud & PIN/CVV2']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
