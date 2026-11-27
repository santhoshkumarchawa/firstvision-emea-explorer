import React, { useEffect, useState } from 'react';
import { Users, UserPlus, Save, CheckCircle2, Building2, Mail, Phone, MapPin } from 'lucide-react';
import { AccountRecord, ApiEndpoint } from '../../types/firstvision';
import { DomainApiStrip } from '../DomainApiStrip';

interface Props {
  activeAccount: AccountRecord;
  apis: ApiEndpoint[];
  onUpdateCustomer: (patch: Partial<AccountRecord['customer']>) => void;
  onCreateNewAccount: (payload: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    productName: string;
    currencyCode: string;
    crlimMinor: number;
  }) => void;
  onInspectApi: (api: ApiEndpoint) => void;
}

export const CustomerTab: React.FC<Props> = ({
  activeAccount,
  apis,
  onUpdateCustomer,
  onCreateNewAccount,
  onInspectApi,
}) => {
  const c = activeAccount.customer;
  const [email, setEmail] = useState(c.email);
  const [phone, setPhone] = useState(c.phone);
  const [addressLine1, setAddressLine1] = useState(c.addressLine1);
  const [city, setCity] = useState(c.city);
  const [userField1, setUserField1] = useState(c.userField1);
  const [marketingOptIn, setMarketingOptIn] = useState(c.marketingOptIn);
  const [emailAlerts, setEmailAlerts] = useState(c.emailAlerts);
  const [smsAlerts, setSmsAlerts] = useState(c.smsAlerts);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Onboarding wizard state (customerAccountCardAdd v1)
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCity, setNewCity] = useState('Dublin');
  const [newLimitMajor, setNewLimitMajor] = useState('3500');
  const [newCurrency, setNewCurrency] = useState('EUR');

  useEffect(() => {
    setEmail(c.email);
    setPhone(c.phone);
    setAddressLine1(c.addressLine1);
    setCity(c.city);
    setUserField1(c.userField1);
    setMarketingOptIn(c.marketingOptIn);
    setEmailAlerts(c.emailAlerts);
    setSmsAlerts(c.smsAlerts);
    setSavedNotice(null);
  }, [activeAccount]);

  const handleSaveDemographics = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCustomer({ email, phone, addressLine1, city, userField1, marketingOptIn, emailAlerts, smsAlerts });
    setSavedNotice('Updated via POST /fv_emea/v2/customerDataUpdate (required: customerNumber)');
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const handleOnboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim()) return;
    onCreateNewAccount({
      fullName: newFullName.trim(),
      email: newEmail.trim() || `${newFullName.toLowerCase().replace(/\s+/g, '.')}@emea-demo.eu`,
      phone: '+353 87 555 0192',
      city: newCity.trim() || 'Dublin',
      productName: 'EMEA Digital Rewards Credit',
      currencyCode: newCurrency,
      crlimMinor: (Number(newLimitMajor) || 3500) * 100,
    });
    setNewFullName('');
    setNewEmail('');
    setSavedNotice('Created Customer + Account + Card via POST /fv_emea/v1/customerAccountCardAdd!');
    setTimeout(() => setSavedNotice(null), 4500);
  };

  const openApi = (op: string) => {
    const found = apis.find((a) => a.operation === op);
    if (found) onInspectApi(found);
  };

  return (
    <div className="space-y-6">
      {savedNotice && (
        <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 px-4 py-3 flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Customer 360 & Demographics Update */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/30">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">{c.fullName}</h2>
                <div className="text-xs text-slate-400 font-mono">
                  {c.customerNumber} • ShortName: {c.shortName} • DOB: {c.dob}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openApi('customerDemographicInquiry')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 border border-slate-700"
              >
                customerDemographicInquiry
              </button>
              <button
                onClick={() => openApi('customerDataUpdate')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-orange-300 border border-slate-700"
              >
                customerDataUpdate v2
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveDemographics} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1 mb-1">
                  <Mail className="w-3 h-3" /> Email Address
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1 mb-1">
                  <Phone className="w-3 h-3" /> Phone Number
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1 mb-1">
                  <MapPin className="w-3 h-3" /> Address Line 1
                </label>
                <input
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">City ({c.country})</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-slate-400 mb-1 block">
                  Customer User Field 1 (via customerDataUpdate v2)
                </label>
                <input
                  value={userField1}
                  onChange={(e) => setUserField1(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs font-mono text-sky-300"
                />
              </div>
            </div>

            {/* Contact Preferences */}
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3 flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                  className="rounded accent-orange-500"
                />
                Marketing Opt-In
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="rounded accent-orange-500"
                />
                Email Statement & Alerts
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="rounded accent-orange-500"
                />
                SMS Transaction Alerts
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-fiserv-orange hover:bg-fiserv-orangeDark text-white text-xs font-semibold transition"
              >
                <Save className="w-3.5 h-3.5" /> Save via customerDataUpdate v2
              </button>
            </div>
          </form>

          {/* Associated Parties (up to 3) */}
          <div className="pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Associated Parties (Max 3 per Account: PoA / Guarantors / Co-Owners)
              </h3>
              <button
                onClick={() => openApi('associatedPartiesInquiry')}
                className="text-[11px] font-mono text-sky-400 hover:underline"
              >
                associatedPartiesInquiry v1
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {c.associatedParties.map((ap) => (
                <div
                  key={ap.relationshipId}
                  className="rounded-lg bg-slate-950 border border-slate-800 p-2.5 flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{ap.name}</div>
                    <div className="text-[11px] text-slate-400">{ap.role}</div>
                  </div>
                  <span className="text-[10px] font-mono text-sky-300">{ap.relationshipId}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Atomic Onboarding Wizard: customerAccountCardAdd v1 */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">Open New Account Wizard</h2>
                  <p className="text-[11px] text-slate-400">
                    Calls <code>customerAccountCardAdd v1</code> (creates Customer + Account + Card together)
                  </p>
                </div>
              </div>
              <button
                onClick={() => openApi('customerAccountCardAdd')}
                className="text-[11px] font-mono text-sky-400 hover:underline shrink-0"
              >
                Inspect API
              </button>
            </div>

            <form onSubmit={handleOnboard} className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 block mb-1">
                  Applicant Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="e.g. Liam O'Connor"
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Email</label>
                  <input
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="liam@demo.eu"
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">City</label>
                  <input
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">
                    Credit Limit <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    value={newLimitMajor}
                    onChange={(e) => setNewLimitMajor(e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Currency</label>
                  <select
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                  >
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
              >
                Create Customer + Account + Card
              </button>
            </form>
          </div>

          {/* Corporate & Legal Entity Link Box */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Building2 className="w-4 h-4 text-amber-400" /> Corporate & Legal Entity Hierarchy
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              For commercial cards, FirstVision-EMEA connects <strong>Legal Entities</strong> →{' '}
              <strong>Relationships</strong> → <strong>Company Overview</strong> → <strong>Accounts</strong>.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['corporateOnboardDriver', 'legalEntityInquiry', 'companyOverview', 'relationshipInquiry'].map(
                (op) => (
                  <button
                    key={op}
                    onClick={() => openApi(op)}
                    className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-mono text-sky-300"
                  >
                    {op}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <DomainApiStrip
        title="All Customer, Onboarding, Relationship & Legal Entity APIs"
        domains={['Customer & Relationships']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
