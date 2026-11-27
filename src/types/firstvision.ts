export type ApiDomain =
  | 'Security & OAuth2'
  | 'CBES Card Controls'
  | 'Customer & Relationships'
  | 'Accounts, Limits & Plans'
  | 'Cards, Issuance & Wallets'
  | 'Payments & Direct Debit'
  | 'Transactions & Authorisations'
  | 'Loans, Instalments & Insurance'
  | 'Loyalty, Offers & Benefits'
  | 'Statements, Letters & Collections'
  | '3DS, Fraud & PIN/CVV2';

export type ApiVersion = 'v4' | 'v3' | 'v2' | 'v1' | 'security/v1' | 'cbes/v2' | 'cbes/v3';

export type SchemaSource = 'portal-verified' | 'domain-template' | 'openapi-imported';

export type VisionPlusSubsystem =
  | 'CMS (Card Management System)'
  | 'ASM (Account Services Management)'
  | 'CTA (Collections Tracking & Analysis)'
  | 'LTS (Letters Tracking System)'
  | 'LMS (Loyalty Management System)'
  | 'FAS (Financial Authorization System)'
  | 'ITS (Interchange Tracking System)'
  | 'TRAMS (Transaction Management System)'
  | 'CBES / Digital Card Controls'
  | 'Security Gateway (OAuth2 / PEK)';

export type CrudOperationMode = 'CREATE' | 'UPDATE' | 'DELETE' | 'READ';

export interface MainframeScreenImpact {
  screenCode: string;
  screenName: string;
  subsystem: string;
  mode: CrudOperationMode;
  whatChanges: string;
  sourceNote: 'Standard VisionPLUS CICS' | 'Portal-Referenced';
}

export interface MainframeImpact {
  subsystem: VisionPlusSubsystem;
  crudMode: CrudOperationMode;
  segmentsTouched: string[];
  impactedScreens: MainframeScreenImpact[];
  portalReferences: string[];
  lifecycleNotes: {
    onCreate?: string;
    onUpdate?: string;
    onDelete?: string;
    onRead?: string;
  };
}

export interface SchemaField {
  name: string;
  location: 'header' | 'body' | 'response';
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required: boolean;
  maxLength?: number;
  format?: string; // e.g., 'YYYYMMDD', 'MMYY', 'minor-units (currNod)', 'JWT', 'bitmap'
  pattern?: string;
  enumValues?: string[];
  example?: string;
  description: string;
}

export interface ApiEndpoint {
  id: string;
  title: string;
  operation: string;
  version: ApiVersion;
  namespace: string;
  method: 'POST' | 'GET' | 'PUT' | 'DELETE';
  path: string;
  domain: ApiDomain;
  actionType: 'Inquiry' | 'Create' | 'Update' | 'Delete' | 'Security' | 'Notification';
  summary: string;
  plainEnglish: string;
  tags: string[];
  schemaSource: SchemaSource;
  headers: SchemaField[];
  requestFields: SchemaField[];
  responseFields: SchemaField[];
  statusCodes: { code: string; meaning: string }[];
  relatedJourneyIds?: string[];
  mainframeImpact: MainframeImpact;
}

export interface SelfServicingJourney {
  id: string;
  group: 'Customer' | 'Account' | 'Card';
  number: number;
  title: string;
  plainEnglish: string;
  primaryApiId: string;
  steps: {
    order: number;
    label: string;
    apiId: string;
    apiLabel: string;
    purpose: string;
    requiredInputs: string[];
  }[];
}

export interface CustomerRecord {
  customerNumber: string;
  shortName: string;
  fullName: string;
  email: string;
  phone: string;
  dob: string; // YYYYMMDD
  addressLine1: string;
  city: string;
  postcode: string;
  country: string;
  stateOfResid: string;
  marketingOptIn: boolean;
  emailAlerts: boolean;
  smsAlerts: boolean;
  associatedParties: {
    role: string;
    name: string;
    relationshipId: string;
  }[];
  userField1: string;
}

export interface PlanSegment {
  planNumber: string; // 5-digit plan number
  recordNumber: string;
  planType: 'Retail' | 'Cash Advance' | 'Balance Transfer' | 'Promotional / EPP';
  description: string;
  apr: number;
  balanceMinor: number;
  billedNotPaidMinor: number;
  openDate: string; // YYYYMMDD
  defermentFlag: string;
}

export interface CardRecord {
  cardNbrMasked: string;
  cardReferenceId: string;
  embossedName: string;
  dtCardExp: string; // MMYY
  plasticType: string;
  cardRole: 'Primary' | 'Supplementary';
  holderName: string;
  blkCd: string; // '' = active, 'L' = lost, 'S' = stolen, 'F' = frozen/temp block
  activated: boolean;
  pinSet: boolean;
  walletPriority: string[];
  cbesBitmap: number;
  cbesControls: {
    internationalEnabled: boolean;
    ecommerceEnabled: boolean;
    atmEnabled: boolean;
    contactlessEnabled: boolean;
    perTxnLimitMinor: number;
  };
}

export interface TransactionRecord {
  recNbr: string;
  effDate: string; // YYYYMMDD
  postDate: string; // YYYYMMDD
  batchDate: string;
  type: 'Sale' | 'Payment' | 'Cash' | 'Fee' | 'Refund';
  txnCode: string;
  description: string;
  amtMinor: number;
  authCode: string;
  plan: string;
  planSeq: string;
  pts: number;
  foreignUse: '0' | '1';
  categoryCode: string;
  source: string;
}

export interface AccountRecord {
  account: string;
  org: string;
  logo: string;
  acctType: 'Credit' | 'Debit / Multi-Wallet' | 'Corporate';
  productName: string;
  currencyCode: string;
  currencyNod: number; // e.g. 2
  currBalMinor: number;
  crlimMinor: number;
  availCrMinor: number;
  pmtAmtDueMinor: number;
  pmtPastDueMinor: number;
  pmtCycDueMinor: number;
  dtPmtDue: string;
  dtLtStmt: string;
  ltStmtBalMinor: number;
  dtLtPmt: string;
  pmtLtAmtMinor: number;
  amtCtdCashMinor: number;
  dtOpen: string;
  intSta: string;
  blkCd1: string;
  blkCd2: string;
  subSta: string;
  billingCycle: string;
  directDebit: {
    enabled: boolean;
    ibanOrSortAccount: string;
    bankName: string;
    collectionType: 'Minimum Due' | 'Full Balance' | 'Fixed Amount';
    achPctAmt: number;
  };
  fiScrs: { model: string; score: number }[];
  customer: CustomerRecord;
  cards: CardRecord[];
  plans: PlanSegment[];
  transactions: TransactionRecord[];
  authorisations: {
    authCode: string;
    merchant: string;
    amtMinor: number;
    date: string;
    status: 'Pending' | 'Cleared' | 'Reversed';
  }[];
  loyalty: {
    schemeName: string;
    lmsAcctNbr: string;
    totalPtsBal: number;
    redemptionRate: string;
    loungeEligible: boolean;
    loungeVisitsRemaining: number;
  };
  statements: {
    stmtDate: string;
    closingBalMinor: number;
    minDueMinor: number;
    status: 'Issued' | 'Held';
  }[];
  memos: {
    id: string;
    date: string;
    author: string;
    category: string;
    text: string;
  }[];
  collectionsStatus: {
    inCollections: boolean;
    delinquencyCycles: number;
    promiseToPayDate?: string;
    promiseToPayMinor?: number;
  };
}
