import React, { useState } from 'react';
import {
  Layers,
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
  | 'journeys'
  | 'customer'
  | 'accounts'
  | 'cards'
  | 'payments'
  | 'loans'
  | 'loyalty'
  | 'servicing'
  | 'security'
  | 'mainframe'
  | 'catalog';

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview & Model', icon: Layers },
  { id: 'journeys', label: '21 Journeys', icon: GitBranch },
  { id: 'customer', label: 'Customer & Onboarding', icon: Users },
  { id: 'accounts', label: 'Accounts & Plans', icon: Wallet },
  { id: 'cards', label: 'Cards & CBES', icon: CreditCard },
  { id: 'payments', label: 'Transactions & Payments', icon: ArrowLeftRight },
  { id: 'loans', label: 'Loans & Instalments', icon: Calculator },
  { id: 'loyalty', label: 'Loyalty & Offers', icon: Gift },
  { id: 'servicing', label: 'Statements & Collections', icon: FileText },
  { id: 'security', label: 'Security, 3DS & Fraud', icon: Shield },
  { id: 'mainframe', label: 'Mainframe & CICS Map', icon: Monitor },
  { id: 'catalog', label: 'All 349 APIs', icon: Database },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-fiserv-orange to-amber-600 flex items-center justify-center font-black text-white shadow-lg shadow-orange-500/20">
              FV
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-bold text-white tracking-tight">
                  FirstVision - EMEA
                </span>
                <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/30 text-[10px] font-semibold">
                  VisionPLUS® Interactive Workbench
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Visual Product Explorer • {apis.length} APIs • 21 Self-Servicing Journeys
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Active Demo Context Selector */}
            <div className="relative">
              <select
                value={activeAccount.account}
                onChange={(e) => setSelectedAcctNumber(e.target.value)}
                className="appearance-none rounded-lg bg-slate-900 border border-slate-700 pl-3 pr-8 py-1.5 text-xs text-white font-medium focus:border-orange-500 focus:outline-none cursor-pointer"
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-amber-300 transition"
            >
              <FileArchive className="w-3.5 h-3.5" />
              {importedCount > 0 ? `OpenAPI (${importedCount} Hydrated)` : 'Import OpenAPI ZIP'}
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 overflow-x-auto">
          <nav className="flex items-center gap-1 pb-2">
            {TABS.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    if (t.id === 'catalog') setCatalogDomainFilter('All');
                    setActiveTab(t.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-fiserv-orange text-white shadow'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'overview' && (
          <OverviewTab
            apis={apis}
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

      {/* Inspector Drawer & OpenAPI Import Modal */}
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
