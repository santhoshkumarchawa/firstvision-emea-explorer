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
    MAINFRAME_SCREENS_CATALOG[2] // Default: ARMB / ARMB01 Account Base Segment Maintenance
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

  const render3270TerminalLines = (): string[] => {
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
      {/* Architecture & Transparency Banner */}
      <div className="rounded-xl border border-emerald-500/30 bg-[#05160E] p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-emerald-300 flex items-center gap-2">
              <Monitor className="w-4 h-4" /> VisionPLUS® Mainframe CICS Screens & CRUD Impact Matrix
            </h2>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              FirstVision-EMEA REST APIs route through the API Gateway into IBM CICS via{' '}
              <code className="text-emerald-300">AROXCTL</code> (using <code className="text-emerald-300">AROPGM1</code>,{' '}
              <code className="text-emerald-300">COMMAREA</code> areas like <code className="text-emerald-300">OF60WS</code> /{' '}
              <code className="text-emerald-300">LT60WS</code> / <code className="text-emerald-300">OC60LK</code>, and BMS maps{' '}
              <code className="text-emerald-300">AR60PD/AR70PD</code>) to read or mutate underlying VisionPLUS segments.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2 rounded-lg bg-slate-950/80 border border-slate-800 p-3 text-[11px] text-slate-400">
          <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-slate-200">Data Accuracy Note:</strong> Fiserv Developer Studio explicitly documents the{' '}
            <strong className="text-sky-300">VisionPLUS Subsystems</strong> (CMS, ASM, CTA, ITS, LMS, FAS, IBS, TRIAD) and{' '}
            <strong className="text-sky-300">Segment/Copybook Names</strong> (Account Base Segment, Name &amp; Address Record, Embosser Record,
            Plan Segment, <code>AMBS-NOM-ACH-AMT-PCT-FLAG</code>), while CICS screen codes (<code>ARMB</code>, <code>ARNM</code>,{' '}
            <code>AREM</code>, <code>ARCB</code>, <code>ARTB</code>, <code>CT*</code>, <code>LT*</code>, <code>LM*</code>) follow standard
            VisionPLUS CICS architecture.
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: All VisionPLUS CICS Screens List */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-orange-400" /> VisionPLUS Mainframe Screens ({MAINFRAME_SCREENS_CATALOG.length})
          </h3>
          <div className="space-y-1.5 max-h-[650px] overflow-y-auto pr-1">
            {MAINFRAME_SCREENS_CATALOG.map((scr) => {
              const active = selectedScreen.screenCode === scr.screenCode;
              return (
                <button
                  key={scr.screenCode}
                  onClick={() => {
                    setSelectedScreen(scr);
                    setModeFilter('ALL');
                  }}
                  className={`w-full text-left rounded-lg p-3 border transition ${
                    active
                      ? 'bg-emerald-950/40 border-emerald-500/60 shadow'
                      : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-300">{scr.screenCode}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      {scr.subsystem.split(' ')[0]}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-white mt-0.5">{scr.screenName}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{scr.segment}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: 3270 Terminal Preview + Impacted APIs by Create / Update / Delete / Read */}
        <div className="lg:col-span-7 space-y-5">
          {/* 3270 Green Screen Simulator */}
          <div className="rounded-xl border border-emerald-500/40 bg-black p-4 shadow-xl">
            <div className="flex items-center justify-between text-[11px] text-emerald-400/80 mb-2 font-mono">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" /> IBM 3270 CICS EMULATOR — {selectedScreen.commareaArea}
              </span>
              <span>LIVE DEMO DATA</span>
            </div>
            <pre className="font-mono text-xs text-emerald-400 leading-relaxed overflow-x-auto bg-[#031008] border border-emerald-900/60 rounded-lg p-3.5">
              {render3270TerminalLines().join('\n')}
            </pre>
            <p className="text-xs text-slate-300 mt-3">{selectedScreen.purpose}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {selectedScreen.keyFields.map((kf) => (
                <span
                  key={kf}
                  className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-emerald-300"
                >
                  {kf}
                </span>
              ))}
            </div>
          </div>

          {/* CRUD Impact Breakdown for Selected Screen */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">
                  FirstVision APIs Impacting <code className="text-emerald-300">{selectedScreen.screenCode}</code> ({matchingApis.length} APIs)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Filter by Creation, Updation, Deletion, or Inquiry to see exactly which APIs mutate this screen.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              <button
                onClick={() => setModeFilter('ALL')}
                className={`rounded-lg p-2 border text-center text-xs font-semibold transition ${
                  modeFilter === 'ALL'
                    ? 'bg-slate-800 border-orange-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                All ({matchingApis.length})
              </button>
              <button
                onClick={() => setModeFilter('CREATE')}
                className={`rounded-lg p-2 border text-center text-xs font-semibold transition ${
                  modeFilter === 'CREATE'
                    ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                    : 'bg-slate-950 border-slate-800 text-emerald-400/80'
                }`}
              >
                Create ({counts.CREATE})
              </button>
              <button
                onClick={() => setModeFilter('UPDATE')}
                className={`rounded-lg p-2 border text-center text-xs font-semibold transition ${
                  modeFilter === 'UPDATE'
                    ? 'bg-amber-950/60 border-amber-500 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-amber-400/80'
                }`}
              >
                Update ({counts.UPDATE})
              </button>
              <button
                onClick={() => setModeFilter('DELETE')}
                className={`rounded-lg p-2 border text-center text-xs font-semibold transition ${
                  modeFilter === 'DELETE'
                    ? 'bg-rose-950/60 border-rose-500 text-rose-200'
                    : 'bg-slate-950 border-slate-800 text-rose-400/80'
                }`}
              >
                Delete ({counts.DELETE})
              </button>
              <button
                onClick={() => setModeFilter('READ')}
                className={`rounded-lg p-2 border text-center text-xs font-semibold transition ${
                  modeFilter === 'READ'
                    ? 'bg-sky-950/60 border-sky-500 text-sky-200'
                    : 'bg-slate-950 border-slate-800 text-sky-400/80'
                }`}
              >
                Read ({counts.READ})
              </button>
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
                    className="w-full text-left rounded-lg border border-slate-800 bg-slate-950/70 hover:bg-slate-800/70 p-3 transition flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            api.mainframeImpact.crudMode === 'CREATE'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : api.mainframeImpact.crudMode === 'UPDATE'
                              ? 'bg-amber-500/20 text-amber-300'
                              : api.mainframeImpact.crudMode === 'DELETE'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {api.mainframeImpact.crudMode}
                        </span>
                        <span className="text-xs font-bold text-white group-hover:text-orange-300 truncate">
                          {api.title}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-sky-400 truncate mt-0.5">{api.path}</div>
                      {screenMatch && (
                        <div className="text-[11px] text-slate-400 mt-1">{screenMatch.whatChanges}</div>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-orange-400 shrink-0" />
                  </button>
                );
              })}
              {visibleApis.length === 0 && (
                <div className="text-xs text-slate-500 py-6 text-center">
                  No APIs in this CRUD mode for {selectedScreen.screenCode}. Try selecting All or another mode above.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
