import React, { useState } from 'react';
import {
  Home,
  GitBranch,
  Users,
  Wallet,
  CreditCard,
  ArrowLeftRight,
  Calculator,
  Gift,
  FileText,
  Shield,
  Database,
  FileArchive,
  ChevronDown,
  Monitor,
  Menu,
  X,
} from 'lucide-react';
import { ALL_APIS } from './data/apiCatalog';
import { INITIAL_ACCOUNTS, formatMinorUnits } from './data/mockBankingState';
import { AccountRecord, ApiDomain, ApiEndpoint, CardRecord } from './types/firstvision';
import { parseOpenApiZip } from './utils/openApiImporter';
import { ApiInspectorDrawer } from './components/ApiInspectorDrawer';
import { OpenApiImportModal } from './components/OpenApiImportModal';
import { OverviewTab } from './components/tabs/OverviewTab';
import { JourneysTab } from './components/tabs/JourneysTab';
import { CustomerTab } from './components/tabs/CustomerTab';
import { AccountsTab } from './components/tabs/AccountsTab';
import { CardsTab } from './components/tabs/CardsTab';
import { TransactionsPaymentsTab } from './components/tabs/TransactionsPaymentsTab';
import {
  LoansTab,
  LoyaltyTab,
  ServicingTab,
  SecurityFraudTab,
} from './components/tabs/LoansLoyaltyServicingTab';
import { CatalogTab } from './components/tabs/CatalogTab';
import { MainframeTab } from './components/tabs/MainframeTab';

type TabId =
  | 'overview'
  | 'customer'
  | 'accounts'
  | 'cards'
  | 'payments'
  | 'loans'
  | 'loyalty'
  | 'servicing'
  | 'security'
  | 'journeys'
  | 'mainframe'
  | 'catalog';

const BANKING_NAV: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Home & Overview', icon: Home },
  { id: 'customer', label: 'Customer & Onboarding', icon: Users },
  { id: 'accounts', label: 'Accounts & Plans', icon: Wallet },
  { id: 'cards', label: 'Cards & Controls', icon: CreditCard },
  { id: 'payments', label: 'Transactions & Payments', icon: ArrowLeftRight },
  { id: 'loans', label: 'Loans & Instalments', icon: Calculator },
  { id: 'loyalty', label: 'Loyalty & Offers', icon: Gift },
  { id: 'servicing', label: 'Statements & Support', icon: FileText },
  { id: 'security', label: 'Security & 3DS', icon: Shield },
];

const ARCHITECTURE_NAV: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'journeys', label: '21 Banking Journeys', icon: GitBranch },
  { id: 'mainframe', label: 'Mainframe CICS Map', icon: Monitor },
  { id: 'catalog', label: 'All 349 APIs', icon: Database },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apis, setApis] = useState<ApiEndpoint[]>(ALL_APIS);
  const [accounts, setAccounts] = useState<AccountRecord[]>(INITIAL_ACCOUNTS);
  const [selectedAcctNumber, setSelectedAcctNumber] = useState<string>(INITIAL_ACCOUNTS[0].account);
  const [inspectedApi, setInspectedApi] = useState<ApiEndpoint | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [catalogDomainFilter, setCatalogDomainFilter] = useState<ApiDomain | 'All'>('All');

  const activeAccount =
    accounts.find((a) => a.account === selectedAcctNumber) || accounts[0];

  const importedCount = apis.filter((a) => a.schemaSource === 'openapi-imported').length;

  const updateActiveAccount = (updater: (acct: AccountRecord) => AccountRecord) => {
    setAccounts((prev) =>
      prev.map((a) => (a.account === activeAccount.account ? updater(a) : a))
    );
  };

  const handleUpdateCustomer = (patch: Partial<AccountRecord['customer']>) => {
    updateActiveAccount((a) => ({
      ...a,
      customer: { ...a.customer, ...patch },
    }));
  };

  const handleCreateNewAccount = (payload: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    productName: string;
    currencyCode: string;
    crlimMinor: number;
  }) => {
    const rand4 = String(Math.floor(1000 + Math.random() * 9000));
    const acctNbr = `45390000${rand4}${rand4}`;
    const newAcct: AccountRecord = {
      ...INITIAL_ACCOUNTS[0],
      account: acctNbr,
      productName: payload.productName,
      currencyCode: payload.currencyCode,
      currBalMinor: 0,
      crlimMinor: payload.crlimMinor,
      availCrMinor: payload.crlimMinor,
      pmtAmtDueMinor: 0,
      pmtPastDueMinor: 0,
      pmtCycDueMinor: 0,
      ltStmtBalMinor: 0,
      dtOpen: '20261127',
      blkCd1: '',
      customer: {
        customerNumber: `CUST-${rand4}901`,
        shortName: payload.fullName.toUpperCase().slice(0, 12),
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        dob: '19920510',
        addressLine1: '10 Grand Canal Quay',
        city: payload.city,
        postcode: 'D02 R296',
        country: payload.currencyCode === 'EUR' ? 'IRL' : 'GBR',
        stateOfResid: 'DUB',
        marketingOptIn: true,
        emailAlerts: true,
        smsAlerts: true,
        associatedParties: [],
        userField1: 'DIGITAL_ONBOARD_V1',
      },
      cards: [
        {
          cardNbrMasked: `4539 •••• •••• ${rand4}`,
          cardReferenceId: `CRD-REF-${rand4}-PRI`,
          embossedName: payload.fullName.toUpperCase(),
          dtCardExp: '1130',
          plasticType: 'DIGITAL_VIRTUAL_01',
          cardRole: 'Primary',
          holderName: payload.fullName,
          blkCd: '',
          activated: true,
          pinSet: false,
          walletPriority: [`${payload.currencyCode} Primary Wallet`],
          cbesBitmap: 47,
          cbesControls: {
            internationalEnabled: true,
            ecommerceEnabled: true,
            atmEnabled: true,
            contactlessEnabled: true,
            perTxnLimitMinor: 100000,
          },
        },
      ],
      plans: [
        {
          planNumber: '10001',
          recordNumber: '001',
          planType: 'Retail',
          description: 'Standard Retail Purchases',
          apr: 18.9,
          balanceMinor: 0,
          billedNotPaidMinor: 0,
          openDate: '20261127',
          defermentFlag: 'N',
        },
      ],
      transactions: [],
      authorisations: [],
      memos: [
        {
          id: `MEMO-${rand4}`,
          date: '20261127',
          author: 'ONBOARD_API',
          category: 'OPEN',
          text: 'Account created atomically via POST /fv_emea/v1/customerAccountCardAdd.',
        },
      ],
      collectionsStatus: { inCollections: false, delinquencyCycles: 0 },
    };
    setAccounts((prev) => [newAcct, ...prev]);
    setSelectedAcctNumber(acctNbr);
  };

  const handleUpdateAccount = (patch: Partial<AccountRecord>) => {
    updateActiveAccount((a) => ({ ...a, ...patch }));
  };

  const handleUpdateCard = (cardRef: string, patch: Partial<CardRecord>) => {
    updateActiveAccount((a) => ({
      ...a,
      cards: a.cards.map((c) => (c.cardReferenceId === cardRef ? { ...c, ...patch } : c)),
    }));
  };

  const handleMakePayment = (amountMinor: number, memo: string) => {
    updateActiveAccount((a) => {
      const nextBal = Math.max(0, a.currBalMinor - amountMinor);
      const nextAvail = Math.min(a.crlimMinor, a.crlimMinor - nextBal);
      return {
        ...a,
        currBalMinor: nextBal,
        availCrMinor: nextAvail,
        pmtAmtDueMinor: Math.max(0, a.pmtAmtDueMinor - amountMinor),
        dtLtPmt: '20261127',
        pmtLtAmtMinor: amountMinor,
        transactions: [
          {
            recNbr: String(Date.now()).slice(-5),
            effDate: '20261127',
            postDate: '20261127',
            batchDate: '20261127',
            type: 'Payment',
            txnCode: '0210',
            description: memo.toUpperCase() || 'REAL TIME PAYMENT',
            amtMinor: -amountMinor,
            authCode: 'RTP200',
            plan: '10001',
            planSeq: '001',
            pts: 0,
            foreignUse: '0',
            categoryCode: '0000',
            source: 'RTP_API',
          },
          ...a.transactions,
        ],
      };
    });
  };

  const handleUpdateDirectDebit = (patch: Partial<AccountRecord['directDebit']>) => {
    updateActiveAccount((a) => ({
      ...a,
      directDebit: { ...a.directDebit, ...patch },
    }));
  };

  const handleRedeemPoints = (pts: number) => {
    updateActiveAccount((a) => ({
      ...a,
      loyalty: {
        ...a.loyalty,
        totalPtsBal: Math.max(0, a.loyalty.totalPtsBal - pts),
      },
    }));
  };

  const handleAddMemo = (text: string, category: string) => {
    updateActiveAccount((a) => ({
      ...a,
      memos: [
        {
          id: `MEMO-${String(Date.now()).slice(-4)}`,
          date: '20261127',
          author: 'PORTAL_USER',
          category,
          text,
        },
        ...a.memos,
      ],
    }));
  };

  const handleImportZip = async (file: File) => {
    const res = await parseOpenApiZip(file, apis);
    if (res.matchedCount > 0) {
      setApis((prev) =>
        prev.map((a) => (res.updatedEndpoints[a.id] ? { ...a, ...res.updatedEndpoints[a.id] } : a))
      );
    }
    return { matchedCount: res.matchedCount, filesParsed: res.filesParsed };
  };

  const selectTab = (id: TabId) => {
    if (id === 'catalog') setCatalogDomainFilter('All');
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarNav = () => (
    <div className="space-y-6">
      <div>
        <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Banking Portal
        </div>
        <nav className="space-y-1">
          {BANKING_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                  active
                    ? 'bg-[#1E3A5F] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-teal-200' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div>
        <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          APIs & Mainframe
        </div>
        <nav className="space-y-1">
          {ARCHITECTURE_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col">
      {/* Clean Light Top Banking Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="w-9 h-9 rounded-xl bg-[#1E3A5F] flex items-center justify-center font-bold text-white text-sm shadow-sm">
              FV
            </div>
            <div>
              <div className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                FirstVision EMEA
              </div>
              <div className="text-[11px] text-slate-500 hidden sm:block">
                Digital Banking & VisionPLUS® Explorer
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <select
                value={activeAccount.account}
                onChange={(e) => setSelectedAcctNumber(e.target.value)}
                className="appearance-none rounded-xl bg-[#F8FAFC] border border-slate-200 pl-3 pr-8 py-2 text-xs text-slate-800 font-medium focus:border-[#1E3A5F] focus:outline-none cursor-pointer"
              >
                {accounts.map((a) => (
                  <option key={a.account} value={a.account}>
                    {a.customer.fullName} — •••• {a.account.slice(-4)} (
                    {formatMinorUnits(a.currBalMinor, a.currencyCode, a.currencyNod)})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>

            <button
              onClick={() => setImportModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#CCFBF1] text-xs font-semibold text-[#0F766E] transition"
            >
              <FileArchive className="w-3.5 h-3.5" />
              {importedCount > 0 ? `OpenAPI (${importedCount})` : 'Import OpenAPI ZIP'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Calm Left Sidebar + Spacious Banking Workspace */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            {renderSidebarNav()}
          </div>
        </aside>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden bg-slate-900/30" onClick={() => setMobileMenuOpen(false)}>
            <div
              className="w-68 max-w-xs h-full bg-white border-r border-slate-200 p-4 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {renderSidebarNav()}
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="flex-1 min-w-0">
          {activeTab === 'overview' && (
            <OverviewTab
              apis={apis}
              activeAccount={activeAccount}
              onSelectDomainAndGoCatalog={(domain) => {
                setCatalogDomainFilter(domain);
                setActiveTab('catalog');
              }}
              onInspectApi={setInspectedApi}
              onNavigateTab={(tab) => setActiveTab(tab as TabId)}
            />
          )}
          {activeTab === 'journeys' && (
            <JourneysTab apis={apis} activeAccount={activeAccount} onInspectApi={setInspectedApi} />
          )}
          {activeTab === 'customer' && (
            <CustomerTab
              activeAccount={activeAccount}
              apis={apis}
              onUpdateCustomer={handleUpdateCustomer}
              onCreateNewAccount={handleCreateNewAccount}
              onInspectApi={setInspectedApi}
            />
          )}
          {activeTab === 'accounts' && (
            <AccountsTab
              activeAccount={activeAccount}
              apis={apis}
              onUpdateAccount={handleUpdateAccount}
              onInspectApi={setInspectedApi}
            />
          )}
          {activeTab === 'cards' && (
            <CardsTab
              activeAccount={activeAccount}
              apis={apis}
              onUpdateCard={handleUpdateCard}
              onInspectApi={setInspectedApi}
            />
          )}
          {activeTab === 'payments' && (
            <TransactionsPaymentsTab
              activeAccount={activeAccount}
              apis={apis}
              onMakePayment={handleMakePayment}
              onUpdateDirectDebit={handleUpdateDirectDebit}
              onInspectApi={setInspectedApi}
            />
          )}
          {activeTab === 'loans' && (
            <LoansTab activeAccount={activeAccount} apis={apis} onInspectApi={setInspectedApi} />
          )}
          {activeTab === 'loyalty' && (
            <LoyaltyTab
              activeAccount={activeAccount}
              apis={apis}
              onRedeemPoints={handleRedeemPoints}
              onInspectApi={setInspectedApi}
            />
          )}
          {activeTab === 'servicing' && (
            <ServicingTab
              activeAccount={activeAccount}
              apis={apis}
              onAddMemo={handleAddMemo}
              onInspectApi={setInspectedApi}
            />
          )}
          {activeTab === 'security' && (
            <SecurityFraudTab activeAccount={activeAccount} apis={apis} onInspectApi={setInspectedApi} />
          )}
          {activeTab === 'mainframe' && (
            <MainframeTab apis={apis} activeAccount={activeAccount} onInspectApi={setInspectedApi} />
          )}
          {activeTab === 'catalog' && (
            <CatalogTab
              key={catalogDomainFilter}
              apis={apis}
              initialDomainFilter={catalogDomainFilter}
              onInspectApi={setInspectedApi}
              onOpenImportModal={() => setImportModalOpen(true)}
            />
          )}
        </main>
      </div>

      <ApiInspectorDrawer
        api={inspectedApi}
        activeAccount={activeAccount}
        onClose={() => setInspectedApi(null)}
        onOpenImportModal={() => setImportModalOpen(true)}
      />

      <OpenApiImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImportZip={handleImportZip}
        importedCount={importedCount}
      />
    </div>
  );
}

export default App;
