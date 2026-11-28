import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  MapPin, 
  Building2, 
  Clock, 
  ShieldAlert, 
  Edit3, 
  Save, 
  Loader2,
  Trash2
} from 'lucide-react';

export function ComplaintDetailDrawer({ 
  complaint, 
  onClose, 
  onUpdateComplaint 
}) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editLocation, setEditLocation] = useState(complaint?.location || '');
  const [editStatus, setEditStatus] = useState(complaint?.status || 'Registered');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  if (!complaint) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(complaint.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSavePatch = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: editLocation.trim(),
          status: editStatus
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Failed to update complaint');
      }

      const updated = await res.json();
      onUpdateComplaint(updated);
      setIsEditing(false);
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setIsSaving(false);
    }
  };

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
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-lg bg-white shadow-2xl flex flex-col h-full z-10 animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-sky-800 bg-sky-100/80 px-2.5 py-1 rounded-md border border-sky-200">
                {complaint.id}
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                title="Copy Reference ID"
                className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              {copied && <span className="text-[10px] text-emerald-600 font-bold">Copied!</span>}
            </div>
            <h3 className="text-sm font-bold text-slate-900 mt-1.5 leading-snug">
              {complaint.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Status & Urgency */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Lifecycle Status
              </span>
              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(complaint.status)}`}>
                {complaint.status}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Urgency Level
              </span>
              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${
                complaint.urgency === 'High'
                  ? 'bg-rose-100 text-rose-800 border-rose-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}>
                {complaint.urgency}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Full Citizen Statement
            </span>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 italic leading-relaxed">
              "{complaint.description}"
            </div>
          </div>

          {/* Location & Department */}
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1">
                <MapPin className="w-3.5 h-3.5 text-sky-600" />
                <span>Named Location / Area</span>
              </div>
              {isEditing ? (
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full mt-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                />
              ) : (
                <p className="font-semibold text-slate-900">{complaint.location}</p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1">
                <Building2 className="w-3.5 h-3.5 text-teal-600" />
                <span>Responsible Department</span>
              </div>
              <p className="font-semibold text-slate-900">{complaint.department}</p>
            </div>
          </div>

          {/* Inline PATCH Status Update */}
          {isEditing && (
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-2.5">
              <span className="text-xs font-bold text-sky-900 block">
                Update Status (PATCH /api/complaints/{complaint.id})
              </span>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-sky-300 bg-white"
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

              {saveError && (
                <p className="text-xs text-rose-600 font-medium">{saveError}</p>
              )}
            </div>
          )}

          {/* Audit Timestamp */}
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>Persisted in SQLite at: {complaint.created_at}</span>
          </div>

          {/* Mandatory Visible Notice */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="font-medium">
              Saved in AwaazSetu. Not yet submitted to any government department.
            </p>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePatch}
                disabled={isSaving || !editLocation.trim()}
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save Changes (PATCH)</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit / Update Status</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold text-xs"
              >
                Close
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
