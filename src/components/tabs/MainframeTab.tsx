import React, { useMemo, useState } from 'react';
import { Monitor, Terminal, Info, ChevronRight, Layers } from 'lucide-react';
import { MAINFRAME_SCREENS_CATALOG, MainframeScreenDefinition } from '../../data/mainframeMapping';
import { AccountRecord, ApiEndpoint, CrudOperationMode } from '../../types/firstvision';
import { formatMinorUnits } from '../../data/mockBankingState';

interface Props {
  apis: ApiEndpoint[];
  activeAccount: AccountRecord;
  onInspectApi: (api: ApiEndpoint) => void;
}

export const MainframeTab: React.FC<Props> = ({ apis, activeAccount, onInspectApi }) => {
  const [selectedScreen, setSelectedScreen] = useState<MainframeScreenDefinition>(
    MAINFRAME_SCREENS_CATALOG[2]
  );
  const [modeFilter, setModeFilter] = useState<CrudOperationMode | 'ALL'>('ALL');

  const matchingApis = useMemo(() => {
    const codePrefix = selectedScreen.screenCode.split('/')[0].trim().split(' ')[0].replace('*', '');
    return apis.filter((api) =>
      api.mainframeImpact.impactedScreens.some((sc) => {
        const scNorm = sc.screenCode.toUpperCase();
        return (
          scNorm === selectedScreen.screenCode.toUpperCase() ||
          scNorm.includes(codePrefix.toUpperCase())
        );
      })
    );
  }, [apis, selectedScreen]);

  const counts = useMemo(() => {
    return {
      CREATE: matchingApis.filter((a) => a.mainframeImpact.crudMode === 'CREATE').length,
      UPDATE: matchingApis.filter((a) => a.mainframeImpact.crudMode === 'UPDATE').length,
      DELETE: matchingApis.filter((a) => a.mainframeImpact.crudMode === 'DELETE').length,
      READ: matchingApis.filter((a) => a.mainframeImpact.crudMode === 'READ').length,
    };
  }, [matchingApis]);

  const visibleApis = matchingApis.filter(
    (a) => modeFilter === 'ALL' || a.mainframeImpact.crudMode === modeFilter
  );

  const renderTerminalLines = (): string[] => {
    const sc = selectedScreen.screenCode;
    const card = activeAccount.cards[0];
    const plan = activeAccount.plans[0];
    const bal = formatMinorUnits(activeAccount.currBalMinor, activeAccount.currencyCode, activeAccount.currencyNod);
    const lim = formatMinorUnits(activeAccount.crlimMinor, activeAccount.currencyCode, activeAccount.currencyNod);
    const avail = formatMinorUnits(activeAccount.availCrMinor, activeAccount.currencyCode, activeAccount.currencyNod);

    if (sc.includes('ARMB') || sc.includes('ARQB') || sc.includes('ARAB')) {
      return [
        `VISIONPLUS CMS        ${sc.padEnd(15)}  ACCOUNT BASE SEGMENT (AMBS)`,
        `-----------------------------------------------------------------------`,
        `ORG: ${activeAccount.org}   LOGO: ${activeAccount.logo}   ACCT: ${activeAccount.account}   CYC: ${activeAccount.billingCycle}`,
        `INT-STA: ${activeAccount.intSta}     BLK-CD1: ${activeAccount.blkCd1 || '_'}     BLK-CD2: ${activeAccount.blkCd2 || '_'}     SUB-STA: ${activeAccount.subSta}`,
        `CRLIM: ${lim.padEnd(14)} CURR-BAL: ${bal.padEnd(14)} AVAIL-CR: ${avail}`,
        `PMT-DUE-DT: ${activeAccount.dtPmtDue}   LT-STMT: ${activeAccount.dtLtStmt}   DT-OPEN: ${activeAccount.dtOpen}`,
        `AMBS-NOM-ACH-AMT-PCT-FLAG: ${activeAccount.directDebit.enabled ? 'M (ACTIVE)' : 'N (INACTIVE)'}`,
      ];
    }
    if (sc.includes('ARNM') || sc.includes('ARQN') || sc.includes('ARAN')) {
      return [
        `VISIONPLUS CMS        ${sc.padEnd(15)}  NAME & ADDRESS RECORD (AMNA)`,
        `-----------------------------------------------------------------------`,
        `CUST-NBR: ${activeAccount.customer.customerNumber}      SHORT-NAME: ${activeAccount.customer.shortName}`,
        `FULL-NAME: ${activeAccount.customer.fullName.toUpperCase()}`,
        `ADDR-1: ${activeAccount.customer.addressLine1.toUpperCase()}   CITY: ${activeAccount.customer.city.toUpperCase()}`,
        `DOB: ${activeAccount.customer.dob}   PHONE: ${activeAccount.customer.phone}`,
        `MKTG-PREF: ${activeAccount.customer.marketingOptIn ? 'Y' : 'N'}   ASSOC-PARTIES: ${activeAccount.customer.associatedParties.length} (MAX 3)`,
      ];
    }
    if (sc.includes('AREM') || sc.includes('ARQE') || sc.includes('ARAE')) {
      return [
        `VISIONPLUS CMS        ${sc.padEnd(15)}  CARD EMBOSSER RECORD (AMPS)`,
        `-----------------------------------------------------------------------`,
        `CARD-NBR: ${card?.cardNbrMasked || '4539 •••• •••• 8821'}    CARD-SEQ: 001`,
        `EMBOSSED-NAME: ${card?.embossedName || 'ELENA ROSTOVA'}`,
        `DT-CARD-EXP (MMYY): ${card?.dtCardExp || '0829'}    PLASTIC: ${card?.plasticType || 'METAL_PLAT'}`,
        `EMBOSSER-BLK-CD: ${card?.blkCd || '_ (ACTIVE)'}   ACTV-IND: ${card?.activated ? 'Y' : 'N'}   PIN-SET: ${card?.pinSet ? 'Y' : 'N'}`,
      ];
    }
    if (sc.includes('ARAC') || sc.includes('ARCB')) {
      return [
        `VISIONPLUS CMS        ${sc.padEnd(15)}  CREDIT PLAN SEGMENT (ARCB/ARMC)`,
        `-----------------------------------------------------------------------`,
        `ACCT: ${activeAccount.account}   PLAN-NBR: ${plan?.planNumber || '10001'}   REC-NBR: ${plan?.recordNumber || '001'}`,
        `PLAN-TYPE: ${plan?.planType || 'Retail'}   APR: ${plan?.apr || 19.9}%   DEFER-FLG: ${plan?.defermentFlag || 'N'}`,
        `PLAN-BAL: ${formatMinorUnits(plan?.balanceMinor || 0, activeAccount.currencyCode, activeAccount.currencyNod)}   OPEN-DATE: ${plan?.openDate || '20230412'}`,
      ];
    }
    if (sc.includes('ARTB')) {
      const t = activeAccount.transactions[0];
      return [
        `VISIONPLUS CMS        ARTB             TRANSACTION HISTORY DISPLAY`,
        `-----------------------------------------------------------------------`,
        `ACCT: ${activeAccount.account}   LATEST-REC: ${t?.recNbr || '00045'}   PLAN: ${t?.plan || '10001'}`,
        `EFF-DATE: ${t?.effDate || '20261125'}   POST-DATE: ${t?.postDate || '20261126'}   AUTH: ${t?.authCode || 'A91822'}`,
        `DESC: ${t?.description || 'WAITROSE & PARTNERS'}   AMT: ${formatMinorUnits(t?.amtMinor || 0, activeAccount.currencyCode, activeAccount.currencyNod)}`,
      ];
    }
    return [
      `VISIONPLUS ${selectedScreen.subsystem.split(' ')[0].padEnd(10)} ${sc.padEnd(15)}  ${selectedScreen.screenName.toUpperCase()}`,
      `-----------------------------------------------------------------------`,
      `ROUTER: ${selectedScreen.commareaArea}   SEGMENT: ${selectedScreen.segment}`,
      `ACTIVE-ACCT: ${activeAccount.account}   ORG: ${activeAccount.org}   CUST: ${activeAccount.customer.customerNumber}`,
      `FIELDS: ${selectedScreen.keyFields.slice(0, 4).join(' | ')}`,
    ];
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Monitor className="w-4 h-4 text-[#0F766E]" /> VisionPLUS® Mainframe CICS Screens & Impact Map
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          See which IBM CICS green screens and VisionPLUS segments are read or updated when each API is called.
        </p>
        <div className="flex items-start gap-2 rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 text-xs text-slate-500">
          <Info className="w-4 h-4 text-[#1E3A5F] shrink-0 mt-0.5" />
          <span>
            Fiserv’s portal documents subsystems (CMS, ASM, CTA, ITS, LMS) and segment/copybook fields (such as{' '}
            <code>AMBS-NOM-ACH-AMT-PCT-FLAG</code>), while CICS screen codes (<code>ARMB</code>, <code>ARNM</code>,{' '}
            <code>AREM</code>, <code>ARCB</code>, <code>ARTB</code>) follow standard VisionPLUS CICS architecture.
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1E3A5F]" /> Mainframe Screens ({MAINFRAME_SCREENS_CATALOG.length})
          </h3>
          <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
            {MAINFRAME_SCREENS_CATALOG.map((scr) => {
              const active = selectedScreen.screenCode === scr.screenCode;
              return (
                <button
                  key={scr.screenCode}
                  onClick={() => {
                    setSelectedScreen(scr);
                    setModeFilter('ALL');
                  }}
                  className={`w-full text-left rounded-xl p-3.5 border transition ${
                    active
                      ? 'bg-[#EEF3F8] border-[#1E3A5F]'
                      : 'bg-white border-slate-200 hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#1E3A5F]">{scr.screenCode}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] font-medium">
                      {scr.subsystem.split(' ')[0]}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 mt-1">{scr.screenName}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{scr.segment}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {/* Calm Navy CICS Screen Preview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
              <span className="flex items-center gap-1.5 font-semibold text-[#1E3A5F]">
                <Terminal className="w-4 h-4 text-[#0F766E]" /> CICS Screen Preview — {selectedScreen.commareaArea}
              </span>
              <span>Live Account Data</span>
            </div>
            <pre className="font-mono text-xs text-teal-100 leading-relaxed overflow-x-auto bg-[#1E3A5F] rounded-xl p-4">
              {renderTerminalLines().join('\n')}
            </pre>
            <p className="text-xs text-slate-600">{selectedScreen.purpose}</p>
            <div className="flex flex-wrap gap-1.5">
              {selectedScreen.keyFields.map((kf) => (
                <span
                  key={kf}
                  className="px-2 py-0.5 rounded-lg bg-[#F8FAFC] border border-slate-200 font-mono text-[11px] text-[#1E3A5F]"
                >
                  {kf}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                APIs Impacting <code className="text-[#0F766E]">{selectedScreen.screenCode}</code> ({matchingApis.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Filter by Creation, Updation, Deletion, or Read-Only Inquiry.
              </p>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {(['ALL', 'CREATE', 'UPDATE', 'DELETE', 'READ'] as const).map((m) => {
                const count =
                  m === 'ALL'
                    ? matchingApis.length
                    : counts[m];
                return (
                  <button
                    key={m}
                    onClick={() => setModeFilter(m)}
                    className={`rounded-xl py-2 px-2 border text-center text-xs font-semibold transition ${
                      modeFilter === m
                        ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white'
                        : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {m === 'ALL' ? 'All' : m} ({count})
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {visibleApis.map((api) => {
                const screenMatch = api.mainframeImpact.impactedScreens.find((s) =>
                  s.screenCode.toUpperCase().includes(
                    selectedScreen.screenCode.split('/')[0].trim().split(' ')[0].replace('*', '').toUpperCase()
                  )
                );
                return (
                  <button
                    key={api.id}
                    onClick={() => onInspectApi(api)}
                    className="w-full text-left rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-[#EEF3F8] p-3.5 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#1E3A5F] text-white text-[10px] font-semibold">
                          {api.mainframeImpact.crudMode}
                        </span>
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {api.title}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-[#0F766E] truncate mt-0.5">{api.path}</div>
                      {screenMatch && (
                        <div className="text-xs text-slate-600 mt-1">{screenMatch.whatChanges}</div>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
              {visibleApis.length === 0 && (
                <div className="text-xs text-slate-400 py-6 text-center">
                  No APIs in this mode for {selectedScreen.screenCode}.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
