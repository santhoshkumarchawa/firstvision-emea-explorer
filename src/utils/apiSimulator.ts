import { AccountRecord, ApiEndpoint } from '../types/firstvision';

export interface SimulatedApiResponse {
  httpStatus: number;
  latencyMs: number;
  payload: Record<string, any>;
}

export function simulateApiCall(
  api: ApiEndpoint,
  formValues: Record<string, string>,
  activeAccount: AccountRecord
): SimulatedApiResponse {
  // 1. Validate required body fields (producing authentic FirstVision 453 validation errors)
  for (const field of api.requestFields) {
    const val = (formValues[field.name] ?? '').trim();
    if (field.required && !val) {
      return {
        httpStatus: 453,
        latencyMs: 38,
        payload: {
          errorCode: '453',
          errorMessage: `${field.name} field is required`,
          field: field.name,
          endpoint: api.path,
        },
      };
    }
    if (val && field.maxLength && val.length > field.maxLength) {
      return {
        httpStatus: 453,
        latencyMs: 34,
        payload: {
          errorCode: '453',
          errorMessage: `Length of field ${field.name} should not exceed ${field.maxLength} byte(s)`,
          field: field.name,
        },
      };
    }
    if (val && field.format === 'YYYYMMDD' && !/^\d{8}$/.test(val)) {
      return {
        httpStatus: 453,
        latencyMs: 31,
        payload: {
          errorCode: '453',
          errorMessage: `Invalid date in field ${field.name}. Expected BasicISO Date - YYYYMMDD format`,
          field: field.name,
        },
      };
    }
  }

  // 2. Endpoint-specific realistic responses backed by live activeAccount state
  const op = api.operation;

  if (op === 'token/jwt/generate') {
    return {
      httpStatus: 200,
      latencyMs: 64,
      payload: {
        access_token: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.emea_firstvision_demo_token',
        token_type: 'Bearer',
        expires_in: 1799,
        scope: formValues.scope || 'emea_firstvision',
      },
    };
  }

  if (op === 'getCardList') {
    const bitmap = Number(formValues.cardDetailsBitmap || 47);
    return {
      httpStatus: 200,
      latencyMs: 88,
      payload: {
        subscriberReferenceId: formValues.subscriberReferenceId || `SUB-${activeAccount.customer.customerNumber}`,
        cardDetailsBitmap: bitmap,
        cards: activeAccount.cards.map((c) => ({
          cardReferenceId: c.cardReferenceId,
          cardNumberMasked: c.cardNbrMasked,
          embossedName: c.embossedName,
          status: c.blkCd ? `BLOCKED_${c.blkCd}` : 'ACTIVE',
          ...(bitmap & 32 ? { alertPolicy: { emailAlerts: activeAccount.customer.emailAlerts, smsAlerts: activeAccount.customer.smsAlerts } } : {}),
          ...(bitmap & 64 ? { controlPolicy: c.cbesControls } : {}),
        })),
      },
    };
  }

  if (op === 'accountOverview') {
    return {
      httpStatus: 200,
      latencyMs: 72,
      payload: {
        currNod: String(activeAccount.currencyNod),
        currCode: activeAccount.currencyCode,
        dualInd: formValues.dualInd || '0',
        account: activeAccount.account,
        logo: activeAccount.logo,
        dtCardExp: activeAccount.cards[0]?.dtCardExp || '0829',
        intSta: activeAccount.intSta,
        blkCd1: activeAccount.blkCd1,
        blkCd2: activeAccount.blkCd2,
        subSta: activeAccount.subSta,
        availCr: String(activeAccount.availCrMinor),
        currBal: String(activeAccount.currBalMinor),
        crlim: String(activeAccount.crlimMinor),
        pmtAmtDue: String(activeAccount.pmtAmtDueMinor),
        pmtPastDue: String(activeAccount.pmtPastDueMinor),
        pmtCycDue: String(activeAccount.pmtCycDueMinor),
        dtPmtDue: activeAccount.dtPmtDue,
        pmtLtAmt: String(activeAccount.pmtLtAmtMinor),
        dtLtPmt: activeAccount.dtLtPmt,
        dtOpen: activeAccount.dtOpen,
        dtLtStmt: activeAccount.dtLtStmt,
        ltStmtBal: String(activeAccount.ltStmtBalMinor),
        amtCtdCash: String(activeAccount.amtCtdCashMinor),
        achAmtPctFlg: activeAccount.directDebit.enabled ? 'M' : 'N',
        fiScrs: activeAccount.fiScrs,
      },
    };
  }

  if (op === 'accountDetailInquiry') {
    return {
      httpStatus: 200,
      latencyMs: 95,
      payload: {
        currencyNod: String(activeAccount.currencyNod),
        currencyCode: activeAccount.currencyCode,
        custSvcPhoneNbr: '+44 800 012 3456',
        collectionPhoneNbr: '+44 800 012 9988',
        activatePhoneNbr: '+44 800 012 1100',
        dualInd: '0',
        account: activeAccount.account,
        logo: activeAccount.logo,
        shortName: activeAccount.customer.shortName,
        customerNumber: activeAccount.customer.customerNumber,
        stateOfResid: activeAccount.customer.stateOfResid,
        acctType: activeAccount.acctType,
        intStatus: activeAccount.intSta,
        overlimitFlag: activeAccount.currBalMinor > activeAccount.crlimMinor ? 'Y' : 'N',
        currBal: String(activeAccount.currBalMinor),
        crlim: String(activeAccount.crlimMinor),
        availCr: String(activeAccount.availCrMinor),
        pmtAmtDue: String(activeAccount.pmtAmtDueMinor),
        dtPmtDue: activeAccount.dtPmtDue,
        planCount: activeAccount.plans.length,
      },
    };
  }

  if (op === 'transactionInquiry') {
    const keyword = (formValues.keyword || '').toLowerCase();
    const foreign = formValues.foreignUse;
    const filtered = activeAccount.transactions.filter((t) => {
      if (keyword && !t.description.toLowerCase().includes(keyword)) return false;
      if (foreign && t.foreignUse !== foreign) return false;
      return true;
    });
    return {
      httpStatus: 200,
      latencyMs: 84,
      payload: {
        moreInd: 'N',
        acctOrg: activeAccount.org,
        acctLogo: activeAccount.logo,
        currencyNod: String(activeAccount.currencyNod),
        currencyCode: activeAccount.currencyCode,
        nbrReturnedItems: filtered.length,
        transactionDataX: filtered.map((t) => ({
          acct: activeAccount.account,
          logo: activeAccount.logo,
          recNbr: t.recNbr,
          effDate: t.effDate,
          postDate: t.postDate,
          batchDate: t.batchDate,
          type: t.type,
          txnCode: t.txnCode,
          amt: String(t.amtMinor),
          authCode: t.authCode,
          plan: t.plan,
          planSeq: t.planSeq,
          description: t.description,
          pts: t.pts,
          categoryCode: t.categoryCode,
          source: t.source,
        })),
      },
    };
  }

  // Generic domain-aware 200 simulation
  return {
    httpStatus: 200,
    latencyMs: 68,
    payload: {
      status: '00',
      statusDescription: 'SUCCESS',
      endpoint: api.path,
      operation: api.title,
      org: formValues['common.org'] || activeAccount.org,
      account: formValues.account || formValues.acct || activeAccount.account,
      customerNumber: formValues.customerNumber || activeAccount.customer.customerNumber,
      currencyCode: activeAccount.currencyCode,
      currencyNod: String(activeAccount.currencyNod),
      processedTimestamp: '20261127',
      note: 'Simulated FirstVision-EMEA response using active demo context.',
    },
  };
}
