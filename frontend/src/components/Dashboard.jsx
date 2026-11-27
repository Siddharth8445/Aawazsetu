import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  MapPin, 
  Building2, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  Edit2, 
  RefreshCw,
  Filter,
  UserCheck
} from 'lucide-react';

export function Dashboard({ onNewComplaintClick }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  const fetchComplaints = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/complaints');
      if (!res.ok) throw new Error('Failed to load complaints');
      const data = await res.json();
      setComplaints(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handlePatchStatus = async (id) => {
    if (!newStatus) return;
    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('Failed to update status');
      const updated = await res.json();
      setComplaints(prev => prev.map(c => c.id === id ? updated : c));
      setEditingId(null);
    } catch (e) {
      alert(e.message);
    }
  };

  const filtered = complaints.filter(c => {
    const matchesSearch = c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'All' || c.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Withdrawn by citizen':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'Details edited':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Registered':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      default:
        // Simulated statuses
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 italic';
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by ID, area, or issue..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          </div>
          <button
            type="button"
            onClick={fetchComplaints}
            title="Refresh Complaints"
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-700"
          >
            <option value="All">All Categories</option>
            <option value="Garbage collection">Garbage collection</option>
            <option value="Potholes/roads">Potholes/roads</option>
            <option value="Streetlight">Streetlight</option>
            <option value="Water leakage">Water leakage</option>
            <option value="Drainage/sanitation">Drainage/sanitation</option>
          </select>

          <button
            type="button"
            onClick={onNewComplaintClick}
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs transition-all"
          >
            + New Voice Complaint
          </button>
        </div>
      </div>

      {/* Notice */}
      <div className="flex items-center gap-2 p-2.5 bg-slate-100 rounded-lg text-xs text-slate-600 border border-slate-200">
        <ShieldAlert className="w-3.5 h-3.5 text-slate-500 shrink-0" />
        <span>Saved in AwaazSetu. Not yet submitted to any government department.</span>
      </div>

      {/* Complaints List */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-500">Loading complaints from AwaazSetu database...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 text-xs">
          No complaints registered yet. Use the microphone or text box to file your first complaint!
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-sky-300 transition-all">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-sky-800 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
                      {item.id}
                    </span>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(item.status)}`}>
                      {item.status}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{item.title}</h4>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {item.category}
                  </span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                    item.urgency === 'High' ? 'bg-rose-100 text-rose-800 border-rose-200' : 'bg-slate-100 text-slate-800 border-slate-200'
                  }`}>
                    {item.urgency}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 mt-2 italic bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                "{item.description}"
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span className="font-medium text-slate-800">{item.location}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="truncate">{item.department}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                <span>Filed on: {item.created_at}</span>
                
                {editingId === item.id ? (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="text-xs px-2 py-1 rounded border border-slate-300 bg-white"
                    >
                      <optgroup label="Citizen-Owned Statuses">
                        <option value="Registered">Registered</option>
                        <option value="Details edited">Details edited</option>
                        <option value="Withdrawn by citizen">Withdrawn by citizen</option>
                      </optgroup>
                      <optgroup label="Simulated Demo Statuses">
                        <option value="In Progress (Demo only: simulated, not from any department)">
                          In Progress (Demo only: simulated, not from any department)
                        </option>
                        <option value="Resolved (Demo only: simulated, not from any department)">
                          Resolved (Demo only: simulated, not from any department)
                        </option>
                      </optgroup>
                    </select>
                    <button
                      type="button"
                      onClick={() => handlePatchStatus(item.id)}
                      className="px-2.5 py-1 bg-sky-600 text-white rounded text-xs font-semibold"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-2 py-1 text-slate-500 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setNewStatus(item.status);
                    }}
                    className="flex items-center gap-1 text-sky-600 hover:text-sky-800 font-semibold"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Update Status (PATCH)</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
