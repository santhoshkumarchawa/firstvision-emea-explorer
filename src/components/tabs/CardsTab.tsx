import React, { useEffect, useState } from 'react';
import {
  Lock,
  Unlock,
  AlertTriangle,
  RefreshCw,
  KeyRound,
  Sliders,
  CheckCircle2,
  Wallet,
} from 'lucide-react';
import { AccountRecord, ApiEndpoint, CardRecord } from '../../types/firstvision';
import { formatMinorUnits } from '../../data/mockBankingState';
import { DomainApiStrip } from '../DomainApiStrip';

interface Props {
  activeAccount: AccountRecord;
  apis: ApiEndpoint[];
  onUpdateCard: (cardRef: string, patch: Partial<CardRecord>) => void;
  onInspectApi: (api: ApiEndpoint) => void;
}

const CBES_BITS = [
  { bit: 0, label: 'Card Info' },
  { bit: 1, label: 'Attributes' },
  { bit: 2, label: 'Linked Accounts' },
  { bit: 3, label: 'Alerts' },
  { bit: 4, label: 'Capabilities' },
  { bit: 5, label: 'Alert Policy' },
  { bit: 6, label: 'Control Policy' },
  { bit: 7, label: 'Shared Users' },
  { bit: 11, label: 'Card Aliases' },
];

export const CardsTab: React.FC<Props> = ({
  activeAccount,
  apis,
  onUpdateCard,
  onInspectApi,
}) => {
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);
  const card = activeAccount.cards[selectedCardIdx] || activeAccount.cards[0];
  const [embossInput, setEmbossInput] = useState(card?.embossedName || '');
  const [panEncryptedView, setPanEncryptedView] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    setSelectedCardIdx(0);
    setEmbossInput(activeAccount.cards[0]?.embossedName || '');
  }, [activeAccount]);

  const openApi = (op: string) => {
    const found = apis.find((a) => a.operation === op);
    if (found) onInspectApi(found);
  };

  if (!card) return null;

  const notify = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(null), 4000);
  };

  const toggleBlock = () => {
    const nextBlk = card.blkCd ? '' : 'F';
    onUpdateCard(card.cardReferenceId, { blkCd: nextBlk });
    notify(
      nextBlk
        ? 'Card frozen (POST /fv_emea/v1/cardBlockCodeUpdate)'
        : 'Card unfrozen (POST /fv_emea/v1/cardBlockCodeUpdate)'
    );
  };

  const reportLostStolen = () => {
    onUpdateCard(card.cardReferenceId, { blkCd: 'L' });
    notify('Card reported Lost/Stolen (POST /fv_emea/v2/lostStolenUpdate)');
  };

  const updateEmbossedName = () => {
    if (!embossInput.trim()) return;
    onUpdateCard(card.cardReferenceId, { embossedName: embossInput.trim().toUpperCase() });
    notify('Name on card updated (POST /fv_emea/v1/cardUpdate)');
  };

  const toggleBitmapBit = (bit: number) => {
    const nextMap = card.cbesBitmap ^ (1 << bit);
    onUpdateCard(card.cardReferenceId, { cbesBitmap: nextMap });
  };

  const toggleControl = (key: keyof CardRecord['cbesControls']) => {
    if (typeof card.cbesControls[key] !== 'boolean') return;
    onUpdateCard(card.cardReferenceId, {
      cbesControls: { ...card.cbesControls, [key]: !card.cbesControls[key] },
    });
    notify('Card control updated (POST /ecca_emea/fiserver/cbes/v2/setCardPolicy)');
  };

  return (
    <div className="space-y-6">
      {actionMsg && (
        <div className="rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] px-4 py-3 flex items-center gap-2 text-xs font-medium text-[#0F766E]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {activeAccount.cards.map((c, idx) => (
            <button
              key={c.cardReferenceId}
              onClick={() => {
                setSelectedCardIdx(idx);
                setEmbossInput(c.embossedName);
              }}
              className={`px-4 py-2.5 rounded-xl border text-left transition ${
                idx === selectedCardIdx
                  ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="text-xs font-bold">{c.cardRole} — {c.holderName}</div>
              <div className={`text-[11px] font-mono ${idx === selectedCardIdx ? 'text-teal-200' : 'text-slate-500'}`}>
                {c.cardNbrMasked}
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={() => openApi('cardsListByAccount')}
          className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-medium text-[#1E3A5F] border border-slate-200"
        >
          Inspect cardsListByAccount v2
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Virtual Banking Card & Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#1E3A5F] to-[#0F4C5C] text-white p-6 shadow-md">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-semibold tracking-wider uppercase text-teal-200">
                FirstVision EMEA
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white">
                {card.blkCd ? `BLOCKED (${card.blkCd})` : 'ACTIVE'}
              </span>
            </div>

            <div className="font-mono text-lg sm:text-xl tracking-widest mb-6">
              {panEncryptedView ? 'ENC_PAN_9F82A1C7E34B8821' : card.cardNbrMasked}
            </div>

            <div className="flex items-end justify-between">
              <div>
                <div className="text-[10px] text-slate-300 uppercase">Cardholder</div>
                <div className="text-sm font-bold tracking-wider">{card.embossedName}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-300 uppercase">Expires</div>
                <div className="text-sm font-mono font-bold">
                  {card.dtCardExp.slice(0, 2)}/{card.dtCardExp.slice(2)}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs px-1">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={panEncryptedView}
                onChange={(e) => setPanEncryptedView(e.target.checked)}
                className="accent-[#0F766E]"
              />
              Show encrypted PAN (<code>panEncryption = "1"</code>)
            </label>
            <button
              onClick={() => openApi('cardIdToPanDecrypt')}
              className="text-[#0F766E] hover:underline font-mono text-xs"
            >
              cardIdToPanDecrypt
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold text-slate-900">Quick Card Actions</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={toggleBlock}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-slate-200 text-xs font-semibold text-[#1E3A5F]"
              >
                {card.blkCd ? <Unlock className="w-3.5 h-3.5 text-[#0F766E]" /> : <Lock className="w-3.5 h-3.5 text-[#1E3A5F]" />}
                {card.blkCd ? 'Unfreeze Card' : 'Freeze Card'}
              </button>
              <button
                onClick={reportLostStolen}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700"
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Lost / Stolen
              </button>
              <button
                onClick={() => notify('Replacement card requested (POST /fv_emea/v1/cardReplacement)')}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-slate-200 text-xs font-semibold text-slate-700"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#0F766E]" /> Replace Card
              </button>
              <button
                onClick={() => notify('PIN reminder scheduled (POST /fv_emea/v1/pinReminder)')}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] border border-slate-200 text-xs font-semibold text-slate-700"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#1E3A5F]" /> PIN Reminder
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <label className="text-xs font-medium text-slate-600 block mb-1.5">
                Name on Card (<code>cardUpdate v1</code>)
              </label>
              <div className="flex gap-2">
                <input
                  value={embossInput}
                  onChange={(e) => setEmbossInput(e.target.value)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 uppercase"
                />
                <button
                  onClick={updateEmbossedName}
                  className="px-4 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#152A45] text-white text-xs font-semibold shrink-0"
                >
                  Save
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-[#0F766E]" /> Multi-Wallet Priority
                </span>
                <button
                  onClick={() => openApi('multiWalletInquiry')}
                  className="text-xs font-mono text-[#0F766E] hover:underline"
                >
                  multiWalletInquiry
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {card.walletPriority.map((w, i) => (
                  <span
                    key={w}
                    className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-slate-700"
                  >
                    #{i + 1} {w}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Digital Card Controls (CBES) */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#0F766E]" /> Digital Card Controls (CBES)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage spend channels and inspect how <code>cardDetailsBitmap</code> selects data blocks.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openApi('getCardList')}
                className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3F8] text-xs font-medium text-[#1E3A5F] border border-slate-200"
              >
                getCardList
              </button>
              <button
                onClick={() => openApi('setCardPolicy')}
                className="px-3 py-1.5 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] text-xs font-medium text-[#0F766E] border border-[#CCFBF1]"
              >
                setCardPolicy
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900">Spending Channels</h3>
              <span className="text-xs text-slate-500">
                Per-Transaction Limit:{' '}
                <strong className="text-[#1E3A5F]">
                  {formatMinorUnits(
                    card.cbesControls.perTxnLimitMinor,
                    activeAccount.currencyCode,
                    activeAccount.currencyNod
                  )}
                </strong>
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  ['internationalEnabled', 'International Spend'],
                  ['ecommerceEnabled', 'Online / eCommerce'],
                  ['atmEnabled', 'ATM Withdrawals'],
                  ['contactlessEnabled', 'Contactless / NFC'],
                ] as const
              ).map(([key, label]) => {
                const enabled = card.cbesControls[key];
                return (
                  <button
                    key={key}
                    onClick={() => toggleControl(key)}
                    className={`flex items-center justify-between rounded-xl p-3.5 border text-xs transition ${
                      enabled
                        ? 'bg-[#F0FDFA] border-[#CCFBF1] text-slate-900'
                        : 'bg-[#F8FAFC] border-slate-200 text-slate-500'
                    }`}
                  >
                    <span className="font-medium">{label}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] ${
                        enabled ? 'bg-[#0F766E] text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {enabled ? 'Allowed' : 'Blocked'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                CBES <code>cardDetailsBitmap</code> Selector
              </span>
              <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 font-mono text-xs font-bold text-[#1E3A5F]">
                Bitmap = {card.cbesBitmap}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CBES_BITS.map((b) => {
                const active = Boolean(card.cbesBitmap & (1 << b.bit));
                return (
                  <button
                    key={b.bit}
                    onClick={() => toggleBitmapBit(b.bit)}
                    className={`rounded-xl px-3 py-2 text-left border text-xs transition ${
                      active
                        ? 'bg-[#EEF3F8] border-[#1E3A5F] text-[#1E3A5F] font-semibold'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-mono">Bit {b.bit}</span> — {b.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <DomainApiStrip
        title="Cards, Issuance, Wallets & CBES Controls APIs"
        domains={['Cards, Issuance & Wallets', 'CBES Card Controls']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
