import React, { useState } from 'react';
import { GitBranch, Play, Users, Wallet, CreditCard, CheckCircle2, ArrowRight } from 'lucide-react';
import { SELF_SERVICING_JOURNEYS } from '../../data/journeys';
import { AccountRecord, ApiEndpoint, SelfServicingJourney } from '../../types/firstvision';
import { simulateApiCall } from '../../utils/apiSimulator';

interface Props {
  apis: ApiEndpoint[];
  activeAccount: AccountRecord;
  onInspectApi: (api: ApiEndpoint) => void;
}

export const JourneysTab: React.FC<Props> = ({ apis, activeAccount, onInspectApi }) => {
  const [groupFilter, setGroupFilter] = useState<'All' | 'Customer' | 'Account' | 'Card'>('All');
  const [selectedJourney, setSelectedJourney] = useState<SelfServicingJourney>(SELF_SERVICING_JOURNEYS[5]); // acct-1 Open New Account
  const [stepOutput, setStepOutput] = useState<{ stepOrder: number; json: any; status: number } | null>(null);

  const visibleJourneys = SELF_SERVICING_JOURNEYS.filter(
    (j) => groupFilter === 'All' || j.group === groupFilter
  );

  const findApi = (apiId: string, apiLabel: string) => {
    return (
      apis.find((a) => a.id === apiId) ||
      apis.find((a) => apiLabel.toLowerCase().includes(a.operation.toLowerCase()))
    );
  };

  const runJourneyStep = (stepOrder: number, apiId: string, apiLabel: string) => {
    const api = findApi(apiId, apiLabel);
    if (!api) return;
    const defaults: Record<string, string> = {};
    for (const f of api.requestFields) {
      if (f.name === 'account' || f.name === 'acct') defaults[f.name] = activeAccount.account;
      else if (f.name === 'cardNbr') defaults[f.name] = activeAccount.cards[0]?.cardNbrMasked.replace(/\s+/g, '') || '4539000011228821';
      else if (f.name === 'customerNumber') defaults[f.name] = activeAccount.customer.customerNumber;
      else if (f.example) defaults[f.name] = f.example;
    }
    const res = simulateApiCall(api, defaults, activeAccount);
    setStepOutput({ stepOrder, json: res.payload, status: res.httpStatus });
  };

  const GroupIcon = ({ group }: { group: 'Customer' | 'Account' | 'Card' }) => {
    if (group === 'Customer') return <Users className="w-3.5 h-3.5 text-sky-400" />;
    if (group === 'Account') return <Wallet className="w-3.5 h-3.5 text-orange-400" />;
    return <CreditCard className="w-3.5 h-3.5 text-emerald-400" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left List of 21 Journeys */}
      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-fiserv-orange" /> 21 Self-Servicing Use Cases
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Official FirstVision-EMEA journeys mapped from Customer, Account & Card documentation.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Customer', 'Account', 'Card'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGroupFilter(g)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                groupFilter === g
                  ? 'bg-fiserv-orange text-white'
                  : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {g}{' '}
              {g === 'All'
                ? '(21)'
                : g === 'Customer'
                ? '(5)'
                : g === 'Account'
                ? '(10)'
                : '(6)'}
            </button>
          ))}
        </div>

        <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
          {visibleJourneys.map((j) => {
            const active = selectedJourney.id === j.id;
            return (
              <button
                key={j.id}
                onClick={() => {
                  setSelectedJourney(j);
                  setStepOutput(null);
                }}
                className={`w-full text-left rounded-lg p-3 border transition ${
                  active
                    ? 'bg-slate-800 border-orange-500/60 shadow'
                    : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GroupIcon group={j.group} />
                    <span className="text-[11px] font-semibold text-slate-400">
                      {j.group} #{j.number}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-sky-300">
                    {j.steps.length} {j.steps.length === 1 ? 'API Call' : 'API Calls'}
                  </span>
                </div>
                <div className="text-xs font-bold text-white mt-1">{j.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Flow Visualizer */}
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-5">
        <div className="border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 mb-1">
            <GroupIcon group={selectedJourney.group} />
            <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
              {selectedJourney.group} Self-Servicing Journey #{selectedJourney.number}
            </span>
          </div>
          <h2 className="text-xl font-bold text-white">{selectedJourney.title}</h2>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{selectedJourney.plainEnglish}</p>
        </div>

        {/* Visual Flow Steps */}
        <div className="space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            API Orchestration Sequence
          </div>

          {selectedJourney.steps.map((step, i) => {
            const matchedApi = findApi(step.apiId, step.apiLabel);
            return (
              <div key={step.order} className="relative">
                <div className="rounded-xl border border-slate-700/80 bg-slate-950/80 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-fiserv-orange text-white text-xs font-bold flex items-center justify-center">
                        {step.order}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-white">{step.label}</div>
                        <code className="text-xs font-mono text-sky-300">{step.apiLabel}</code>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {matchedApi && (
                        <button
                          onClick={() => onInspectApi(matchedApi)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 transition"
                        >
                          Inspect Schema
                        </button>
                      )}
                      <button
                        onClick={() => runJourneyStep(step.order, step.apiId, step.apiLabel)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                      >
                        <Play className="w-3 h-3" /> Run Step
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300">{step.purpose}</p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-slate-400 mr-1">Required Key Inputs:</span>
                    {step.requiredInputs.map((inp) => (
                      <span
                        key={inp}
                        className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[11px] font-mono"
                      >
                        {inp} *
                      </span>
                    ))}
                  </div>
                </div>

                {i < selectedJourney.steps.length - 1 && (
                  <div className="flex justify-center py-1 text-slate-600">
                    <ArrowRight className="w-4 h-4 rotate-90" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Step Simulation Result */}
        {stepOutput && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              Step {stepOutput.stepOrder} Simulated Response (HTTP {stepOutput.status}) — Using Active Account{' '}
              <code>{activeAccount.account}</code>
            </div>
            <pre className="text-xs font-mono text-emerald-100 bg-slate-950/80 rounded-lg p-3 overflow-x-auto max-h-64">
              {JSON.stringify(stepOutput.json, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
