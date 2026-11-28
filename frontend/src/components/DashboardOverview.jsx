import React, { useState, useEffect } from 'react';
import { 
  Mic, 
  ArrowRight, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  MapPin, 
  Building2, 
  Layers, 
  FolderKanban,
  FileCheck
} from 'lucide-react';

export function DashboardOverview({ onNavigateNewComplaint, onNavigateHistory }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/complaints')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (isMounted) {
          setComplaints(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  // Compute metrics strictly from real data
  const totalCount = complaints.length;

  const todayStr = new Date().toISOString().split('T')[0];
  const registeredTodayCount = complaints.filter(c => 
    c.created_at && c.created_at.startsWith(todayStr)
  ).length;

  const highUrgencyCount = complaints.filter(c => c.urgency === 'High').length;

  const categories = [
    { name: 'Garbage collection', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    { name: 'Potholes/roads', color: 'bg-amber-50 text-amber-800 border-amber-200' },
    { name: 'Streetlight', color: 'bg-blue-50 text-blue-800 border-blue-200' },
    { name: 'Water leakage', color: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
    { name: 'Drainage/sanitation', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' }
  ];

  const categoryCounts = categories.map(cat => ({
    ...cat,
    count: complaints.filter(c => c.category === cat.name).length
  }));

  const recentComplaints = complaints.slice(0, 5);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Withdrawn by citizen':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'Details edited':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Registered':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      default:
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 italic';
    }
  };

  return (
    <div className="space-y-6">
      {/* Prominent CTA Hero Banner */}
      <section className="bg-gradient-to-r from-sky-600 via-sky-700 to-teal-600 rounded-2xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-sky-100 text-xs font-semibold backdrop-blur-xs">
            <Mic className="w-3.5 h-3.5 text-sky-200" />
            <span>Voice-First Civic Grievance Platform</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Speak your civic problem. We organize, verify & track it.
          </h2>
          <p className="text-xs sm:text-sm text-sky-100 leading-relaxed font-medium">
            Natural speech in Hindi, Hinglish, or English. You review and verify every field before anything is saved.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateNewComplaint}
          className="px-6 py-3.5 rounded-xl bg-white text-sky-800 hover:bg-sky-50 font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2.5 shrink-0 active:scale-98"
        >
          <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center">
            <Mic className="w-4 h-4" />
          </div>
          <span>Report a Problem by Voice</span>
          <ArrowRight className="w-4 h-4 text-sky-600" />
        </button>
      </section>

      {/* Summary KPI Cards (Strictly real data from SQLite) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Complaints */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Registered
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">
            {loading ? '-' : totalCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Verified records in SQLite</p>
        </div>

        {/* Registered Today */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Filed Today
            </span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">
            {loading ? '-' : registeredTodayCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Logged on current date</p>
        </div>

        {/* High Urgency Safety Hazards */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              High Urgency Hazards
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-rose-600 mt-2">
            {loading ? '-' : highUrgencyCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Safety hazards justified by facts</p>
        </div>
      </div>

      {/* Complaints by Category Breakdown */}
      <section className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-600" />
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Complaints by Civic Category
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-400">Canonical 5 Civic Domains</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {categoryCounts.map((cat) => (
            <div 
              key={cat.name} 
              className={`p-3.5 rounded-xl border flex flex-col justify-between ${cat.color}`}
            >
              <span className="text-xs font-semibold leading-tight">{cat.name}</span>
              <span className="text-2xl font-black mt-2">{loading ? '-' : cat.count}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Complaints Table */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Complaints</h3>
            <p className="text-xs text-slate-500 mt-0.5">Latest verified citizen grievances</p>
          </div>
          <button
            type="button"
            onClick={onNavigateHistory}
            className="text-xs font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1 transition-colors"
          >
            <span>View All in History</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading recent complaints...</div>
        ) : recentComplaints.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No complaints registered yet. Click "Report a Problem by Voice" above to record your first issue.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Ref ID</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Urgency</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Filed Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentComplaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-sky-800">{c.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900 max-w-xs truncate">{c.title}</td>
                    <td className="py-3 px-4 text-slate-600">{c.category}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-[150px] truncate">{c.location}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        c.urgency === 'High' 
                          ? 'bg-rose-100 text-rose-800 border-rose-200' 
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {c.urgency}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadge(c.status)}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400 font-mono text-[11px]">{c.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
