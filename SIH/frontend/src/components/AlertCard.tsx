import React from 'react';
import { RISK_COLORS, getRiskLevel } from '../utils';
import { AlertTriangle, MapPin, Clock, CheckCircle } from 'lucide-react';

interface AlertCardProps {
  alert: any;
  onAcknowledge?: (id: string) => void;
  onResolve?: (id: string) => void;
  compact?: boolean;
}

const SEVERITY_STYLES = {
  low: { bg: 'bg-green-900/20 border-green-700/40', icon: 'text-green-400', title: 'text-green-300' },
  moderate: { bg: 'bg-yellow-900/20 border-yellow-700/40', icon: 'text-yellow-400', title: 'text-yellow-300' },
  high: { bg: 'bg-orange-900/20 border-orange-700/40', icon: 'text-orange-400', title: 'text-orange-300' },
  critical: { bg: 'bg-red-900/30 border-red-700/50', icon: 'text-red-400', title: 'text-red-300' },
};

export function AlertCard({ alert, onAcknowledge, onResolve, compact = false }: AlertCardProps) {
  const severity = alert.severity as keyof typeof SEVERITY_STYLES;
  const style = SEVERITY_STYLES[severity] || SEVERITY_STYLES.moderate;
  const color = RISK_COLORS[getRiskLevel(alert.riskScore || 0)];

  return (
    <div className={`border rounded-xl p-4 ${style.bg} ${severity === 'critical' ? 'animate-pulse-slow' : ''} transition-all hover:scale-[1.01]`}>
      <div className="flex items-start gap-3">
        <AlertTriangle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${style.icon}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className={`font-semibold text-sm ${style.title} leading-snug`}>{alert.title}</h3>
            <span className="text-2xl font-black flex-shrink-0" style={{ color }}>{alert.riskScore}</span>
          </div>
          
          {alert.location && (
            <div className="flex items-center gap-1 text-slate-400 text-xs mb-2">
              <MapPin className="w-3 h-3" />
              <span>{alert.location.name}, {alert.location.state}</span>
            </div>
          )}
          
          <p className="text-slate-400 text-xs mb-3 leading-relaxed">{alert.message}</p>

          {!compact && alert.factors?.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-medium text-slate-400 mb-1.5">Contributing Factors:</p>
              <ul className="space-y-1">
                {alert.factors.slice(0, 4).map((f: string, i: number) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-slate-300">
                    <span className="text-orange-400 mt-0.5 flex-shrink-0">▸</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!compact && alert.recommendations?.length > 0 && (
            <div className="mb-3 bg-slate-800/50 rounded-lg p-2.5">
              <p className="text-xs font-medium text-slate-300 mb-1.5">Recommended Actions:</p>
              <ul className="space-y-1">
                {alert.recommendations.slice(0, 3).map((r: string, i: number) => (
                  <li key={i} className="text-xs text-slate-400 leading-relaxed">{r}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-slate-500 text-xs">
              <Clock className="w-3 h-3" />
              <span>{new Date(alert.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex gap-2">
              {alert.status === 'active' && onAcknowledge && (
                <button
                  onClick={() => onAcknowledge(alert._id)}
                  className="text-xs px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
                >
                  Acknowledge
                </button>
              )}
              {alert.status !== 'resolved' && onResolve && (
                <button
                  onClick={() => onResolve(alert._id)}
                  className="text-xs px-3 py-1 rounded-lg bg-green-700/40 hover:bg-green-700/60 text-green-300 transition-colors flex items-center gap-1"
                >
                  <CheckCircle className="w-3 h-3" />
                  Resolve
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlertCard;
