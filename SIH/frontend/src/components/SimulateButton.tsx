import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, CheckCircle, Loader2, ChevronRight } from 'lucide-react';
import api from '../services/api';

const STEP_COLORS = ['text-green-400', 'text-blue-400', 'text-yellow-400', 'text-orange-400', 'text-purple-400', 'text-red-400', 'text-red-400', 'text-pink-400', 'text-teal-400'];

export function SimulateButton({ onUpdate }: { onUpdate?: () => void }) {
  const [state, setState] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (polling) {
      interval = setInterval(async () => {
        try {
          const status = await api.simulateStatus();
          setState(status);
          if (!status.running) {
            setPolling(false);
            setLoading(false);
            if (onUpdate) onUpdate();
          }
        } catch { /* ignore */ }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [polling, onUpdate]);

  const startSimulation = async () => {
    setLoading(true);
    setExpanded(true);
    try {
      const result = await api.simulateStart();
      setState(result.state);
      setPolling(true);
    } catch (err: any) {
      alert('Simulation failed: ' + err.message);
      setLoading(false);
    }
  };

  const resetSimulation = async () => {
    try {
      await api.simulateReset();
      setState(null);
      setExpanded(false);
      if (onUpdate) onUpdate();
    } catch { /* ignore */ }
  };

  const isRunning = state?.running;
  const isDone = state && !state.running && state.step > 0;
  const steps = state?.steps || [];

  return (
    <div className="card border-2 border-purple-500/30 bg-purple-900/10">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-slate-100 flex items-center gap-2">
            <span className="text-purple-400">🎯</span>
            Demo Simulation
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Simulate a water-borne disease outbreak in Rongpur village</p>
        </div>
        <div className="flex gap-2">
          {(isRunning || isDone) && (
            <button onClick={resetSimulation} className="btn-ghost text-xs flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          )}
          <button
            onClick={expanded ? () => setExpanded(!expanded) : startSimulation}
            disabled={loading && !isDone}
            className={`btn flex items-center gap-2 text-sm ${isDone ? 'bg-green-700/40 hover:bg-green-700/60 text-green-300' : 'bg-purple-600 hover:bg-purple-500 text-white'} disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {loading && !isDone ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Running...</>
            ) : isDone ? (
              <><CheckCircle className="w-4 h-4" /> Completed</>
            ) : (
              <><Play className="w-4 h-4" /> Simulate Risk Increase</>
            )}
          </button>
        </div>
      </div>

      {expanded && steps.length > 0 && (
        <div className="border-t border-slate-800 pt-3 mt-3 space-y-2 animate-fade-in">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
            Simulation Progress — {state?.step || 0}/{state?.totalSteps || 9} Steps
          </p>
          <div className="relative">
            {steps.map((step: any, i: number) => (
              <div key={step.step} className={`flex items-start gap-3 py-2 px-3 rounded-lg mb-1 transition-all ${step.status === 'running' ? 'bg-purple-900/30 border border-purple-500/30' : step.status === 'done' ? 'opacity-70' : 'opacity-30'}`}>
                <div className="flex-shrink-0 mt-0.5">
                  {step.status === 'done' ? (
                    <CheckCircle className="w-4 h-4 text-green-400" />
                  ) : step.status === 'running' ? (
                    <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                  ) : (
                    <ChevronRight className={`w-4 h-4 ${STEP_COLORS[i]}`} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-semibold ${STEP_COLORS[i]}`}>{step.title}</p>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${step.riskScore >= 75 ? 'bg-red-500/20 text-red-400' : step.riskScore >= 50 ? 'bg-orange-500/20 text-orange-400' : step.riskScore >= 25 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}`}>
                      Risk: {step.riskScore}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
          {isDone && (
            <div className="mt-3 p-3 bg-green-900/20 border border-green-700/30 rounded-lg">
              <p className="text-green-400 text-xs font-medium">✅ Simulation complete! Check the map and alerts to see Rongpur in CRITICAL state.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SimulateButton;
