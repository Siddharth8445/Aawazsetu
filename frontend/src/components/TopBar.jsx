import React, { useState, useEffect } from 'react';
import { Menu, Wifi, WifiOff, Globe2 } from 'lucide-react';

export function TopBar({ 
  currentTab, 
  language, 
  onLanguageChange, 
  onOpenMobile 
}) {
  const [serverOnline, setServerOnline] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const checkHealth = async () => {
      try {
        const res = await fetch('/api/health');
        if (isMounted) {
          setServerOnline(res.ok);
        }
      } catch (e) {
        if (isMounted) {
          setServerOnline(false);
        }
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 15000); // Check every 15s
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const getPageInfo = () => {
    switch (currentTab) {
      case 'dashboard':
        return {
          title: 'Civic Analytics Dashboard',
          subtitle: 'Live verified overview from local SQLite registry'
        };
      case 'new-complaint':
        return {
          title: 'Voice Complaint Registration',
          subtitle: 'Speak in Hindi, Hinglish or English with live verification'
        };
      case 'history':
        return {
          title: 'Complaint History & Registry',
          subtitle: 'Citizen-owned records and official AwaazSetu reference IDs'
        };
      default:
        return {
          title: 'AwaazSetu',
          subtitle: 'Voice-first civic assistant for India'
        };
    }
  };

  const { title, subtitle } = getPageInfo();

  const languageOptions = [
    { id: 'hi-IN', label: 'हिंदी', note: 'Devanagari' },
    { id: 'hinglish', label: 'Hinglish', note: 'Romanized' },
    { id: 'en-IN', label: 'English', note: 'Indian English' }
  ];

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile trigger & Page Info */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobile}
            className="p-2 -ml-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 md:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate tracking-tight">
              {title}
            </h2>
            <p className="text-xs text-slate-500 truncate hidden sm:block">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right: Language Segmented Control & Server Status */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Language Segmented Control */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-2xs">
            <span className="hidden lg:flex items-center gap-1 text-[11px] font-semibold text-slate-500 px-2">
              <Globe2 className="w-3.5 h-3.5" />
              <span>Voice Mode:</span>
            </span>
            {languageOptions.map((opt) => {
              const active = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onLanguageChange(opt.id)}
                  className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? 'bg-white text-sky-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title={`${opt.label} (${opt.note})`}
                >
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Backend Status Indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-xs">
            {serverOnline === null ? (
              <span className="w-2 h-2 rounded-full bg-slate-300 animate-pulse" />
            ) : serverOnline ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-[11px] font-medium text-emerald-700 hidden sm:inline">
                  Server Online
                </span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="text-[11px] font-medium text-rose-700 hidden sm:inline">
                  Server Offline
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
