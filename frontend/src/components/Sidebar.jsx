import React from 'react';
import { 
  LayoutDashboard, 
  Mic, 
  FileText, 
  ShieldAlert, 
  Activity, 
  X,
  Radio
} from 'lucide-react';

export function Sidebar({ 
  currentTab, 
  onSelectTab, 
  mobileOpen, 
  onCloseMobile 
}) {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Overview & Civic Metrics'
    },
    {
      id: 'new-complaint',
      label: 'New Complaint',
      icon: Mic,
      description: 'Voice & Text Studio'
    },
    {
      id: 'history',
      label: 'Complaint History',
      icon: FileText,
      description: 'Your saved complaints'
    }
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 flex items-center justify-center text-white shadow-sm">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">
                Awaaz<span className="text-sky-600">Setu</span>
              </h1>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-1">
                Civic Voice AI
              </span>
            </div>
          </div>

          {/* Mobile close button */}
          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Tagline */}
        <p className="text-xs text-slate-600 mt-3 font-medium leading-relaxed italic">
          "Your Voice. Your Complaint. Your Community."
        </p>

        {/* Hackathon Badge */}
        <div className="mt-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-100 text-sky-800 text-[11px] font-semibold">
          <Activity className="w-3 h-3 text-sky-600 shrink-0" />
          <span className="truncate">Scaler x Wispr Flow</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
        <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Workspace Navigation
        </p>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                if (mobileOpen) onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all ${
                isActive
                  ? 'bg-sky-600 text-white font-semibold shadow-xs shadow-sky-600/30'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
              <div className="flex-1 min-w-0">
                <div className="text-xs leading-none">{item.label}</div>
                <div className={`text-[10px] mt-0.5 truncate ${isActive ? 'text-sky-100' : 'text-slate-400'}`}>
                  {item.description}
                </div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer Notice */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/80">
        <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-900 text-[11px] leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="font-medium">
            Saved in AwaazSetu. Not yet submitted to any government department.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar (~240px / w-60) */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div 
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
