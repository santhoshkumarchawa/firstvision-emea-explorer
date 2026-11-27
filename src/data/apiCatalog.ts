import { ApiDomain, ApiEndpoint, ApiVersion, SchemaField } from '../types/firstvision';
import {
  CBES_HEADERS,
  PORTAL_VERIFIED_ENDPOINTS,
  STANDARD_FV_HEADERS,
  STANDARD_STATUS_CODES,
} from './portalVerifiedSchemas';
import { buildMainframeImpact } from './mainframeMapping';

interface RawApiEntry {
  operation: string;
  title: string;
  version: ApiVersion;
  namespace: string;
  domain: ApiDomain;
  summary?: string;
}

const RAW_ENTRIES: RawApiEntry[] = [
  // A. CBES Card Controls, Registration & Notifications (4)
  { operation: 'getCardList', title: 'getCardList', version: 'cbes/v2', namespace: 'ecca_emea/fiserver/cbes/v2', domain: 'CBES Card Controls' },
  { operation: 'registerValidUser', title: 'registerValidUser', version: 'cbes/v2', namespace: 'ecca_emea/fiserver/cbes/v2', domain: 'CBES Card Controls', summary: 'Registers a valid cardholder subscriber profile in CBES so getCardList and policies can be attached.' },
  { operation: 'setCardPolicy', title: 'setCardPolicy', version: 'cbes/v2', namespace: 'ecca_emea/fiserver/cbes/v2', domain: 'CBES Card Controls', summary: 'Configures real-time card control & alert policies (channels, merchant categories, spend caps, geography).' },
  { operation: 'sendNotification', title: 'sendNotification', version: 'cbes/v3', namespace: 'ecca_emea/fiserver/cbes/v3', domain: 'CBES Card Controls', summary: 'Dispatches real-time CBES card alert/notification payloads to subscribed digital channels.' },

  // B. Security & OAuth2 Token Management (2)
  { operation: 'token/invalidate', title: 'Invalidate Token v1', version: 'security/v1', namespace: 'fv_emea/security/v1', domain: 'Security & OAuth2', summary: 'Revokes/invalidates an active OAuth 2.0 Bearer access token.' },
  { operation: 'token/jwt/generate', title: 'Generate CC Token with JWT v1', version: 'security/v1', namespace: 'fv_emea/security/v1', domain: 'Security & OAuth2' },

  // C. Core FirstVision EMEA APIs — Version 4 (1)
  { operation: 'transactionInquiry', title: 'Transaction Inquiry v4', version: 'v4', namespace: 'fv_emea/v4', domain: 'Transactions & Authorisations' },

  // D. Core FirstVision EMEA APIs — Version 3 (5)
  { operation: 'accountDetailInquiry', title: 'Account Detail Inquiry v3', version: 'v3', namespace: 'fv_emea/v3', domain: 'Accounts, Limits & Plans' },
  { operation: 'cardholderDemographicList', title: 'Cardholder Demographic List v3', version: 'v3', namespace: 'fv_emea/v3', domain: 'Customer & Relationships', summary: 'Retrieves demographic records for cardholders linked to an account or customer relationship.' },
  { operation: 'delinquencyAdjustmentsInquiry', title: 'Delinquency Adjustments Inquiry v3', version: 'v3', namespace: 'fv_emea/v3', domain: 'Statements, Letters & Collections', summary: 'Inquires delinquency buckets, cycle aging counters, and historical delinquency adjustments.' },
  { operation: 'insuranceInquiry', title: 'Insurance Inquiry v3', version: 'v3', namespace: 'fv_emea/v3', domain: 'Loans, Instalments & Insurance', summary: 'Retrieves payment protection / card insurance policy enrolment, status, and coverage details.' },
  { operation: 'relationshipInquiry', title: 'Relationship Inquiry v3', version: 'v3', namespace: 'fv_emea/v3', domain: 'Customer & Relationships', summary: 'Retrieves relationship-level hierarchy linking customers, legal entities, and grouped accounts.' },

  // E. Core FirstVision EMEA APIs — Version 2 (40)
  { operation: 'accountPlanInquiry', title: 'Account Plan Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Accounts, Limits & Plans', summary: 'Retrieves detailed Plan Segment data (5-digit plan number, record number, interest rates, plan balance, billed-not-paid).' },
  { operation: 'accountPlanList', title: 'Account Plan List v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Accounts, Limits & Plans', summary: 'Lists all active and historical Plan Segments associated with an account.' },
  { operation: 'accountsListByRelationship', title: 'Accounts List By Relationship v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Customer & Relationships', summary: 'Lists all accounts aggregated under a shared relationship number.' },
  { operation: 'accountUserFieldsUpdate', title: 'Account User Fields Update v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Accounts, Limits & Plans', summary: 'Updates bank-defined custom user fields on the Account Base Segment.' },
  { operation: 'addressHistoryInquiry', title: 'Address History Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Customer & Relationships', summary: 'Retrieves historical postal address changes for a customer.' },
  { operation: 'annualStatementInquiry', title: 'Annual Statement Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Retrieves annual summary statement totals (fees, interest, payments, purchases).' },
  { operation: 'authorisationReversalandRequest', title: 'Authorisation Reversal and Request v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Transactions & Authorisations', summary: 'Submits or reverses a real-time card authorisation hold against an account.' },
  { operation: 'authorisationsInquiry', title: 'Authorisations Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Transactions & Authorisations', summary: 'Retrieves authorisation attempts, approvals, declines, and auth codes for an account/card.' },
  { operation: 'cardsListByAccount', title: 'Cards List By Account v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Cards, Issuance & Wallets', summary: 'Retrieves up to 20 primary and supplementary cards issued under an account.' },
  { operation: 'cardsListByCard', title: 'Cards List By Card v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Cards, Issuance & Wallets', summary: 'Given a single card number, lists sibling/associated cards on the same account.' },
  { operation: 'creditLimitDriverInquiry', title: 'Credit Limit Driver Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Accounts, Limits & Plans', summary: 'Retrieves credit limit eligibility drivers, TRIAD rules, and limit increase history.' },
  { operation: 'customerDataUpdate', title: 'Customer Data Update v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Customer & Relationships', summary: 'Updates customer demographics, contact preferences, and customer-level user fields.' },
  { operation: 'customerNumberUpdate', title: 'Customer Number Update v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Customer & Relationships', summary: 'Reassigns or updates the customer identifier reference linked to a record.' },
  { operation: 'directDebitInquiry', title: 'Direct Debit Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Payments & Direct Debit', summary: 'Retrieves Direct Debit / ACH mandate, bank account, and collection option details.' },
  { operation: 'directDebitUpdate', title: 'Direct Debit Update v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Payments & Direct Debit', summary: 'Creates or updates Direct Debit mandate bank details and payment percentage/amount.' },
  { operation: 'enterpriseLetterRequest', title: 'Enterprise Letter Request v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Triggers enterprise correspondence / regulatory letter generation.' },
  { operation: 'eppTransactionPlanAdd', title: 'EPP Transaction Plan Add v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Loans, Instalments & Insurance', summary: 'Converts a posted transaction into an Equal Payment Plan (EPP) instalment segment.' },
  { operation: 'extendedLookupInquiry', title: 'Extended Lookup Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Performs extended reference/parameter table lookups across VisionPLUS tables.' },
  { operation: 'fppQuoteGeneration', title: 'FPP Quote Generation v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Loans, Instalments & Insurance', summary: 'Calculates Fixed Payment Plan (FPP) instalment quotes, APR, fees, and monthly payment schedule.' },
  { operation: 'letterRequest', title: 'Letter Request v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Requests generation of a customer/account letter template.' },
  { operation: 'lettersHistory', title: 'Letters History v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Lists previously generated letters and dispatch dates for an account.' },
  { operation: 'loanPlanAdd', title: 'Loan Plan Add v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Loans, Instalments & Insurance', summary: 'Creates a new structured loan Plan Segment under a FirstVision account.' },
  { operation: 'lostStolenUpdate', title: 'Lost Stolen Update v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Cards, Issuance & Wallets', summary: 'Reports a card as lost, stolen, or fraudulent, applying block codes and triggering re-issuance.' },
  { operation: 'loyaltyAccountInquiry', title: 'Loyalty Account Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Loyalty, Offers & Benefits', summary: 'Retrieves loyalty scheme enrolment, points balances, and LMS cross-reference.' },
  { operation: 'loyaltyCrossReferenceInquiry', title: 'Loyalty Cross Reference Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Loyalty, Offers & Benefits', summary: 'Maps between VisionPLUS account/card numbers and external Loyalty Management System (LMS) IDs.' },
  { operation: 'loyaltyRedemption', title: 'Loyalty Redemption v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Loyalty, Offers & Benefits', summary: 'Redeems loyalty points for statement credits, vouchers, merchandise, or partner rewards.' },
  { operation: 'loyaltySchemeList', title: 'Loyalty Scheme List v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Loyalty, Offers & Benefits', summary: 'Lists loyalty programs and schemes configured for the issuer/org.' },
  { operation: 'memoInquiry', title: 'Memo Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Retrieves account servicing memos and agent/system notes.' },
  { operation: 'merchantProductAdd', title: 'Merchant Product Add v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Registers a merchant product definition for retail/private-label processing.' },
  { operation: 'merchantTerminalUpdate', title: 'Merchant Terminal Update v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Updates merchant terminal parameters for acquiring/private-label setups.' },
  { operation: 'outstandingAuthorisationInquiry', title: 'Outstanding Authorisation Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Transactions & Authorisations', summary: 'Lists pending/unsettled card authorisations impacting available credit.' },
  { operation: 'paymentHistoryInquiry', title: 'Payment History Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Payments & Direct Debit', summary: 'Retrieves historical payments posted to the account.' },
  { operation: 'pinValidation', title: 'PIN Validation v2', version: 'v2', namespace: 'fv_emea/v2', domain: '3DS, Fraud & PIN/CVV2', summary: 'Validates a cardholder PIN block against the issuer PIN verification service.' },
  { operation: 'planLevelMonthlyInterestInquiry', title: 'Plan Level Monthly Interest Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Accounts, Limits & Plans', summary: 'Returns monthly accrued and billed interest broken down per Plan Segment.' },
  { operation: 'realTimePaymentWithMemo', title: 'Real Time Payment With Memo v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Payments & Direct Debit', summary: 'Posts a real-time payment to an account alongside an audit memo note.' },
  { operation: 'relationshipNumberUpdate', title: 'Relationship Number Update v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Customer & Relationships', summary: 'Updates or links a customer/account to a different Relationship Number.' },
  { operation: 'statementDateInquiry', title: 'Statement Date Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Lists available statement dates and billing cycle cutoffs for an account.' },
  { operation: 'statementPlanList', title: 'Statement Plan List v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Lists Plan Segment snapshots as of a specific statement date.' },
  { operation: 'statementReprintUpdate', title: 'Statement Reprint Update v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Queues a duplicate/reprint of a historical monthly statement.' },
  { operation: 'statementSummaryInquiry', title: 'Statement Summary Inquiry v2', version: 'v2', namespace: 'fv_emea/v2', domain: 'Statements, Letters & Collections', summary: 'Retrieves opening balance, closing balance, payments, fees, and minimum due for a statement.' },

  // F1. 3DS, Fraud, Risk, Disputes & Security / PIN / CVV2 / Tokens (35)
  { operation: '_3dsAuthenticationInquiry', title: 'ThreeDS Authentication Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: '_3dsAuthenticationInquiryPostOtp', title: 'ThreeDS Authentication Inquiry Post OTP v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: '_3dsAuthenticationUpdate', title: 'ThreeDS Authentication Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'acsCardInquiry', title: 'ACS Card Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'atmPinsetandReset', title: 'ATM Pinset and Reset v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'cardIdToPanDecrypt', title: 'Card Id To PAN Decrypt v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'customFrdRules', title: 'Custom Frd Rules v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'cvv2Inquiry', title: 'CVV2 Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'encryptedCardInquiry', title: 'Encrypted Card Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'encryptedCvv2Inquiry', title: 'Encrypted CVV2 Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'encryptedEpinInquiry', title: 'Encrypted Epin Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'encryptedPinInquiry', title: 'Encrypted Pin Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'encryptedPinUpdate', title: 'Encrypted Pin Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'encryptedPinValidation', title: 'Encrypted Pin Validation v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'falconNotify', title: 'Falcon Notify v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'fraudBlockCodeInquiry', title: 'Fraud Block Code Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'fraudCardTransfer', title: 'Fraud Card Transfer v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'fraudMonitorFlagUpdate', title: 'Fraud Monitor Flag Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'fraudTransactionService', title: 'Fraud Transaction Service v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'fraudTransactionTransferUpdate', title: 'Fraud Transaction Transfer Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'jocataTaskResponseProcessing', title: 'Jocata Task Response Processing v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'memorableWordAdd', title: 'Memorable Word Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'memorableWordValidate', title: 'Memorable Word Validate v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'otpRequestAndVerification', title: 'OTP Request And Verification v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'payerAuthenticationSetup', title: 'Payer Authentication Setup v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'pekDynamicKeyExchange', title: 'PEK Dynamic Key Exchange v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'pinBlockChange', title: 'PIN Block Change v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'pinBlockInquiry', title: 'PIN Block Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'pinBlockUpdate', title: 'PIN Block Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'pinReminder', title: 'PIN Reminder v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'pinValidation', title: 'PIN Validation v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'tokenLifeCycleManagement', title: 'Token Life Cycle Management v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'userSecureSignon', title: 'User Secure Signon v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'validateCvv2', title: 'Validate CVV2 v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },
  { operation: 'validateEpin', title: 'Validate Epin v1', version: 'v1', namespace: 'fv_emea/v1', domain: '3DS, Fraud & PIN/CVV2' },

  // F2. Accounts, Limits, Balances, Plans, Pricing & Status (44)
  { operation: 'accountBlockCodeUpdate', title: 'Account Block Code Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountCardListInquiry', title: 'Account Card List Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountClose', title: 'Account Close v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountCustomFieldsUpdate', title: 'Account Custom Fields Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountDisabilityIndicatorUpdate', title: 'Account Disability Indicator Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountOverview', title: 'Account Overview v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountPaydownQuoteService', title: 'Account Paydown Quote Service v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountPlanUpdate', title: 'Account Plan Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountRateDisclosureInquiry', title: 'Account Rate Disclosure Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountsByRelationshipInquiry', title: 'Accounts By Relationship Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountScoresInquiry', title: 'Account Scores Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountTransfer', title: 'Account Transfer v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'accountWalletUpdate', title: 'Account Wallet Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'availableBalanceAdjustment', title: 'Available Balance Adjustment v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'balanceTransferInquiry', title: 'Balance Transfer Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'balanceUpdate', title: 'Balance Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'billingCycleDetermination', title: 'Billing Cycle Determination v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'billingCycleUpdate', title: 'Billing Cycle Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'closingEndBalanceInquiry', title: 'Closing End Balance Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'creditLimitOfferAcceptUpdate', title: 'Credit Limit Offer Accept Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'creditLimitUpdate', title: 'Credit Limit Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'crossWalletTransfer', title: 'Cross Wallet Transfer v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'debitCardAvailableBalanceUpdate', title: 'Debit Card Available Balance Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'delinquencyAdjustmentUpdate', title: 'Delinquency Adjustment Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'interestRateExpiryInquiry', title: 'Interest Rate Expiry Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'masterControlAccountAdd', title: 'Master Control Account Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'masterControlAccountInquiry', title: 'Master Control Account Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'masterControlAccountUpdate', title: 'Master Control Account Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'optInCreditLimitUpdates', title: 'Opt In Credit Limit Updates v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'planSettlementQuoteUpdate', title: 'Plan Settlement Quote Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'planTransfer', title: 'Plan Transfer v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'planViewerInquiry', title: 'Plan Viewer Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'pricingControlUpdate', title: 'Pricing Control Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'productBlockCodeList', title: 'Product Block Code List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'prodXfrStatAlert', title: 'Prod Xfr Stat Alert v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'settlementQuoteInquiry', title: 'Settlement Quote Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'settlementQuoteUpdate', title: 'Settlement Quote Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'statusCodeDataInquiry', title: 'Status Code Data Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'statusCodeDataUpdate', title: 'Status Code Data Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'temporaryCreditLimitUpdate', title: 'Temporary Credit Limit Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'triadCrlimOffer', title: 'Triad Crlim Offer v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'triadDecisionInquiry', title: 'TRIAD Decision Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'updateDisabilityIndicator', title: 'Update Disability Indicator v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },
  { operation: 'waiveFeesandInterestUpdate', title: 'Waive Fees and Interest Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Accounts, Limits & Plans' },

  // F3. Cards, Issuance, Controls, Lost/Stolen & Wallets (37)
  { operation: 'agregatorCardEnrollment', title: 'Agregator Card Enrollment v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'businessTravelCardInquiry', title: 'Business Travel Card Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardActionUpdate', title: 'Card Action Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardActivation', title: 'Card Activation v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardAdd', title: 'Card Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardAntiReferralUpdate', title: 'Card Anti Referral Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardBlockCodeUpdate', title: 'Card Block Code Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardControlInquiry', title: 'Card Control Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardControlUpdate', title: 'Card Control Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardDeliveryStatusInquiry', title: 'Card Delivery Status Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardInquiry', title: 'Card Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardInquiryByMobile', title: 'Card Inquiry By Mobile v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardLostAndStolenService', title: 'Card Lost And Stolen Service v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardRegistrationInquiry', title: 'Card Registration Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardReplacement', title: 'Card Replacement v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardTransferInquiry', title: 'Card Transfer Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardTransferUpdate', title: 'Card Transfer Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'cardUpdate', title: 'Card Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'clientAgregatorList', title: 'Client Agregator List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'countryControlInquiry', title: 'Country Control Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'countryControlUpdate', title: 'Country Control Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'embosserStatisticsUpdate', title: 'Embosser Statistics Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'globalCardActivation', title: 'Global Card Activation v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'imageCardInquiry', title: 'Image Card Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'instantIssuance', title: 'Instant Issuance v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'instantIssuanceRestart', title: 'Instant Issuance Restart v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'instantIssuanceStatusUpdate', title: 'Instant Issuance Status Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'lostStolenUpdateForLowPriorityBlockCode', title: 'Lost Stolen Update For Low Priority Block Code v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'multiWalletInquiry', title: 'Multi Wallet Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'multiWalletPrepaidTransactionDetailInquiry', title: 'Multi Wallet Prepaid Transaction Detail Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'notifyCardOperation', title: 'Notify Card Operation v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'showCardList', title: 'Show Card List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'thirdPartyCardRefIdAdd', title: 'Third Party Card Ref Id Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'thirdPartyCardRefIdUpdate', title: 'Third Party Card Ref Id Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'walletPriorityOrderUpdate', title: 'Wallet Priority Order Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'walletRedemption', title: 'Wallet Redemption v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },
  { operation: 'walletTokenInquiry', title: 'Wallet Token Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Cards, Issuance & Wallets' },

  // F4. Customers, Onboarding, Relationships, Legal Entities & Corporate (43)
  { operation: 'addressListInquiry', title: 'Address List Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'associatedPartiesInquiry', title: 'Associated Parties Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'associatedPartiesUpdate', title: 'Associated Parties Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'behaviouralHistoryInquiry', title: 'Behavioural History Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'companyOverview', title: 'Company Overview v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'companyRelationshipInquiry', title: 'Company Relationship Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'corporateOnboardDriver', title: 'Corporate Onboard Driver v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'custAddRelLeLink', title: 'Cust Add Rel LE Link v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'custAddUpdateRelLeLink', title: 'Cust Add Update Rel LE Link v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerAccountCardAdd', title: 'Customer Account Card Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerAccountsAndCardsList', title: 'Customer Accounts And Cards List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerAccountsList', title: 'Customer Accounts List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerAdd', title: 'Customer Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerAssociationInquiry', title: 'Customer Association Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerAttemptsInquiry', title: 'Customer Attempts Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerCardSummaryInquiry', title: 'Customer Card Summary Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerDataUpdateExternal', title: 'Customer Data Update External v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerDemographicInquiry', title: 'Customer Demographic Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerFeedback', title: 'Customer Feedback v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerIdSearch', title: 'Customer Id Search v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerPhoneUpdate', title: 'Customer Phone Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerRelationshipLeLink', title: 'Customer Relationship LE Link v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerRiskInfo', title: 'Customer Risk Info v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerUrnXrefUpd', title: 'Customer Urn Xref Upd v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'customerVerification', title: 'Customer Verification v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'legalEntityCustUpdate', title: 'Legal Entity Cust Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'legalEntityInquiry', title: 'Legal Entity Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'legalEntitySummary', title: 'Legal Entity Summary v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'legalEntityUpdate', title: 'Legal Entity Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'leRelationshipAssocInquiry', title: 'Le Relationship Assoc Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'marketingPreferencesUpdate', title: 'Marketing Preferences Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'mobileNumberChangeInquiry', title: 'Mobile Number Change Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'relationshipAdd', title: 'Relationship Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'relationshipBillingCycleUpdate', title: 'Relationship Billing Cycle Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'relationshipCreditLimitUpdate', title: 'Relationship Credit Limit Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'relationshipNumberUpdate', title: 'Relationship Number Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'relationshipRecordUpdate', title: 'Relationship Record Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'relationshiptoAccountInquiry', title: 'Relationship to Account Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'relationshipUpdate', title: 'Relationship Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'uniqueLocateInquiry', title: 'Unique Locate Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'userIdAdd', title: 'User Id Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'userListInquiry', title: 'User List Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },
  { operation: 'vulnerabilityInformationCapture', title: 'Vulnerability Information Capture v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Customer & Relationships' },

  // F5. Payments, Direct Debit, Monetary & Transactions / Authorizations (37)
  { operation: 'asmHistoryUpdate', title: 'ASM History Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'asmMonetaryActionCodeUpdate', title: 'ASM Monetary Action Code Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'authorizationPaymentReversalRequest', title: 'Authorization Payment Reversal Request v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'billerTraceIdInquiry', title: 'Biller Trace Id Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'ddUpdate', title: 'DD Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'directCreditUpdate', title: 'Direct Credit Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'directDebitInquiry', title: 'Direct Debit Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'enrichedAuthorisationsList', title: 'Enriched Authorisations List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'enrichedTransactionDetails', title: 'Enriched Transaction Details v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'enrichedTransactionsList', title: 'Enriched Transactions List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'fasterPayment', title: 'Faster Payment v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'ibsDirectDebitUpdate', title: 'IBS Direct Debit Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'instantCreditFlagUpdate', title: 'Instant Credit Flag Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'itsFirstpresentmentAmexInquiry', title: 'ITS First presentment Amex Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'monetaryAction', title: 'Monetary Action v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'moveFunds', title: 'Move Funds v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'nonMonetaryActionUpdate', title: 'Non Monetary Action Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'paymentDueEstimation', title: 'Payment Due Estimation v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'paymentHoliday', title: 'Payment Holiday v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'paymentRefund', title: 'Payment Refund v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'paymentRequest', title: 'Payment Request v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'paymentSettings', title: 'Payment Settings v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'pddBankValidationService', title: 'PDD Bank Validation Service v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'pendingPaymentDelete', title: 'Cancel Pending Payment v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'pendingPaymentList', title: 'Pending Payment List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'processedPaymentsList', title: 'Processed Payments List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'processedTransactionBatchBalancingUpdate', title: 'Processed Transaction Batch Balancing Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'processedTransactionBatchHeaderInquiry', title: 'Processed Transaction Batch Header Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'processedTransactionRejectInquiry', title: 'Processed Transaction Reject Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'processedTransactionRejectUpdate', title: 'Processed Transaction Reject Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'processPayment', title: 'Process Payment v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'realTimePayment', title: 'Real Time Payment v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'reoccuringPaymentDelete', title: 'Reoccuring Payment Delete v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'reoccuringPaymentList', title: 'Reoccuring Payments List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'retailBankingTransactionService', title: 'Retail Banking Transaction Service v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Transactions & Authorisations' },
  { operation: 'storedPayingCardDelete', title: 'Stored Paying Card Delete v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },
  { operation: 'storedPayingCardUpdate', title: 'Stored Paying Card Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Payments & Direct Debit' },

  // F6. Instalments, Loans, EPP, FPP, FRP & Insurance (21)
  { operation: 'eppCancel', title: 'EPP Cancel v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'eppEligiblePlansInquiry', title: 'EPP Eligible Plans Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'eppLoanScheduleInquiry', title: 'EPP Loan Schedule Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'eppTransactionPlanAdd', title: 'EPP Transaction Plan Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'eppValidation', title: 'EPP Validation v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'fppAdd', title: 'FPP Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'fppBookingQuote', title: 'FPP Booking Quote v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'fppReinstatementService', title: 'FPP Reinstatement Service v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'frpCancellation', title: 'FRP Cancellation v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'frpEnrollment', title: 'FRP Enrollment v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'instalmentPlanAdd', title: 'Instalment Plan Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'instalmentPlanConversionUpdate', title: 'Instalment Plan Conversion Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'instalmentPlanInquiry', title: 'Instalment Plan Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'instalmentPlanUpdate', title: 'Instalment Plan Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'instalmentSimulate', title: 'Instalment Simulate v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'instalmentTransactionConversionUpdate', title: 'Instalment Transaction Conversion Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'insuranceAdd', title: 'Insurance Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'insuranceStatusUpdate', title: 'Insurance Status Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'loanPlanInquiry', title: 'Loan Plan Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'loanScheduleInquiry', title: 'Loan Schedule Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },
  { operation: 'upitoEppBookingDriver', title: 'UPI to EPP Booking Driver v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loans, Instalments & Insurance' },

  // F7. Loyalty, Benefits, Offers, Lounge & Referrals (34)
  { operation: 'benefitEnrolmentInquiry', title: 'Benefit Enrolment Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'benefitPartnerEnrolment', title: 'Benefit Partner Enrolment v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'benefitPartnerInquiry', title: 'Benefit Partner Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'bookOffer', title: 'Book Offer v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loungeEligibilityInquiry', title: 'Lounge Eligibility Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyBlockCodeUpdate', title: 'Loyalty Block Code Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyCardEarnPointsInquiry', title: 'Loyalty Card Earn Points Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyDemographicAdd', title: 'Loyalty Demographic Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyDemographicInquiry', title: 'Loyalty Demographic Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyDemographicStatusUpdate', title: 'Loyalty Demographic Status Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyMemberDetailsInquiry', title: 'Loyalty Member Details Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyPointsAdd', title: 'Loyalty Points Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyPointsAdjustments', title: 'Loyalty Points Adjustments v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyPointsDisbursementDataUpdate', title: 'Loyalty Points Disbursement Data Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyPointsInquiry', title: 'Loyalty Points Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyPointsTransactionInquiry', title: 'Loyalty Points Transaction Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyPromoPlanInquiry', title: 'Loyalty Promo Plan Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyRedemption', title: 'Loyalty Redemption v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyRedemptionInquiry', title: 'Loyalty Redemption Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyRewardItemInquiry', title: 'Loyalty Reward Item Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltyStatementSettingsUpdate', title: 'Loyalty Statement Settings Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'loyaltySummary', title: 'Loyalty Summary v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerAccountEnrolmentInquiry', title: 'Offer Account Enrolment Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerAdd', title: 'Offer Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerCodeInquiry', title: 'Offer Code Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerDefinitionInquiry', title: 'Offer Definition Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerEnrolmentActionUpdate', title: 'Offer Enrolment Action Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerEnrolmentAdd', title: 'Offer Enrolment Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerEnrolmentInquiry', title: 'Offer Enrolment Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerInquiry', title: 'Offer Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerPlcmntDisplay', title: 'Offer Plcmnt Display v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'offerPlcmntUpd', title: 'Offer Plcmnt Upd v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'referralSetupInquiry', title: 'Referral Setup Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },
  { operation: 'referrerAccountInquiry', title: 'Referrer Account Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Loyalty, Offers & Benefits' },

  // F8. Collections, Cases, Memos, Letters, Statements, Alerts & Misc (46)
  { operation: 'bulkMemoAdd', title: 'Bulk Memo Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'caseClosureUpdate', title: 'Case Closure Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'caseIdUpdate', title: 'Case Id Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsAccountAdd', title: 'Collections Account Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsAccountInquiry', title: 'Collections Account Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsAccountSatisfactionUpdate', title: 'Collections Account Satisfaction Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsActiveHistoryInquiry', title: 'Collections Active History Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsClassificationUpdate', title: 'Collections Classification Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsCollectorReassignment', title: 'Collections Collector Reassignment v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsLetterRequest', title: 'Collections Letter Request v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsMaintenance', title: 'Collections Maintenance v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsMemoAdd', title: 'Collections Memo Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsNotesHistoryInquiry', title: 'Collections Notes History Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'collectionsPromiseToPayAdd', title: 'Collections Promise To Pay Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'currencyRateTableInquiry', title: 'Currency Rate Table Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'dateRangeInquiry', title: 'Date Range Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'dialerExclusionFlagUpdate', title: 'Dialer Exclusion Flag Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'digitalAlertRequestNotify', title: 'Digital Alert Request Notify v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'downloadLetterDoc', title: 'Download Letter Doc v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'externalDetailsService', title: 'External Details Service v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'fcEnrollRelationshipInquiry', title: 'Fc Enroll Relationship Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'fcEnrollRelationshipUpd', title: 'Fc Enroll Relationship Upd v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'interactionIdAdd', title: 'Interaction Id Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'letterDocumentUrl', title: 'Letter Document URL v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'letterList', title: 'Letters Pdf List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'letterPdfDocsList', title: 'Letter Pdf Docs List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'memoAdd', title: 'Memo Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'merchantLookupInquiry', title: 'Merchant Lookup Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'merchantProductAdd', title: 'Merchant Product Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'merchantStoreTerminalProductAdd', title: 'Merchant Store Terminal Product Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'orderHistoryInquiry', title: 'Order History Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'realTimeAlertReq', title: 'Real Time Alert Req v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'returnedMailInquiry', title: 'Returned Mail Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'returnedMailUpdate', title: 'Returned Mail Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'spendTrackerInquiry', title: 'Spend Tracker Inquiry v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'statementHoldUpdate', title: 'Statement Hold Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'statementOptionsUpdate', title: 'Statement Options Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'statementPdf', title: 'Statement Pdf v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'statementPdfDocs', title: 'Statement Pdf Docs v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'statementPdfList', title: 'Statement Pdf List v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'statementPdfUrl', title: 'Statement Pdf Url v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'terminalAdd', title: 'Terminal Add v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'thirdPartyQcNotifyUpdate', title: 'Third Party Qc Notify Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'thirdPartyR42NotifyUpdate', title: 'Third Party R42 Notify Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'transcriptUpdate', title: 'Transcript Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
  { operation: 'travelItineraryUpdate', title: 'Travel Itinerary Update v1', version: 'v1', namespace: 'fv_emea/v1', domain: 'Statements, Letters & Collections' },
];

function inferActionType(title: string, op: string): ApiEndpoint['actionType'] {
  const s = `${title} ${op}`.toLowerCase();
  if (s.includes('token') || s.includes('signon') || s.includes('keyexchange')) return 'Security';
  if (s.includes('notify') || s.includes('alert')) return 'Notification';
  if (s.includes('delete') || s.includes('cancel')) return 'Delete';
  if (s.includes('add') || s.includes('create') || s.includes('register') || s.includes('issuance') || s.includes('enrollment') || s.includes('enrolment') || s.includes('book') || s.includes('quote') || s.includes('simulate')) return 'Create';
  if (s.includes('update') || s.includes('set') || s.includes('reset') || s.includes('change') || s.includes('close') || s.includes('transfer') || s.includes('payment') || s.includes('redemption') || s.includes('activation') || s.includes('replacement') || s.includes('waive') || s.includes('adjust') || s.includes('validate') || s.includes('reversal') || s.includes('reassignment')) return 'Update';
  return 'Inquiry';
}

function buildDefaultSummary(entry: RawApiEntry): string {
  if (entry.summary) return entry.summary;
  const action = inferActionType(entry.title, entry.operation);
  const verb =
    action === 'Inquiry'
      ? 'Retrieves and inspects'
      : action === 'Create'
      ? 'Creates or initiates'
      : action === 'Delete'
      ? 'Cancels or removes'
      : action === 'Notification'
      ? 'Dispatches or processes notification for'
      : action === 'Security'
      ? 'Executes security/auth operation for'
      : 'Updates or executes workflow action for';
  return `${verb} ${entry.title.replace(/\s+v\d+$/i, '')} in VisionPLUS FirstVision-EMEA (${entry.domain}).`;
}

function buildDomainTemplateFields(entry: RawApiEntry): {
  req: SchemaField[];
  res: SchemaField[];
  plainEnglish: string;
} {
  const op = entry.operation.toLowerCase();
  const commonFields: SchemaField[] = [
    {
      name: 'common.clientNumber',
      location: 'body',
      type: 'string',
      required: false,
      example: '10000',
      description: 'Optional FirstVision client number.',
    },
    {
      name: 'common.org',
      location: 'body',
      type: 'string',
      required: false,
      example: '100',
      description: 'Optional VisionPLUS organization identifier.',
    },
  ];

  // Determine likely primary key based on domain/operation name
  const usesCard =
    op.includes('card') ||
    op.includes('pin') ||
    op.includes('cvv') ||
    op.includes('3ds') ||
    op.includes('loststolen') ||
    op.includes('acs') ||
    op.includes('embosser') ||
    op.includes('wallet') ||
    op.includes('issuance');
  const usesCustomer =
    (op.includes('customer') || op.includes('demographic') || op.includes('address') || op.includes('associatedparties') || op.includes('legalentity')) &&
    !op.includes('account');
  const usesRelationship = op.includes('relationship') || op.includes('company');
  const usesLoyalty = op.includes('loyalty') || op.includes('offer') || op.includes('lounge') || op.includes('benefit');

  const keyField: SchemaField = usesCard
    ? {
        name: 'cardNbr',
        location: 'body',
        type: 'string',
        required: true,
        maxLength: 19,
        example: '4539000011228821',
        description: 'Card/Embosser PAN or tokenized card reference (domain template — import OpenAPI ZIP for exact field schema).',
      }
    : usesCustomer
    ? {
        name: 'customerNumber',
        location: 'body',
        type: 'string',
        required: true,
        maxLength: 19,
        example: 'CUST-8840192',
        description: 'Unique Customer Number identifier (domain template — import OpenAPI ZIP for exact field schema).',
      }
    : usesRelationship
    ? {
        name: 'relationshipNbr',
        location: 'body',
        type: 'string',
        required: true,
        example: 'REL-99210',
        description: 'FirstVision Relationship identifier (domain template — import OpenAPI ZIP for exact field schema).',
      }
    : {
        name: 'account',
        location: 'body',
        type: 'string',
        required: true,
        maxLength: 19,
        example: '4539000011228821',
        description: 'Account or Embosser number (domain template — import OpenAPI ZIP for exact field schema).',
      };

  const extraFields: SchemaField[] = [];
  if (op.includes('date') || op.includes('history') || op.includes('statement') || op.includes('travel') || op.includes('holiday')) {
    extraFields.push({
      name: 'effectiveDate',
      location: 'body',
      type: 'string',
      required: false,
      format: 'YYYYMMDD',
      example: '20261127',
      description: 'Gregorian BasicISO date (YYYYMMDD).',
    });
  }
  if (op.includes('limit') || op.includes('payment') || op.includes('balance') || op.includes('quote') || op.includes('instalment') || op.includes('epp') || op.includes('fpp') || op.includes('monetary')) {
    extraFields.push({
      name: 'amount',
      location: 'body',
      type: 'string',
      required: op.includes('payment') || op.includes('limitupdate'),
      format: 'minor-units (currNod)',
      example: '50000',
      description: 'Amount in minor units without decimal point (e.g., 50000 with currNod=2 equals 500.00).',
    });
  }
  if (op.includes('blockcode')) {
    extraFields.push({
      name: 'blkCd',
      location: 'body',
      type: 'string',
      required: true,
      maxLength: 1,
      example: 'F',
      description: '1-character FirstVision block code.',
    });
  }
  if (usesLoyalty) {
    extraFields.push({
      name: 'lmsAcctNbr',
      location: 'body',
      type: 'string',
      required: false,
      example: 'LMS-7741902',
      description: 'Loyalty Management System account reference.',
    });
  }

  const req: SchemaField[] = [keyField, ...extraFields, ...commonFields];
  const res: SchemaField[] = [
    { name: 'status', location: 'response', type: 'string', required: true, description: 'FirstVision processing status code (00 / SUCCESS).' },
    { name: 'currencyCode', location: 'response', type: 'string', required: false, description: 'ISO currency code (e.g. GBP, EUR).' },
    { name: 'currencyNod', location: 'response', type: 'string', required: false, description: 'Decimal places indicator for monetary values.' },
  ];

  const cleanTitle = entry.title.replace(/\s+v\d+$/i, '');
  const plainEnglish = `Part of the ${entry.domain} capability in FirstVision-EMEA. "${cleanTitle}" runs on VisionPLUS® via ${entry.namespace}/${entry.operation}. Import the Fiserv OpenAPI ZIP at the top of the app to inspect every exact property-level validation rule.`;

  return { req, res, plainEnglish };
}

export const ALL_APIS: ApiEndpoint[] = RAW_ENTRIES.map((entry) => {
  const path = `/${entry.namespace}/${entry.operation}`;
  const id = `${entry.namespace.replace(/\//g, '-')}-${entry.operation.replace(/\//g, '-')}`;
  const verified = PORTAL_VERIFIED_ENDPOINTS[id];
  const templated = buildDomainTemplateFields(entry);
  const isCbes = entry.namespace.includes('cbes');

  const actionType = inferActionType(entry.title, entry.operation);

  return {
    id,
    title: entry.title,
    operation: entry.operation,
    version: entry.version,
    namespace: entry.namespace,
    method: 'POST',
    path,
    domain: entry.domain,
    actionType,
    summary: verified?.summary || buildDefaultSummary(entry),
    plainEnglish: verified?.plainEnglish || templated.plainEnglish,
    tags: [isCbes ? 'CBES' : 'VisionPLUS', entry.version, entry.domain],
    schemaSource: verified?.schemaSource || 'domain-template',
    headers: verified?.headers || (isCbes ? CBES_HEADERS : STANDARD_FV_HEADERS),
    requestFields: verified?.requestFields || templated.req,
    responseFields: verified?.responseFields || templated.res,
    statusCodes: STANDARD_STATUS_CODES,
    mainframeImpact: buildMainframeImpact(entry.operation, entry.title, entry.domain, actionType),
  };
});

export const API_DOMAINS: ApiDomain[] = [
  'Security & OAuth2',
  'Customer & Relationships',
  'Accounts, Limits & Plans',
  'Cards, Issuance & Wallets',
  'CBES Card Controls',
  'Transactions & Authorisations',
  'Payments & Direct Debit',
  'Loans, Instalments & Insurance',
  'Loyalty, Offers & Benefits',
  'Statements, Letters & Collections',
  '3DS, Fraud & PIN/CVV2',
];
