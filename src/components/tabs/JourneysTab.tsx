import React, { useState } from 'react';
import { GitBranch, Play, Users, Wallet, CreditCard, CheckCircle2, ArrowDown } from 'lucide-react';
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
  const [selectedJourney, setSelectedJourney] = useState<SelfServicingJourney>(SELF_SERVICING_JOURNEYS[5]);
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
    if (group === 'Customer') return <Users className="w-4 h-4 text-[#1E3A5F]" />;
    if (group === 'Account') return <Wallet className="w-4 h-4 text-[#0F766E]" />;
    return <CreditCard className="w-4 h-4 text-[#1E3A5F]" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#0F766E]" /> 21 Self-Servicing Journeys
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a real banking use case to see which APIs run step by step.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Customer', 'Account', 'Card'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGroupFilter(g)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                groupFilter === g
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[#F8FAFC] text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {g}{' '}
              {g === 'All' ? '(21)' : g === 'Customer' ? '(5)' : g === 'Account' ? '(10)' : '(6)'}
            </button>
          ))}
        </div>

        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
          {visibleJourneys.map((j) => {
            const active = selectedJourney.id === j.id;
            return (
              <button
                key={j.id}
                onClick={() => {
                  setSelectedJourney(j);
                  setStepOutput(null);
                }}
                className={`w-full text-left rounded-xl p-3.5 border transition ${
                  active
                    ? 'bg-[#EEF3F8] border-[#1E3A5F]'
                    : 'bg-white border-slate-200 hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GroupIcon group={j.group} />
                    <span className="text-[11px] font-medium text-slate-500">
                      {j.group} #{j.number}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-[#0F766E] font-medium">
                    {j.steps.length} {j.steps.length === 1 ? 'API' : 'APIs'}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 mt-1">{j.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
        <div className="border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2 mb-1">
            <GroupIcon group={selectedJourney.group} />
            <span className="text-xs font-semibold text-[#0F766E]">
              {selectedJourney.group} Journey #{selectedJourney.number}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">{selectedJourney.title}</h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{selectedJourney.plainEnglish}</p>
        </div>

        <div className="space-y-3">
          {selectedJourney.steps.map((step, i) => {
            const matchedApi = findApi(step.apiId, step.apiLabel);
            return (
              <div key={step.order}>
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-[#1E3A5F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {step.order}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{step.label}</div>
                        <code className="text-xs font-mono text-[#0F766E]">{step.apiLabel}</code>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {matchedApi && (
                        <button
                          onClick={() => onInspectApi(matchedApi)}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-xs font-medium text-[#1E3A5F] border border-slate-200 transition"
                        >
                          Inspect Schema
                        </button>
                      )}
                      <button
                        onClick={() => runJourneyStep(step.order, step.apiId, step.apiLabel)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold transition"
                      >
                        <Play className="w-3 h-3" /> Try Step
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600">{step.purpose}</p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 mr-1">Required:</span>
                    {step.requiredInputs.map((inp) => (
                      <span
                        key={inp}
                        className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[#1E3A5F] text-[11px] font-mono font-medium"
                      >
                        {inp} *
                      </span>
                    ))}
                  </div>
                </div>

                {i < selectedJourney.steps.length - 1 && (
                  <div className="flex justify-center py-1 text-slate-300">
                    <ArrowDown className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {stepOutput && (
          <div className="rounded-xl border border-[#CCFBF1] bg-[#F0FDFA] p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F766E]">
              <CheckCircle2 className="w-4 h-4" />
              Step {stepOutput.stepOrder} Response (HTTP {stepOutput.status})
            </div>
            <pre className="text-xs font-mono text-slate-800 bg-white border border-slate-200 rounded-xl p-3 overflow-x-auto max-h-64">
              {JSON.stringify(stepOutput.json, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
