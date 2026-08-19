import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, AlertTriangle, Droplets, MapPin, TrendingUp, TrendingDown,
  Users, CheckCircle, Clock, BarChart3, ArrowUpRight
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import api from '../services/api';
import { RiskScoreBadge, RiskGauge } from '../components/RiskScoreBadge';
import { AlertCard } from '../components/AlertCard';
import { SimulateButton } from '../components/SimulateButton';
import { RISK_COLORS } from '../utils';

function StatCard({ icon: Icon, label, value, sub, color, link }: any) {
  const content = (
    <div className="stat-card group cursor-pointer hover:border-slate-700">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-4.5 h-4.5 text-white" size={18} />
        </div>
        {link && <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />}
      </div>
      <div className="text-2xl font-bold text-slate-100">{value}</div>
      <div className="text-sm font-medium text-slate-400">{label}</div>
      {sub && <div className="text-xs text-slate-600 mt-0.5">{sub}</div>}
    </div>
  );
  return link ? <Link to={link}>{content}</Link> : content;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 shadow-xl">
        <p className="text-slate-400 text-xs mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} className="text-sm font-medium" style={{ color: p.color }}>
            {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadStats = useCallback(async () => {
    try {
      const data = await api.dashboardStats();
      setStats(data);
    } catch (e) {
      console.error('Failed to load dashboard:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshKey]);

  const handleSimUpdate = () => setRefreshKey(k => k + 1);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const s = stats?.summary || {};
  const dist = stats?.riskDistribution || {};
  const trend = stats?.riskTrend || [];
  const waterStatus = stats?.waterStatus || {};

  const pieData = [
    { name: 'Low', value: dist.low || 0, color: RISK_COLORS.low },
    { name: 'Moderate', value: dist.moderate || 0, color: RISK_COLORS.moderate },
    { name: 'High', value: dist.high || 0, color: RISK_COLORS.high },
    { name: 'Critical', value: dist.critical || 0, color: RISK_COLORS.critical },
  ].filter(d => d.value > 0);

  const waterPieData = [
    { name: 'Safe', value: waterStatus.safe || 0, color: '#22c55e' },
    { name: 'Moderate', value: waterStatus.moderate || 0, color: '#eab308' },
    { name: 'Unsafe', value: waterStatus.unsafe || 0, color: '#ef4444' },
    { name: 'Untested', value: waterStatus.untested || 0, color: '#64748b' },
  ].filter(d => d.value > 0);

  return (
    <div className="p-5 lg:p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Health Monitoring Dashboard</h1>
          <p className="text-slate-500 text-sm">Northeast India — Water-Borne Disease Surveillance</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-900/20 border border-green-700/30">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-xs font-medium">Live Monitoring</span>
          </div>
          <button onClick={loadStats} className="btn-outline text-xs flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard icon={MapPin} label="Locations" value={s.totalLocations || 0} color="bg-blue-600" link="/locations" />
        <StatCard icon={AlertTriangle} label="Critical Zones" value={s.criticalLocations || 0} color="bg-red-600" sub="Immediate action" link="/alerts" />
        <StatCard icon={Activity} label="Active Alerts" value={s.activeAlerts || 0} color="bg-orange-600" link="/alerts" />
        <StatCard icon={Droplets} label="Water Sources" value={s.waterSources || 0} color="bg-cyan-600" link="/water-sources" />
        <StatCard icon={Users} label="Total Cases" value={s.totalCases || 0} color="bg-pink-600" sub="Last 30 days" link="/health-reports" />
        <StatCard icon={Clock} label="Pending Consults" value={s.pendingConsultations || 0} color="bg-violet-600" link="/consultations" />
      </div>

      {/* Simulate + Alerts Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <SimulateButton onUpdate={handleSimUpdate} />
        </div>
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-200 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-400" /> Active Alerts
            </h3>
            <Link to="/alerts" className="text-xs text-blue-400 hover:text-blue-300">View all →</Link>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {stats?.recentAlerts?.length > 0 ? stats.recentAlerts.map((alert: any) => (
              <div key={alert._id} className={`flex items-start gap-2 p-2 rounded-lg ${alert.severity === 'critical' ? 'bg-red-900/20 border border-red-700/30' : 'bg-orange-900/20 border border-orange-700/30'}`}>
                <span>{alert.severity === 'critical' ? '🔴' : '🟠'}</span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-200 truncate">{alert.location?.name}</p>
                  <p className="text-xs text-slate-500 truncate">{alert.title.replace(/🔴|🟠|⚠️/g, '').trim()}</p>
                </div>
                <span className={`text-xs font-bold flex-shrink-0 ${alert.severity === 'critical' ? 'text-red-400' : 'text-orange-400'}`}>{alert.riskScore}</span>
              </div>
            )) : (
              <div className="text-center py-4">
                <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-1" />
                <p className="text-slate-500 text-xs">No active alerts</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Risk Trend */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <h3 className="font-semibold text-slate-200 text-sm">7-Day Average Risk Trend</h3>
          </div>
          {trend.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="_id" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => v?.slice(5)} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="avgScore" name="Avg Risk Score" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-600 text-sm">No trend data available</div>
          )}
        </div>

        {/* Risk Distribution Pie */}
        <div className="card">
          <h3 className="font-semibold text-slate-200 text-sm mb-4">Risk Distribution</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={3} dataKey="value">
                    {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [`${v} locations`, n]} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                    <span className="text-slate-400">{d.name}: <span className="text-slate-200 font-medium">{d.value}</span></span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-40 flex items-center justify-center text-slate-600 text-sm">Loading...</div>
          )}
        </div>
      </div>

      {/* Top/Lowest Risk Tables */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Highest Risk */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-red-400" />
            <h3 className="font-semibold text-slate-200 text-sm">🔴 Highest Risk Locations</h3>
          </div>
          <div className="space-y-2">
            {stats?.topRisk?.map((loc: any, i: number) => (
              <Link key={loc._id} to={`/locations?id=${loc._id}`} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-700">
                <span className="text-slate-500 text-sm font-bold w-4">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{loc.name}</p>
                  <p className="text-xs text-slate-500">{loc.type} · {loc.state}</p>
                </div>
                <RiskGauge score={loc.currentRiskScore} size={44} />
              </Link>
            ))}
          </div>
        </div>

        {/* Lowest Risk */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-4 h-4 text-green-400" />
            <h3 className="font-semibold text-slate-200 text-sm">🟢 Lowest Risk Locations</h3>
          </div>
          <div className="space-y-2">
            {stats?.lowestRisk?.map((loc: any, i: number) => (
              <Link key={loc._id} to={`/locations?id=${loc._id}`} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-700">
                <span className="text-slate-500 text-sm font-bold w-4">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{loc.name}</p>
                  <p className="text-xs text-slate-500">{loc.type} · {loc.state}</p>
                </div>
                <RiskGauge score={loc.currentRiskScore} size={44} />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Water Source Distribution */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Droplets className="w-4 h-4 text-cyan-400" />
          <h3 className="font-semibold text-slate-200 text-sm">Water Source Safety Status</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Safe', value: waterStatus.safe || 0, color: 'bg-green-500/20 border-green-500/30 text-green-400', icon: '✅' },
            { label: 'Moderate', value: waterStatus.moderate || 0, color: 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400', icon: '⚠️' },
            { label: 'Unsafe', value: waterStatus.unsafe || 0, color: 'bg-red-500/20 border-red-500/30 text-red-400', icon: '❌' },
            { label: 'Untested', value: waterStatus.untested || 0, color: 'bg-slate-700/30 border-slate-600/30 text-slate-400', icon: '❓' },
          ].map(s => (
            <div key={s.label} className={`border rounded-xl p-3 ${s.color}`}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-xl font-bold">{s.value}</div>
              <div className="text-xs opacity-80">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
