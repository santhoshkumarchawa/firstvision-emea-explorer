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
    setSavedNotice('Customer profile updated (POST /fv_emea/v2/customerDataUpdate)');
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
    setSavedNotice('New Customer, Account & Card created (POST /fv_emea/v1/customerAccountCardAdd)');
    setTimeout(() => setSavedNotice(null), 4500);
  };

  const openApi = (op: string) => {
    const found = apis.find((a) => a.operation === op);
    if (found) onInspectApi(found);
  };

  return (
    <div className="space-y-6">
      {savedNotice && (
        <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] px-4 py-3 flex items-center gap-2 text-xs font-medium text-[#0F766E]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#EEF3F8] text-[#1E3A5F]">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{c.fullName}</h2>
                <div className="text-xs text-slate-500 font-mono">
                  {c.customerNumber} • {c.shortName} • DOB {c.dob}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openApi('customerDemographicInquiry')}
                className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] text-xs font-medium text-[#1E3A5F] border border-slate-200"
              >
                Demographics API
              </button>
              <button
                onClick={() => openApi('customerDataUpdate')}
                className="px-3 py-1.5 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] text-xs font-medium text-[#0F766E] border border-[#CCFBF1]"
              >
                Update API
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveDemographics} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-medium text-slate-600 flex items-center gap-1 mb-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 flex items-center gap-1 mb-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 flex items-center gap-1 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> Street Address
                </label>
                <input
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">City ({c.country})</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-slate-600 mb-1 block">
                  Customer Segment / User Field
                </label>
                <input
                  value={userField1}
                  onChange={(e) => setUserField1(e.target.value)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs font-mono text-[#1E3A5F] focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 flex flex-wrap gap-5">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                  className="rounded accent-[#0F766E]"
                />
                Marketing Opt-In
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="rounded accent-[#0F766E]"
                />
                Email Statements
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="rounded accent-[#0F766E]"
                />
                SMS Alerts
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#152A45] text-white text-xs font-semibold transition"
              >
                <Save className="w-3.5 h-3.5" /> Save Profile Changes
              </button>
            </div>
          </form>

          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-700">
                Associated Parties (Up to 3: Power of Attorney / Supplementary / Guarantor)
              </h3>
              <button
                onClick={() => openApi('associatedPartiesInquiry')}
                className="text-xs font-mono text-[#0F766E] hover:underline"
              >
                associatedPartiesInquiry
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {c.associatedParties.map((ap) => (
                <div
                  key={ap.relationshipId}
                  className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{ap.name}</div>
                    <div className="text-[11px] text-slate-500">{ap.role}</div>
                  </div>
                  <span className="text-[11px] font-mono text-[#1E3A5F]">{ap.relationshipId}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#F0FDFA] text-[#0F766E]">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Open New Account</h2>
                  <p className="text-xs text-slate-500">
                    Creates Customer + Account + Card together
                  </p>
                </div>
              </div>
              <button
                onClick={() => openApi('customerAccountCardAdd')}
                className="text-xs font-mono text-[#0F766E] hover:underline shrink-0"
              >
                Inspect API
              </button>
            </div>

            <form onSubmit={handleOnboard} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  Applicant Full Name <span className="text-[#0F766E]">*</span>
                </label>
                <input
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="e.g. Liam O'Connor"
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-medium text-slate-700 block mb-1">Email</label>
                  <input
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="liam@demo.eu"
                    className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700 block mb-1">City</label>
                  <input
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-medium text-slate-700 block mb-1">
                    Credit Limit <span className="text-[#0F766E]">*</span>
                  </label>
                  <input
                    type="number"
                    value={newLimitMajor}
                    onChange={(e) => setNewLimitMajor(e.target.value)}
                    className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700 block mb-1">Currency</label>
                  <select
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value)}
                    className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  >
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold transition"
              >
                Create Account & Issue Card
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Building2 className="w-4 h-4 text-[#1E3A5F]" /> Corporate & Legal Entities
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Commercial card structures link Legal Entities → Relationships → Accounts.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['corporateOnboardDriver', 'legalEntityInquiry', 'companyOverview', 'relationshipInquiry'].map(
                (op) => (
                  <button
                    key={op}
                    onClick={() => openApi(op)}
                    className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-slate-200 text-[11px] font-mono text-[#1E3A5F]"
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
        title="Customer, Onboarding, Relationship & Legal Entity APIs"
        domains={['Customer & Relationships']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
