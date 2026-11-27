import {
  ApiDomain,
  ApiEndpoint,
  CrudOperationMode,
  MainframeImpact,
  MainframeScreenImpact,
  VisionPlusSubsystem,
} from '../types/firstvision';

export interface MainframeScreenDefinition {
  screenCode: string;
  screenName: string;
  subsystem: VisionPlusSubsystem;
  segment: string;
  commareaArea: string;
  purpose: string;
  operationsSupported: CrudOperationMode[];
  keyFields: string[];
}

export const MAINFRAME_SCREENS_CATALOG: MainframeScreenDefinition[] = [
  {
    screenCode: 'ARAB',
    screenName: 'Account Base Segment — Add',
    subsystem: 'CMS (Card Management System)',
    segment: 'Account Base Segment (AMBS)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Creates a new VisionPLUS Account Base Segment record with org, logo (msCardLogoTable), PCT, billing cycle, and initial credit limit.',
    operationsSupported: ['CREATE'],
    keyFields: ['ORG', 'LOGO', 'ACCT-NBR', 'CRLIM', 'BILL-CYCLE', 'PCT-ID (RESIDENCE-ID)', 'DT-OPEN'],
  },
  {
    screenCode: 'ARQB / ARQB01',
    screenName: 'Account Base Segment — Inquiry',
    subsystem: 'CMS (Card Management System)',
    segment: 'Account Base Segment (AMBS)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Read-only CICS inquiry displaying current balance, open-to-buy (availCr), block codes (BLK-CD1/2), direct debit flags, and delinquency totals.',
    operationsSupported: ['READ'],
    keyFields: ['CURR-BAL', 'AVAIL-CR (OTB)', 'CRLIM', 'PMT-AMT-DUE', 'DT-PMT-DUE', 'BLK-CD1', 'BLK-CD2', 'INT-STA'],
  },
  {
    screenCode: 'ARMB / ARMB01',
    screenName: 'Account Base Segment — Maintenance',
    subsystem: 'CMS (Card Management System)',
    segment: 'Account Base Segment (AMBS)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Updates account-level credit limits, block codes, billing cycles, direct debit (AMBS-NOM-ACH-AMT-PCT-FLAG), pricing controls, or closes an account.',
    operationsSupported: ['UPDATE', 'DELETE'],
    keyFields: ['CRLIM', 'BLK-CD1', 'BLK-CD2', 'INT-STA', 'AMBS-NOM-ACH-AMT-PCT-FLAG', 'BILL-CYCLE', 'WAIVE-FLAGS'],
  },
  {
    screenCode: 'ARAN',
    screenName: 'Customer Name & Address — Add',
    subsystem: 'CMS (Card Management System)',
    segment: 'Customer Name & Address Record (AMNA / makerComakerTable)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Creates a new Customer Name & Address record (primary owner, co-owner, or associated party) in VisionPLUS CMS.',
    operationsSupported: ['CREATE'],
    keyFields: ['CUST-NBR', 'SHORT-NAME', 'FULL-NAME', 'ADDR-LINE1..3', 'DOB', 'PHONE', 'EMAIL'],
  },
  {
    screenCode: 'ARQN',
    screenName: 'Customer Name & Address — Inquiry',
    subsystem: 'CMS (Card Management System)',
    segment: 'Customer Name & Address Record (AMNA)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Displays customer demographics, address lines, contact preferences, and linked accounts/associated parties.',
    operationsSupported: ['READ'],
    keyFields: ['CUST-NBR', 'SHORT-NAME', 'ADDR-LINE1', 'POSTCODE', 'EMAIL', 'PHONE', 'ASSOC-PARTIES (max 3)'],
  },
  {
    screenCode: 'ARNM',
    screenName: 'Customer Name & Address — Maintenance',
    subsystem: 'CMS (Card Management System)',
    segment: 'Customer Name & Address Record (AMNA)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Maintains customer demographics, mailing/correspondence addresses, phone numbers, marketing consents, and customer user fields.',
    operationsSupported: ['UPDATE'],
    keyFields: ['SHORT-NAME', 'ADDR-LINE1..3', 'EMAIL', 'PHONE', 'MKTG-PREF', 'CUST-USER-FIELDS'],
  },
  {
    screenCode: 'ARAE',
    screenName: 'Card Embosser Record — Add',
    subsystem: 'CMS (Card Management System)',
    segment: 'Card Embosser / Plastic Record (AMPS)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Creates a new Card Embosser record for primary, supplementary, or instant-issuance plastic under an account.',
    operationsSupported: ['CREATE'],
    keyFields: ['CARD-NBR (PAN)', 'CARD-SEQ', 'EMBOSSED-NAME', 'DT-CARD-EXP', 'PLASTIC-TYPE', 'SDP-IND'],
  },
  {
    screenCode: 'ARQE',
    screenName: 'Card Embosser Record — Inquiry',
    subsystem: 'CMS (Card Management System)',
    segment: 'Card Embosser / Plastic Record (AMPS)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Inquires on card plastic details, activation status, expiry date (MMYY), card sequence, and card-level block codes.',
    operationsSupported: ['READ'],
    keyFields: ['CARD-NBR', 'CARD-SEQ', 'EMBOSSED-NAME', 'DT-CARD-EXP', 'CARD-BLK-CD', 'ACTV-IND'],
  },
  {
    screenCode: 'AREM',
    screenName: 'Card Embosser Record — Maintenance',
    subsystem: 'CMS (Card Management System)',
    segment: 'Card Embosser / Plastic Record (AMPS)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Updates embossed name, activates cards, applies/removes card block codes, marks Lost/Stolen, or triggers card replacement.',
    operationsSupported: ['UPDATE', 'DELETE'],
    keyFields: ['CARD-BLK-CD', 'RSN-BLK-CD', 'EMBOSSED-NAME', 'LOST-STOLEN-IND', 'REISSUE-IND'],
  },
  {
    screenCode: 'ARAC / ARQC / ARCB',
    screenName: 'Credit Plan Segment — Add / Inquiry / Maintenance',
    subsystem: 'CMS (Card Management System)',
    segment: 'Credit Plan Segment (ARCB / ARMC)',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Manages 5-digit Credit Plan Segments (Retail, Cash, Balance Transfer, EPP/FPP Loans), interest rates (APR), deferments, and plan balances.',
    operationsSupported: ['CREATE', 'READ', 'UPDATE', 'DELETE'],
    keyFields: ['PLAN-NBR (5-digit)', 'REC-NBR', 'PLAN-BAL', 'BILLED-NOT-PAID', 'INT-RATE (APR)', 'DEFER-FLG'],
  },
  {
    screenCode: 'ARTB',
    screenName: 'Transaction Selection & History Display',
    subsystem: 'CMS (Card Management System)',
    segment: 'Account Transaction History',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Displays current-cycle and historical statemented monetary transactions, batch dates, posting dates, auth codes, and plan linkages.',
    operationsSupported: ['READ'],
    keyFields: ['EFF-DATE', 'POST-DATE', 'BATCH-DATE', 'TXN-CODE', 'AMT', 'AUTH-CODE', 'PLAN-NBR'],
  },
  {
    screenCode: 'ARMS / ARSQ / ARMO / ARML',
    screenName: 'System, Org, Logo & PCT Control Tables',
    subsystem: 'CMS (Card Management System)',
    segment: 'PCT, Rate Table, msCardLogoTable, Org/Logo Masters',
    commareaArea: 'AROXCTL → OF60WS',
    purpose: 'Maintains and queries issuer Org/Logo parameters, Pricing Control Tables (PCT), currency rate tables, and product block code lists.',
    operationsSupported: ['READ', 'UPDATE'],
    keyFields: ['ORG', 'LOGO', 'PCT-ID', 'RATE-TABLE', 'MIN-CR-LMT', 'CURR-RATE'],
  },
  {
    screenCode: 'ASM (Action Screens)',
    screenName: 'Account Services Management — Servicing & Memos',
    subsystem: 'ASM (Account Services Management)',
    segment: 'ASM Memo / Monetary / Non-Monetary Action Records',
    commareaArea: 'AROXCTL → ASM COMMAREA',
    purpose: 'Real-time CSR servicing screens for logging memos (Account/Company Master/Customer), monetary adjustments, waivers, and payment postings.',
    operationsSupported: ['CREATE', 'READ', 'UPDATE', 'DELETE'],
    keyFields: ['ACTN-CD', 'ACCT-IND (0/1/2)', 'MEMO-LINE1..5', 'CASE-TYPE', 'CASE-NBR', 'AMT'],
  },
  {
    screenCode: 'CT* (CTA Screens)',
    screenName: 'Collections Tracking & Analysis',
    subsystem: 'CTA (Collections Tracking & Analysis)',
    segment: 'CTA Collections Account & Payment Schedule',
    commareaArea: 'AROXCTL → OC60LK',
    purpose: 'Manages delinquent queues, collector assignments, Promise-to-Pay schedules, delinquency cycles, and collections notes.',
    operationsSupported: ['CREATE', 'READ', 'UPDATE'],
    keyFields: ['COLL-ORG', 'DELQ-CYC', 'TAG-RSN (00-99)', 'PYMT-SCHEDULE', 'COLLECTOR-ID', 'PTP-DATE'],
  },
  {
    screenCode: 'LT* (LTS Screens)',
    screenName: 'Letters Tracking System',
    subsystem: 'LTS (Letters Tracking System)',
    segment: 'LTS Letter Queue & Correspondence History',
    commareaArea: 'AROXCTL → LT60WS',
    purpose: 'Requests ad-hoc regulatory/servicing letters, tracks automated letter generation history, and retrieves PDF letter documents.',
    operationsSupported: ['CREATE', 'READ'],
    keyFields: ['LETTER-CODE', 'REQ-DATE', 'DISPATCH-STATUS', 'DOC-URL', 'RETURNED-MAIL-IND'],
  },
  {
    screenCode: 'LM* (LMS Screens)',
    screenName: 'Loyalty Management System',
    subsystem: 'LMS (Loyalty Management System)',
    segment: 'LMS Points Balance, Promo & Redemption Records',
    commareaArea: 'AROXCTL → LMS Interface',
    purpose: 'Manages loyalty member demographics, points earn/adjustments, redemptions, targeted offers, and benefit/lounge eligibility.',
    operationsSupported: ['CREATE', 'READ', 'UPDATE'],
    keyFields: ['LMS-ACCT-NBR', 'LOYALTY-SCHEME', 'TOTAL-PTS-BAL', 'REDEMPTION-RATE', 'OFFER-CODE'],
  },
  {
    screenCode: 'FAS / OC* (Auth Screens)',
    screenName: 'Financial Authorization System & ACS/3DS',
    subsystem: 'FAS (Financial Authorization System)',
    segment: 'FAS Auth Log, Outstanding Holds, PIN/CVV2 & Fraud Flags',
    commareaArea: 'AROXCTL → OC60LK',
    purpose: 'Handles real-time authorization holds/reversals, 3DS OTP verification, PIN/CVV2 validation, and Falcon/FeatureSpace fraud flags.',
    operationsSupported: ['CREATE', 'READ', 'UPDATE'],
    keyFields: ['AUTH-CODE', 'AUTH-AMT', '3DS-STATUS', 'PIN-OFFSET', 'CVV2-IND', 'FRD-BLOCK-CD'],
  },
  {
    screenCode: 'IT* / TRAMS',
    screenName: 'Interchange & Transaction Routing / Rejects',
    subsystem: 'TRAMS (Transaction Management System)',
    segment: 'TRAMS Batch Headers, Reject Queues & ITS Clearing',
    commareaArea: 'TRAMS / ITS Batch & Online',
    purpose: 'Routes incoming monetary batches, manages transaction reject/suspense queues, and tracks Visa/Mastercard/Amex clearing & disputes.',
    operationsSupported: ['READ', 'UPDATE'],
    keyFields: ['BATCH-HDR', 'REJECT-RSN', 'SUSPENSE-IND', 'ITS-FIRST-PRESENTMENT'],
  },
];

function mapActionToCrud(actionType: ApiEndpoint['actionType'], op: string): CrudOperationMode {
  const s = op.toLowerCase();
  if (actionType === 'Delete' || s.includes('close') || s.includes('delete') || s.includes('cancel')) {
    return 'DELETE';
  }
  if (actionType === 'Create' || s.includes('add') || s.includes('enroll') || s.includes('issuance')) {
    return 'CREATE';
  }
  if (actionType === 'Update' || actionType === 'Notification' || s.includes('update') || s.includes('payment') || s.includes('redemption') || s.includes('set') || s.includes('reset') || s.includes('transfer')) {
    return 'UPDATE';
  }
  return 'READ';
}

const PORTAL_VERIFIED_MAINFRAME: Record<string, Partial<MainframeImpact>> = {
  customerAccountCardAdd: {
    subsystem: 'CMS (Card Management System)',
    crudMode: 'CREATE',
    segmentsTouched: [
      'Customer Name and Address Record (AMNA / makerComakerTable)',
      'Account Base Segment Record (AMBS / msCardLogoTable / PCT)',
      'Account Insurance Product Record',
      'Card Embosser Record (AMPS)',
    ],
    impactedScreens: [
      {
        screenCode: 'ARAN',
        screenName: 'Customer Name & Address — Add',
        subsystem: 'CMS',
        mode: 'CREATE',
        whatChanges: 'Creates Customer Name & Address Record (customerRecordAction = "A") and assigns customerNumber.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
      {
        screenCode: 'ARAB',
        screenName: 'Account Base Segment — Add',
        subsystem: 'CMS',
        mode: 'CREATE',
        whatChanges: 'Creates Account Base Segment (accountRecordAction = "A") using logo (msCardLogoTable), PCT residenceId, and defaultCashPlan 10001.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
      {
        screenCode: 'ARAE',
        screenName: 'Card Embosser Record — Add',
        subsystem: 'CMS',
        mode: 'CREATE',
        whatChanges: 'Creates up to 5 Card Embosser Records (embosserRecordAction = "A") + Instant Issuance / Same Day Plastics (sdpProcessType).',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ],
    portalReferences: [
      'Portal explicitly names CMS: "ensuring that the records are added or updated in the order prescribed by CMS".',
      'Portal explicitly names segments: Customer Name and Address Record, Account Base Segment Record, Account Insurance Product Record, Card Embosser Record.',
      'Open-a-new-account.md references msCardLogoTable, makerComakerTable, Pricing Control Table (PCT), and action flags customerRecordAction/accountRecordAction/embosserRecordAction = "A".',
    ],
    lifecycleNotes: {
      onCreate: 'Atomically inserts AMNA (ARAN) → AMBS (ARAB) → Insurance → AMPS (ARAE) in CMS-prescribed order.',
      onUpdate: 'Can also update existing Customer Name & Address Record (ARNM) and Marketing Preferences.',
    },
  },

  creditLimitUpdate: {
    subsystem: 'CMS (Card Management System)',
    crudMode: 'UPDATE',
    segmentsTouched: [
      'Account Base Segment Record (AMBS)',
      'Card Embosser Record (AMPS — lookup key)',
      'Logo MIN CR LMT Parameter',
    ],
    impactedScreens: [
      {
        screenCode: 'ARMB / ARMB01',
        screenName: 'Account Base Segment — Maintenance',
        subsystem: 'CMS',
        mode: 'UPDATE',
        whatChanges: 'Updates CRLIM (credit limit) and recalculates AVAIL-CR (open-to-buy) at account & relationship level.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
      {
        screenCode: 'ARQB / ARQB01',
        screenName: 'Account Base Segment — Inquiry',
        subsystem: 'CMS',
        mode: 'READ',
        whatChanges: 'Reflects new crlim and availCr immediately on online inquiry.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ],
    portalReferences: [
      'Portal explicitly names Embosser record and Account Base Segment record.',
      'Portal references logo-level MIN CR LMT parameter (bypassMinCrdLimit).',
    ],
    lifecycleNotes: {
      onUpdate: 'Updates crlim on Account Base Segment (ARMB01) even if queried by card number (Embosser lookup).',
    },
  },

  cardBlockCodeUpdate: {
    subsystem: 'CMS (Card Management System)',
    crudMode: 'UPDATE',
    segmentsTouched: [
      'Card Embosser Record (AMPS — Embosser block code & rsnBlockCode)',
      'Account Base Segment (AMBS — blkCd1/rsnBlockCode1, blkCd2/rsnBlockCode2)',
      'FeatureSpace Tokenized PAN source',
    ],
    impactedScreens: [
      {
        screenCode: 'AREM',
        screenName: 'Card Embosser Record — Maintenance',
        subsystem: 'CMS',
        mode: 'UPDATE',
        whatChanges: 'Updates Embosser block code and rsnBlockCode for specific cardSeq.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
      {
        screenCode: 'ARMB / ARMB01',
        screenName: 'Account Base Segment — Maintenance',
        subsystem: 'CMS',
        mode: 'UPDATE',
        whatChanges: 'Updates base segment block code 1 (rsnBlockCode1) and block code 2 (rsnBlockCode2) when account-level blocks are supplied.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ],
    portalReferences: [
      'Portal explicitly names Embosser record, Embosser block code, base segment block code 1, base segment block code 2, and FeatureSpace (tokenizedPanSource="F").',
    ],
    lifecycleNotes: {
      onUpdate: 'Simultaneously updates card-level block code (AREM) and/or account-level block codes 1 & 2 (ARMB).',
    },
  },

  collectionsAccountInquiry: {
    subsystem: 'CTA (Collections Tracking & Analysis)',
    crudMode: 'READ',
    segmentsTouched: [
      'CTA Collection Account & Payment Schedule (pymtSchedule x6)',
      'CMS Account Base Segment (AMBS)',
    ],
    impactedScreens: [
      {
        screenCode: 'CT* (CTA Screens)',
        screenName: 'Collections Account & Schedule Inquiry',
        subsystem: 'CTA',
        mode: 'READ',
        whatChanges: 'Reads CTA collection queue, tagRsn (00-99), and 6-slot pymtSchedule without mutating records.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
      {
        screenCode: 'ARQB / ARQB01',
        screenName: 'Account Base Segment — Inquiry',
        subsystem: 'CMS',
        mode: 'READ',
        whatChanges: 'Resolves card number to CMS Account Base Segment when queried by PAN.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ],
    portalReferences: [
      'Portal explicitly names CTA and CMS: "access the correct records in CTA and CMS".',
      'tagRsn values 10 and 11 reference CMS restructure reason mapping into CTA.',
    ],
    lifecycleNotes: {
      onRead: 'Read-only inquiry across CTA and CMS; no screen updates occur.',
    },
  },

  memoAdd: {
    subsystem: 'ASM (Account Services Management)',
    crudMode: 'CREATE',
    segmentsTouched: [
      'Account Memo Record (acctIndicator = 0 or LOW-VALUES)',
      'Company Master Record (acctIndicator = 1)',
      'Customer Record (acctIndicator = 2)',
    ],
    impactedScreens: [
      {
        screenCode: 'ASM (Action Screens)',
        screenName: 'ASM Memo Entry & Agent Servicing Log',
        subsystem: 'ASM',
        mode: 'CREATE',
        whatChanges: 'Appends up to 5 lines of servicing memo (memoLine1..5) with actnCd, caseType, and caseNbr.',
        sourceNote: 'Portal-Referenced',
      },
      {
        screenCode: 'ARMB / ARNM',
        screenName: 'Account / Company Master / Customer Record Link',
        subsystem: 'CMS',
        mode: 'READ',
        whatChanges: 'Attaches memo to Account (0/LOW-VALUES), Company Master (1), or Customer Record (2).',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ],
    portalReferences: [
      'Portal explicitly names ASM: "The ASM Memo Add service will add a memo note to a customers account".',
      'Portal explicitly references COBOL-style LOW-VALUES and Company master Record / Customer record.',
    ],
    lifecycleNotes: {
      onCreate: 'Inserts a new ASM servicing memo linked to Account, Company Master, or Customer.',
    },
  },

  accountOverview: {
    subsystem: 'CMS (Card Management System)',
    crudMode: 'READ',
    segmentsTouched: [
      'Account Base Segment (AMBS — incl. AMBS-NOM-ACH-AMT-PCT-FLAG)',
      'TRIAD Behaviour Score Array (fiScrs[])',
    ],
    impactedScreens: [
      {
        screenCode: 'ARQB / ARQB01',
        screenName: 'Account Base Segment — Inquiry',
        subsystem: 'CMS',
        mode: 'READ',
        whatChanges: 'Reads balances, limits, blkCd1/2, direct debit flag (AMBS-NOM-ACH-AMT-PCT-FLAG), and TRIAD scores.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ],
    portalReferences: [
      'Portal response field achAmtPctFlg explicitly cites copybook field AMBS-NOM-ACH-AMT-PCT-FLAG.',
      'Returns TRIAD fiScrs[] scores.',
    ],
    lifecycleNotes: {
      onRead: 'Read-only inquiry on Account Base Segment (AMBS); zero database mutations.',
    },
  },

  accountDetailInquiry: {
    subsystem: 'CMS (Card Management System)',
    crudMode: 'READ',
    segmentsTouched: [
      'Account Base Segment (AMBS)',
      'Customer Name & Address Record (AMNA)',
      'Primary Card Embosser Record (AMPS)',
      'Plan Segment, Marketing Behaviour History, Rate Table, Program Control Table (PCT)',
    ],
    impactedScreens: [
      {
        screenCode: 'ARQB / ARQB01',
        screenName: 'Account Base Segment — Inquiry',
        subsystem: 'CMS',
        mode: 'READ',
        whatChanges: 'Reads account status, limits, balances, and PCT contact numbers.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
      {
        screenCode: 'ARQN',
        screenName: 'Customer Name & Address — Inquiry',
        subsystem: 'CMS',
        mode: 'READ',
        whatChanges: 'Reads customerNumber, shortName, and stateOfResid.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
      {
        screenCode: 'ARQE / ARQC',
        screenName: 'Card Embosser & Credit Plan — Inquiry',
        subsystem: 'CMS',
        mode: 'READ',
        whatChanges: 'Reads primary card details and Rate Table / Plan Segment rates.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ],
    portalReferences: [
      'Portal explicitly lists Account, Customer demographic, primary card, Plan Segment, Marketing Behaviour History, Rate Table, and Program Control Table.',
    ],
    lifecycleNotes: {
      onRead: 'Read-only composite inquiry across AMBS, AMNA, AMPS, Plan Segments, and PCT.',
    },
  },

  transactionInquiry: {
    subsystem: 'CMS (Card Management System)',
    crudMode: 'READ',
    segmentsTouched: ['Account Transaction History (Current Cycle & Statemented)', 'LMS Loyalty Points Cross-Ref'],
    impactedScreens: [
      {
        screenCode: 'ARTB',
        screenName: 'Transaction Selection & History Display',
        subsystem: 'CMS',
        mode: 'READ',
        whatChanges: 'Reads up to 50 posted/statemented transactions by Effective or Posting date.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
      {
        screenCode: 'LM* (LMS Screens)',
        screenName: 'Loyalty Points Summary Reference',
        subsystem: 'LMS',
        mode: 'READ',
        whatChanges: 'Reads lmsAcctNbr, loyaltyScheme, totalPtsBal, and redemptionRate.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ],
    portalReferences: ['Portal response includes LMS fields (lmsAcctNbr, loyaltyScheme, totalPtsBal) alongside transactionDataX[50].'],
    lifecycleNotes: {
      onRead: 'Read-only paginated ledger inquiry; no screen updates occur.',
    },
  },
};

export function buildMainframeImpact(
  operation: string,
  title: string,
  domain: ApiDomain,
  actionType: ApiEndpoint['actionType']
): MainframeImpact {
  const override = PORTAL_VERIFIED_MAINFRAME[operation];
  if (override) {
    return {
      subsystem: override.subsystem!,
      crudMode: override.crudMode!,
      segmentsTouched: override.segmentsTouched!,
      impactedScreens: override.impactedScreens!,
      portalReferences: override.portalReferences!,
      lifecycleNotes: override.lifecycleNotes!,
    };
  }

  const crudMode = mapActionToCrud(actionType, operation);
  const opLower = operation.toLowerCase();

  // Domain-specific accurate mapping
  if (domain === 'Security & OAuth2') {
    return {
      subsystem: 'Security Gateway (OAuth2 / PEK)',
      crudMode: 'READ',
      segmentsTouched: ['API Gateway OAuth2 Token Store (JWT Assertion)'],
      impactedScreens: [
        {
          screenCode: 'APIGW-OAUTH',
          screenName: 'API Gateway Token Service (Pre-Mainframe)',
          subsystem: 'Security Gateway',
          mode: 'READ',
          whatChanges: 'Validates JWT client_assertion and issues/revokes Bearer token before calls reach VisionPLUS CICS.',
          sourceNote: 'Portal-Referenced',
        },
      ],
      portalReferences: ['Scope emea_firstvision; RFC 7523 JWT bearer assertion.'],
      lifecycleNotes: {
        onRead: 'Operates at the API Gateway security layer before mainframe CICS invocation.',
      },
    };
  }

  if (domain === 'CBES Card Controls') {
    return {
      subsystem: 'CBES / Digital Card Controls',
      crudMode,
      segmentsTouched: ['CBES Subscriber & Control Policy Store', 'Linked CMS Card Embosser (AMPS)'],
      impactedScreens: [
        {
          screenCode: 'CBES-HUB',
          screenName: 'CBES Card Controls Engine (MCS / Ondot)',
          subsystem: 'CBES',
          mode: crudMode,
          whatChanges:
            crudMode === 'READ'
              ? 'Reads card list and policy bitmask blocks.'
              : 'Registers subscriber or updates digital spend/channel/alert policy rules enforced during FAS authorizations.',
          sourceNote: 'Portal-Referenced',
        },
        {
          screenCode: 'ARQE / AREM',
          screenName: 'Card Embosser Record',
          subsystem: 'CMS',
          mode: 'READ',
          whatChanges: 'Cross-references linked VisionPLUS PAN / cardReferenceId.',
          sourceNote: 'Standard VisionPLUS CICS',
        },
      ],
      portalReferences: ['Portal CBES v2/v3 endpoints reference Ondot/MCS card controls and alerts.'],
      lifecycleNotes: {
        onCreate: crudMode === 'CREATE' ? 'Registers CBES subscriber profile (registerValidUser).' : undefined,
        onUpdate: crudMode === 'UPDATE' ? 'Updates real-time spend/channel controls enforced by FAS.' : undefined,
        onRead: crudMode === 'READ' ? 'Queries CBES card controls bitmap without mutating CMS.' : undefined,
      },
    };
  }

  if (domain === 'Customer & Relationships') {
    const isCreate = crudMode === 'CREATE';
    const isUpdate = crudMode === 'UPDATE';
    const screenCode = isCreate ? 'ARAN' : isUpdate ? 'ARNM' : 'ARQN';
    const screenName = isCreate
      ? 'Customer Name & Address — Add'
      : isUpdate
      ? 'Customer Name & Address — Maintenance'
      : 'Customer Name & Address — Inquiry';
    const impactedScreens: MainframeScreenImpact[] = [
      {
        screenCode,
        screenName,
        subsystem: 'CMS',
        mode: crudMode,
        whatChanges: isCreate
          ? 'Adds new Customer Name & Address (AMNA) or Relationship/Legal Entity link.'
          : isUpdate
          ? 'Updates demographics, addresses, phones, marketing preferences, or relationship limits/cycles.'
          : 'Reads customer demographics, associated parties (up to 3), or relationship accounts.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ];
    if (opLower.includes('relationship') || opLower.includes('company') || opLower.includes('legal')) {
      impactedScreens.push({
        screenCode: isUpdate ? 'ARMB / ARMO' : 'ARQB / ARQO',
        screenName: 'Account / Org / Relationship Master',
        subsystem: 'CMS',
        mode: crudMode,
        whatChanges: 'Links or reads Legal Entity, Company Master, and grouped Account Base Segments.',
        sourceNote: 'Standard VisionPLUS CICS',
      });
    }
    return {
      subsystem: 'CMS (Card Management System)',
      crudMode,
      segmentsTouched: ['Customer Name & Address Record (AMNA)', 'Relationship / Company Master'],
      impactedScreens,
      portalReferences: ['Customer Name & Address record holds primary owner, co-owner, and up to 3 associated parties.'],
      lifecycleNotes: {
        onCreate: isCreate ? 'Creates new AMNA / Relationship record on CMS (ARAN).' : undefined,
        onUpdate: isUpdate ? 'Updates AMNA demographic/preference/relationship fields (ARNM).' : undefined,
        onRead: crudMode === 'READ' ? 'Read-only inquiry on AMNA / Relationship hierarchy (ARQN).' : undefined,
      },
    };
  }

  if (domain === 'Accounts, Limits & Plans') {
    const isPlan = opLower.includes('plan') || opLower.includes('settlement') || opLower.includes('rate');
    const isClose = opLower.includes('close');
    const impactedScreens: MainframeScreenImpact[] = [];
    if (isPlan) {
      impactedScreens.push({
        screenCode: crudMode === 'CREATE' ? 'ARAC' : crudMode === 'READ' ? 'ARQC' : 'ARCB / ARMC',
        screenName: `Credit Plan Segment — ${crudMode === 'READ' ? 'Inquiry' : crudMode === 'CREATE' ? 'Add' : 'Maintenance'}`,
        subsystem: 'CMS',
        mode: crudMode,
        whatChanges:
          crudMode === 'READ'
            ? 'Reads 5-digit Plan Numbers, record numbers, APRs, and billed-not-paid balances.'
            : 'Transfers, quotes, or updates Credit Plan Segment rates, deferments, or settlement figures.',
        sourceNote: 'Standard VisionPLUS CICS',
      });
    }
    impactedScreens.push({
      screenCode: crudMode === 'CREATE' ? 'ARAB' : crudMode === 'READ' ? 'ARQB / ARQB01' : 'ARMB / ARMB01',
      screenName: `Account Base Segment — ${crudMode === 'READ' ? 'Inquiry' : crudMode === 'CREATE' ? 'Add' : isClose ? 'Closure / Maintenance' : 'Maintenance'}`,
      subsystem: 'CMS',
      mode: crudMode,
      whatChanges: isClose
        ? 'Sets closure status/block codes on Account Base Segment (AMBS) and stops new authorizations.'
        : crudMode === 'READ'
        ? 'Reads limits, balances, status codes, TRIAD decisions, or PCT/Rate tables.'
        : 'Updates Account Base Segment limits, billing cycle, block codes, disability flags, or fee/interest waivers.',
      sourceNote: 'Standard VisionPLUS CICS',
    });
    return {
      subsystem: 'CMS (Card Management System)',
      crudMode,
      segmentsTouched: isPlan
        ? ['Credit Plan Segment (ARCB)', 'Account Base Segment (AMBS)', 'Rate Table']
        : ['Account Base Segment (AMBS)', 'Pricing Control Table (PCT)'],
      impactedScreens,
      portalReferences: ['Account Base Segment & Plan Segments (5-digit plan + record number) in VisionPLUS CMS.'],
      lifecycleNotes: {
        onCreate: crudMode === 'CREATE' ? 'Adds Account Base Segment or Master Control Account (ARAB).' : undefined,
        onUpdate: crudMode === 'UPDATE' ? 'Modifies Account Base Segment (ARMB01) or Plan Segment (ARCB).' : undefined,
        onDelete: isClose ? 'Closes account via status/block update on ARMB01.' : undefined,
        onRead: crudMode === 'READ' ? 'Read-only inquiry on ARQB01 / ARQC.' : undefined,
      },
    };
  }

  if (domain === 'Cards, Issuance & Wallets') {
    const isCreate = crudMode === 'CREATE';
    const isRead = crudMode === 'READ';
    return {
      subsystem: 'CMS (Card Management System)',
      crudMode,
      segmentsTouched: ['Card Embosser Record (AMPS)', 'Account Base Segment (AMBS)', 'Multi-Wallet / Token Table'],
      impactedScreens: [
        {
          screenCode: isCreate ? 'ARAE' : isRead ? 'ARQE' : 'AREM',
          screenName: `Card Embosser Record — ${isCreate ? 'Add' : isRead ? 'Inquiry' : 'Maintenance'}`,
          subsystem: 'CMS',
          mode: crudMode,
          whatChanges: isCreate
            ? 'Issues new plastic / instant issuance embosser record or third-party card reference.'
            : isRead
            ? 'Reads card plastic details, delivery status, card controls, or multi-wallet priorities.'
            : 'Updates card activation, embossed name, block codes, lost/stolen flag, replacement plastic, or wallet priority.',
          sourceNote: 'Standard VisionPLUS CICS',
        },
        ...(opLower.includes('control') || opLower.includes('country')
          ? [
              {
                screenCode: 'FAS / OC*',
                screenName: 'Authorization Card/Country Control Table',
                subsystem: 'FAS',
                mode: crudMode,
                whatChanges: 'Updates or reads real-time geographic/channel authorization restrictions.',
                sourceNote: 'Standard VisionPLUS CICS' as const,
              },
            ]
          : []),
      ],
      portalReferences: ['Card Embosser record (AMPS) holds embossed name, expiry, plastic stock, and authorization restrictions.'],
      lifecycleNotes: {
        onCreate: isCreate ? 'Adds new Card Embosser record (ARAE).' : undefined,
        onUpdate: crudMode === 'UPDATE' ? 'Updates plastic status/blocks/replacement on AREM.' : undefined,
        onRead: isRead ? 'Read-only card inquiry on ARQE.' : undefined,
      },
    };
  }

  if (domain === 'Transactions & Authorisations') {
    const isAuth = opLower.includes('authorisation') || opLower.includes('authorization');
    const isBatch = opLower.includes('batch') || opLower.includes('reject') || opLower.includes('its');
    return {
      subsystem: isAuth
        ? 'FAS (Financial Authorization System)'
        : isBatch
        ? 'TRAMS (Transaction Management System)'
        : 'CMS (Card Management System)',
      crudMode,
      segmentsTouched: isAuth
        ? ['FAS Authorisation Log & Open-to-Buy Hold', 'Account Base Segment (AMBS)']
        : isBatch
        ? ['TRAMS Batch / Reject Suspense File', 'ITS Clearing Record']
        : ['Account Transaction History (ARTB)'],
      impactedScreens: [
        {
          screenCode: isAuth ? 'FAS / OC*' : isBatch ? 'IT* / TRAMS' : 'ARTB',
          screenName: isAuth
            ? 'FAS Authorisation Log & Hold Maintenance'
            : isBatch
            ? 'TRAMS Batch / Reject & ITS Clearing'
            : 'Transaction Selection & History Display',
          subsystem: isAuth ? 'FAS' : isBatch ? 'TRAMS' : 'CMS',
          mode: crudMode,
          whatChanges: isAuth
            ? crudMode === 'READ'
              ? 'Reads pending/cleared authorisation holds affecting availCr.'
              : 'Submits or reverses an authorisation hold and recalculates open-to-buy.'
            : isBatch
            ? 'Inspects or resolves TRAMS batch headers, rejected transactions, or ITS first-presentment records.'
            : 'Reads enriched or historical posted transactions.',
          sourceNote: 'Standard VisionPLUS CICS',
        },
      ],
      portalReferences: isBatch
        ? ['ITS First presentment Amex Inquiry explicitly references ITS subsystem.']
        : ['Authorisations update open-to-buy on Account Base Segment.'],
      lifecycleNotes: {
        onUpdate: crudMode === 'UPDATE' ? 'Reverses authorisation hold or resolves TRAMS reject item.' : undefined,
        onRead: crudMode === 'READ' ? 'Read-only inquiry on ARTB / FAS auth log.' : undefined,
      },
    };
  }

  if (domain === 'Payments & Direct Debit') {
    const isAsm = opLower.includes('asm') || opLower.includes('monetary');
    const isDd = opLower.includes('directdebit') || opLower.includes('dd') || opLower.includes('pdd') || opLower.includes('ibs');
    const impactedScreens: MainframeScreenImpact[] = [
      {
        screenCode: isAsm ? 'ASM (Action Screens)' : crudMode === 'READ' ? 'ARQB / ARTB' : 'ARMB / ASM',
        screenName: isDd
          ? 'Direct Debit / ACH Mandate (AMBS)'
          : isAsm
          ? 'ASM Monetary / Non-Monetary Action'
          : 'Payment Posting & Schedule',
        subsystem: isAsm ? 'ASM' : 'CMS',
        mode: crudMode,
        whatChanges: isDd
          ? crudMode === 'READ'
            ? 'Reads Direct Debit bank mandate & AMBS-NOM-ACH-AMT-PCT-FLAG.'
            : 'Updates Direct Debit IBAN/bank mandate and collection percentage/amount on AMBS (ARMB).'
          : crudMode === 'DELETE'
          ? 'Cancels pending or recurring scheduled payment.'
          : crudMode === 'READ'
          ? 'Reads processed, pending, or recurring payment history.'
          : 'Posts real-time/faster payment or monetary adjustment reducing currBal and increasing availCr.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
    ];
    return {
      subsystem: isAsm ? 'ASM (Account Services Management)' : 'CMS (Card Management System)',
      crudMode,
      segmentsTouched: isDd
        ? ['Account Base Segment (AMBS — Direct Debit fields)', 'IBS / PDD Bank Validation']
        : ['Account Base Segment (AMBS)', 'Transaction History (ARTB)', 'ASM Monetary Log'],
      impactedScreens,
      portalReferences: isAsm
        ? ['Portal explicitly names ASM in ASM History Update v1 and ASM Monetary Action Code Update v1.']
        : ['Direct debit flags map to AMBS-NOM-ACH-AMT-PCT-FLAG; IBS Direct Debit Update references IBS.'],
      lifecycleNotes: {
        onCreate: crudMode === 'CREATE' ? 'Schedules payment request or refund.' : undefined,
        onUpdate: crudMode === 'UPDATE' ? 'Updates Direct Debit mandate (ARMB) or posts payment reducing balance.' : undefined,
        onDelete: crudMode === 'DELETE' ? 'Deletes pending or recurring payment instruction.' : undefined,
        onRead: crudMode === 'READ' ? 'Reads payment history or Direct Debit mandate.' : undefined,
      },
    };
  }

  if (domain === 'Loans, Instalments & Insurance') {
    const isInsurance = opLower.includes('insurance');
    return {
      subsystem: 'CMS (Card Management System)',
      crudMode,
      segmentsTouched: isInsurance
        ? ['Account Insurance Product Record', 'Account Base Segment (AMBS)']
        : ['Credit Plan Segment (EPP / FPP / FRP / Loan Plan)', 'Account Base Segment (AMBS)'],
      impactedScreens: [
        {
          screenCode: isInsurance ? 'ARMB / ARQB' : crudMode === 'CREATE' ? 'ARAC' : crudMode === 'READ' ? 'ARQC' : 'ARCB / ARMC',
          screenName: isInsurance
            ? 'Account Insurance Product Record'
            : `Instalment / Loan Plan Segment — ${crudMode}`,
          subsystem: 'CMS',
          mode: crudMode,
          whatChanges: isInsurance
            ? 'Reads, enrols, or updates Account Insurance Product Record attached to account.'
            : crudMode === 'CREATE'
            ? 'Books a new EPP/FPP/FRP/Loan Plan Segment (5-digit plan + record number) and moves principal from Retail Plan.'
            : crudMode === 'DELETE'
            ? 'Cancels EPP/FRP plan and reverts remaining balance to standard retail plan.'
            : 'Simulates quote, checks eligible plans, or updates instalment schedule.',
          sourceNote: 'Standard VisionPLUS CICS',
        },
      ],
      portalReferences: ['Portal explicitly documents Credit Plan Segment & Account Insurance Product Record.'],
      lifecycleNotes: {
        onCreate: crudMode === 'CREATE' ? 'Creates new EPP/FPP/Loan Plan Segment (ARAC).' : undefined,
        onUpdate: crudMode === 'UPDATE' ? 'Converts or updates instalment plan terms (ARCB/ARMC).' : undefined,
        onDelete: crudMode === 'DELETE' ? 'Cancels EPP/FRP instalment plan (ARCB).' : undefined,
        onRead: crudMode === 'READ' ? 'Queries eligible plans, schedules, or quotes (ARQC).' : undefined,
      },
    };
  }

  if (domain === 'Loyalty, Offers & Benefits') {
    return {
      subsystem: 'LMS (Loyalty Management System)',
      crudMode,
      segmentsTouched: ['LMS Points & Member Record', 'Offer / Benefit Enrolment Table', 'CMS Cross-Reference'],
      impactedScreens: [
        {
          screenCode: 'LM* (LMS Screens)',
          screenName: `LMS Rewards, Offers & Benefits — ${crudMode}`,
          subsystem: 'LMS',
          mode: crudMode,
          whatChanges:
            crudMode === 'READ'
              ? 'Reads points balance (totalPtsBal), promo plans, lounge eligibility, or targeted offers.'
              : 'Adds/adjusts/redeems loyalty points, updates loyalty block codes, or enrols cardholder in offers/benefits.',
          sourceNote: 'Standard VisionPLUS CICS',
        },
      ],
      portalReferences: ['Portal Transaction Inquiry v4 returns lmsAcctNbr, loyaltyScheme, totalPtsBal, redemptionRate.'],
      lifecycleNotes: {
        onCreate: crudMode === 'CREATE' ? 'Enrols customer in loyalty demographic, offer, or partner benefit (LM*).' : undefined,
        onUpdate: crudMode === 'UPDATE' ? 'Redeems or adjusts points balance or offer status (LM*).' : undefined,
        onRead: crudMode === 'READ' ? 'Reads LMS balance, offers, or lounge eligibility.' : undefined,
      },
    };
  }

  if (domain === 'Statements, Letters & Collections') {
    const isColl = opLower.includes('collection') || opLower.includes('delinquency') || opLower.includes('dialer');
    const isLetter = opLower.includes('letter') || opLower.includes('mail');
    const isMemoOrCase = opLower.includes('memo') || opLower.includes('case') || opLower.includes('interaction');
    const subsystem: VisionPlusSubsystem = isColl
      ? 'CTA (Collections Tracking & Analysis)'
      : isLetter
      ? 'LTS (Letters Tracking System)'
      : isMemoOrCase
      ? 'ASM (Account Services Management)'
      : 'CMS (Card Management System)';
    const screenCode = isColl
      ? 'CT* (CTA Screens)'
      : isLetter
      ? 'LT* (LTS Screens)'
      : isMemoOrCase
      ? 'ASM (Action Screens)'
      : crudMode === 'READ'
      ? 'ARQB / ARQC'
      : 'ARMB';
    return {
      subsystem,
      crudMode,
      segmentsTouched: isColl
        ? ['CTA Collections Queue, Notes & Promise-to-Pay']
        : isLetter
        ? ['LTS Correspondence Queue & PDF Archive']
        : isMemoOrCase
        ? ['ASM Memo & Case Tracking Log']
        : ['Statement Summary / PDF Archive / Account Base Segment'],
      impactedScreens: [
        {
          screenCode,
          screenName: isColl
            ? 'CTA Collections Management'
            : isLetter
            ? 'LTS Letters & Returned Mail'
            : isMemoOrCase
            ? 'ASM Memos & Cases'
            : 'Statement Options & PDF Archive',
          subsystem: subsystem.split(' ')[0],
          mode: crudMode,
          whatChanges: isColl
            ? 'Reads or updates collections classification, collector assignment, notes, or Promise-to-Pay.'
            : isLetter
            ? 'Requests letters, updates returned mail flags, or retrieves letter PDF URLs.'
            : isMemoOrCase
            ? 'Adds/reads account memos, interaction IDs, or updates/closes servicing cases.'
            : 'Retrieves statement dates/summaries/PDFs or updates statement hold/delivery options.',
          sourceNote: isColl || isMemoOrCase ? 'Portal-Referenced' : 'Standard VisionPLUS CICS',
        },
      ],
      portalReferences: isColl
        ? ['Portal explicitly names CTA and CMS in Collections Account Inquiry v1.']
        : isMemoOrCase
        ? ['Portal explicitly names ASM in Memo Add v1.']
        : ['Statement & Letter services integrate VisionPLUS CMS statement cycles and LTS correspondence.'],
      lifecycleNotes: {
        onCreate: crudMode === 'CREATE' ? `Adds record in ${subsystem.split(' ')[0]} (${screenCode}).` : undefined,
        onUpdate: crudMode === 'UPDATE' ? `Updates record/options in ${subsystem.split(' ')[0]} (${screenCode}).` : undefined,
        onRead: crudMode === 'READ' ? `Read-only inquiry in ${subsystem.split(' ')[0]} (${screenCode}).` : undefined,
      },
    };
  }

  // 3DS, Fraud & PIN/CVV2
  const isFraud = opLower.includes('frd') || opLower.includes('fraud') || opLower.includes('falcon') || opLower.includes('jocata');
  return {
    subsystem: 'FAS (Financial Authorization System)',
    crudMode,
    segmentsTouched: isFraud
      ? ['Falcon / Custom Fraud Rules & Fraud Block Codes', 'Card Embosser (AMPS)']
      : ['FAS / ACS 3DS Session & OTP', 'HSM PIN / CVV2 / PEK Key Store', 'Network Token Lifecycle'],
    impactedScreens: [
      {
        screenCode: 'FAS / OC*',
        screenName: isFraud ? 'Falcon Fraud & Block Controls' : 'FAS 3DS / PIN / CVV2 & Tokenization',
        subsystem: 'FAS',
        mode: crudMode,
        whatChanges: isFraud
          ? 'Updates or reads fraud monitor flags, Falcon notifications, Jocata tasks, or fraud card transfers.'
          : 'Executes 3DS/OTP verification, PIN set/reset/validate, CVV2 validation, PEK key exchange, or token lifecycle updates.',
        sourceNote: 'Standard VisionPLUS CICS',
      },
      ...(opLower.includes('block') || opLower.includes('transfer')
        ? [
            {
              screenCode: 'AREM / ARMB',
              screenName: 'Card Embosser & Account Base Segment',
              subsystem: 'CMS',
              mode: crudMode,
              whatChanges: 'Applies fraud block codes or transfers card/transaction records.',
              sourceNote: 'Standard VisionPLUS CICS' as const,
            },
          ]
        : []),
    ],
    portalReferences: ['Portal catalog includes Falcon Notify v1, ACS Card Inquiry v1, PEK Dynamic Key Exchange v1, and Jocata Task Response Processing v1.'],
    lifecycleNotes: {
      onCreate: crudMode === 'CREATE' ? 'Creates memorable word or initiates 3DS/OTP setup.' : undefined,
      onUpdate: crudMode === 'UPDATE' ? 'Updates PIN, 3DS status, fraud flags, or token lifecycle state.' : undefined,
      onRead: crudMode === 'READ' ? 'Validates/inquires 3DS, CVV2, PIN, or fraud block codes.' : undefined,
    },
  };
}
