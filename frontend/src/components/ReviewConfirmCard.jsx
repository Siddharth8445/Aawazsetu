import React, { useState } from 'react';
import { 
  CheckCircle, 
  X, 
  Edit3, 
  ShieldAlert, 
  MapPin, 
  Building2, 
  Clock, 
  AlertTriangle,
  Loader2
} from 'lucide-react';

export function ReviewConfirmCard({
  draft,
  onConfirm,
  onCancel,
  isSubmitting
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(draft.title || '');
  const [editedDescription, setEditedDescription] = useState(draft.description || '');
  const [editedCategory, setEditedCategory] = useState(draft.category || 'Garbage collection');
  const [editedLocation, setEditedLocation] = useState(draft.location || '');
  const [editedUrgency, setEditedUrgency] = useState(draft.urgency === 'High' ? 'High' : 'Normal');

  const categories = [
    "Garbage collection",
    "Potholes/roads",
    "Streetlight",
    "Water leakage",
    "Drainage/sanitation"
  ];

  const handleConfirmClick = () => {
    onConfirm({
      confirmed: true,
      title: editedTitle.trim(),
      description: editedDescription.trim(),
      category: editedCategory,
      location: editedLocation.trim(),
      suggested_department: draft.suggested_department,
      urgency: editedUrgency,
      days_unresolved: draft.days_unresolved,
      detected_script: draft.detected_script
    });
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-sky-600 shadow-md overflow-hidden my-4">
      {/* Header */}
      <div className="bg-sky-600 px-5 py-3 text-white flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">
            Step: Review & Confirm
          </span>
          <h3 className="text-base font-bold mt-1">
            Aapki complaint ready hai. Kya aap ise confirm karna chahte hain?
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setIsEditing(!isEditing)}
          className="text-xs bg-white text-sky-800 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1 hover:bg-sky-50 shadow-xs transition-all"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>{isEditing ? 'Done Editing' : 'Edit Details'}</span>
        </button>
      </div>

      <div className="p-5 space-y-4">
        {/* Title */}
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Complaint Title
          </label>
          {isEditing ? (
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-sm font-semibold rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          ) : (
            <p className="text-base font-bold text-slate-900 mt-0.5">{editedTitle}</p>
          )}
        </div>

        {/* Category & Urgency */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Civic Category
            </label>
            {isEditing ? (
              <select
                value={editedCategory}
                onChange={(e) => setEditedCategory(e.target.value)}
                className="w-full mt-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            ) : (
              <div className="mt-1">
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                  {editedCategory}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Urgency Level (Normal / High only)
            </label>
            {isEditing ? (
              <select
                value={editedUrgency}
                onChange={(e) => setEditedUrgency(e.target.value)}
                className="w-full mt-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white"
              >
                <option value="Normal">Normal (Standard civic issue)</option>
                <option value="High">High (Public Safety / Acute Hazard)</option>
              </select>
            ) : (
              <div className="mt-1 flex items-center gap-2">
                <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                  editedUrgency === 'High'
                    ? 'bg-rose-100 text-rose-800 border-rose-200'
                    : 'bg-slate-100 text-slate-800 border-slate-200'
                }`}>
                  {editedUrgency}
                </span>
                {draft.urgency_reason && (
                  <span className="text-[11px] text-rose-700 italic font-medium">
                    ({draft.urgency_reason})
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Location & Department */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1">
              <MapPin className="w-3.5 h-3.5 text-sky-600" />
              <span>Location / Landmark (Named Place)</span>
            </div>
            {isEditing ? (
              <input
                type="text"
                value={editedLocation}
                onChange={(e) => setEditedLocation(e.target.value)}
                placeholder="Sector / Colony / Landmark"
                className="w-full mt-1 px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
              />
            ) : (
              <p className="font-semibold text-slate-800">
                {editedLocation || <span className="text-rose-600 italic">Location required</span>}
              </p>
            )}
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1">
              <Building2 className="w-3.5 h-3.5 text-teal-600" />
              <span>Responsible Civic Department</span>
            </div>
            <p className="font-semibold text-slate-800">{draft.suggested_department}</p>
          </div>
        </div>

        {/* Full Description */}
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Full Description
          </label>
          {isEditing ? (
            <textarea spellCheck={false}
              rows={2}
              value={editedDescription}
              onChange={(e) => setEditedDescription(e.target.value)}
              className="w-full mt-1 p-2.5 text-xs rounded-lg border border-slate-300 focus:outline-none"
            />
          ) : (
            <p className="text-xs text-slate-700 mt-1 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
              "{editedDescription}"
            </p>
          )}
        </div>

        {/* Persistent Notice */}
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="font-medium">
            Saved in AwaazSetu. Not yet submitted to any government department.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-all"
          >
            Cancel / Start Over
          </button>

          <button
            type="button"
            onClick={handleConfirmClick}
            disabled={isSubmitting || !editedLocation.trim()}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving to AwaazSetu...</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Confirm & Register Complaint</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
