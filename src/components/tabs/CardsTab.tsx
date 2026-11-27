import React, { useState } from 'react';
import {
  CreditCard,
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
        ? `Card frozen (blkCd="F") via POST /fv_emea/v1/cardBlockCodeUpdate`
        : `Card unblocked via POST /fv_emea/v1/cardBlockCodeUpdate`
    );
  };

  const reportLostStolen = () => {
    onUpdateCard(card.cardReferenceId, { blkCd: 'L' });
    notify('Card marked Lost/Stolen (blkCd="L") via POST /fv_emea/v2/lostStolenUpdate');
  };

  const updateEmbossedName = () => {
    if (!embossInput.trim()) return;
    onUpdateCard(card.cardReferenceId, { embossedName: embossInput.trim().toUpperCase() });
    notify('Embossed name updated via POST /fv_emea/v1/cardUpdate');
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
    notify('CBES control policy updated via POST /ecca_emea/fiserver/cbes/v2/setCardPolicy');
  };

  return (
    <div className="space-y-6">
      {actionMsg && (
        <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 px-4 py-3 flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Card Switcher (cardsListByAccount v2) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {activeAccount.cards.map((c, idx) => (
            <button
              key={c.cardReferenceId}
              onClick={() => {
                setSelectedCardIdx(idx);
                setEmbossInput(c.embossedName);
              }}
              className={`px-3 py-2 rounded-xl border text-left transition ${
                idx === selectedCardIdx
                  ? 'bg-slate-800 border-orange-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold">{c.cardRole} Card — {c.holderName}</div>
              <div className="text-[11px] font-mono text-sky-300">{c.cardNbrMasked}</div>
            </button>
          ))}
        </div>

        <button
          onClick={() => openApi('cardsListByAccount')}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 border border-slate-700"
        >
          Inspect cardsListByAccount v2 (up to 20 cards)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Virtual Plastic & Core Actions */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card Visual */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0E294B] via-[#133560] to-[#081529] border border-slate-600/60 p-6 shadow-2xl card-shine relative overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-bold tracking-widest uppercase text-orange-400">
                FirstVision EMEA
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  card.blkCd
                    ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                }`}
              >
                {card.blkCd ? `BLOCKED (${card.blkCd})` : 'ACTIVE'}
              </span>
            </div>

            <div className="font-mono text-lg sm:text-xl tracking-widest text-white mb-5">
              {panEncryptedView ? 'ENC_PAN_9F82A1C7E34B8821' : card.cardNbrMasked}
            </div>

            <div className="flex items-end justify-between">
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Embossed Name</div>
                <div className="text-sm font-bold tracking-wider text-white">{card.embossedName}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400 uppercase">Exp (MMYY)</div>
                <div className="text-sm font-mono font-bold text-white">
                  {card.dtCardExp.slice(0, 2)}/{card.dtCardExp.slice(2)}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs px-1">
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={panEncryptedView}
                onChange={(e) => setPanEncryptedView(e.target.checked)}
                className="accent-orange-500"
              />
              Simulate <code>panEncryption = "1"</code> (encrypted PAN output)
            </label>
            <button
              onClick={() => openApi('cardIdToPanDecrypt')}
              className="text-sky-400 hover:underline font-mono text-[11px]"
            >
              cardIdToPanDecrypt
            </button>
          </div>

          {/* Card Self-Servicing Actions */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Card Self-Servicing Operations
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={toggleBlock}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white"
              >
                {card.blkCd ? <Unlock className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                {card.blkCd ? 'Unblock Card' : 'Freeze Card'}
              </button>
              <button
                onClick={reportLostStolen}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-rose-950/50 hover:bg-rose-900/50 border border-rose-500/30 text-xs font-semibold text-rose-200"
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Report Lost/Stolen
              </button>
              <button
                onClick={() => notify('Replacement plastic queued via POST /fv_emea/v1/cardReplacement')}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200"
              >
                <RefreshCw className="w-3.5 h-3.5 text-sky-400" /> Replace Card
              </button>
              <button
                onClick={() => notify('Batch PIN reminder scheduled via POST /fv_emea/v1/pinReminder')}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200"
              >
                <KeyRound className="w-3.5 h-3.5 text-orange-400" /> PIN Reminder
              </button>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <label className="text-[11px] text-slate-400 block mb-1">
                Update Embossed Name (<code>cardUpdate v1</code>)
              </label>
              <div className="flex gap-2">
                <input
                  value={embossInput}
                  onChange={(e) => setEmbossInput(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white uppercase"
                />
                <button
                  onClick={updateEmbossedName}
                  className="px-3 py-1.5 rounded-lg bg-fiserv-orange hover:bg-fiserv-orangeDark text-white text-xs font-semibold shrink-0"
                >
                  Save
                </button>
              </div>
            </div>

            {/* Multi-Wallet Priority */}
            <div className="pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Wallet className="w-3 h-3 text-sky-400" /> Multi-Wallet Priority
                </span>
                <button
                  onClick={() => openApi('multiWalletInquiry')}
                  className="text-[10px] font-mono text-sky-400 hover:underline"
                >
                  multiWalletInquiry
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {card.walletPriority.map((w, i) => (
                  <span
                    key={w}
                    className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-slate-200"
                  >
                    #{i + 1} {w}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: CBES Card Controls & Bitmap Visualizer */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-orange-400" /> CBES Card Controls & Bitmap Visualizer
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                <code>POST /ecca_emea/fiserver/cbes/v2/getCardList</code> uses <code>cardDetailsBitmap</code> to
                selectively return card data blocks.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openApi('getCardList')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 border border-slate-700"
              >
                getCardList
              </button>
              <button
                onClick={() => openApi('setCardPolicy')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-orange-300 border border-slate-700"
              >
                setCardPolicy
              </button>
            </div>
          </div>

          {/* Interactive Bitmap Builder */}
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                Toggle Bitmap Bits for <code>cardDetailsBitmap</code>
              </span>
              <span className="px-3 py-1 rounded-lg bg-orange-500/15 border border-orange-500/30 font-mono text-sm font-bold text-orange-300">
                cardDetailsBitmap = {card.cbesBitmap}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CBES_BITS.map((b) => {
                const active = Boolean(card.cbesBitmap & (1 << b.bit));
                return (
                  <button
                    key={b.bit}
                    onClick={() => toggleBitmapBit(b.bit)}
                    className={`rounded-lg px-2.5 py-2 text-left border text-xs transition ${
                      active
                        ? 'bg-sky-500/15 border-sky-500/40 text-sky-200'
                        : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <span className="font-mono font-bold">Bit {b.bit}</span> — {b.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real-Time Control Policy Toggles */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Card Control Policy (<code>setCardPolicy v2</code>)
              </h3>
              <span className="text-xs text-slate-400">
                Per-Txn Cap:{' '}
                <strong className="text-white">
                  {formatMinorUnits(
                    card.cbesControls.perTxnLimitMinor,
                    activeAccount.currencyCode,
                    activeAccount.currencyNod
                  )}
                </strong>
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  ['internationalEnabled', 'International / Cross-Border Spend'],
                  ['ecommerceEnabled', 'Online / Card-Not-Present (eCommerce)'],
                  ['atmEnabled', 'ATM Cash Withdrawals'],
                  ['contactlessEnabled', 'Contactless / NFC Tap-to-Pay'],
                ] as const
              ).map(([key, label]) => {
                const enabled = card.cbesControls[key];
                return (
                  <button
                    key={key}
                    onClick={() => toggleControl(key)}
                    className={`flex items-center justify-between rounded-lg p-3 border text-xs transition ${
                      enabled
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {enabled ? 'ALLOWED' : 'BLOCKED'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <DomainApiStrip
        title="All Cards, Issuance, Wallets & CBES Controls APIs"
        domains={['Cards, Issuance & Wallets', 'CBES Card Controls']}
        apis={apis}
        onInspectApi={onInspectApi}
      />
    </div>
  );
};
