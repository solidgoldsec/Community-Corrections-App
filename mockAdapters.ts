/**
 * AccessibilityBar - WCAG 2.2 AA Compliance Controls
 */

import React from 'react';
import { Eye, Type, BookOpen, Globe, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react';
import { store } from '../../services/store';
import { SystemSettings } from '../../types';

interface Props {
  settings: SystemSettings;
  onOpenEmergencyModal: () => void;
}

export const AccessibilityBar: React.FC<Props> = ({ settings, onOpenEmergencyModal }) => {
  return (
    <div className="bg-slate-900 text-slate-100 text-xs px-4 py-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-inner">
      <div className="flex items-center gap-2 font-medium">
        <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold uppercase px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> WCAG 2.2 AA Active
        </span>
        <span className="hidden sm:inline text-slate-400">Accessibility & Language Controls:</span>
      </div>

      <div className="flex items-center flex-wrap gap-2">
        {/* High Contrast Toggle */}
        <button
          onClick={() => store.updateSettings({ highContrastMode: !settings.highContrastMode })}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-colors ${
            settings.highContrastMode
              ? 'bg-amber-400 text-slate-950 font-bold'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
          }`}
          aria-label="Toggle High Contrast Mode"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>High Contrast</span>
        </button>

        {/* Large Text Toggle */}
        <button
          onClick={() => store.updateSettings({ largeTextMode: !settings.largeTextMode })}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-colors ${
            settings.largeTextMode
              ? 'bg-sky-400 text-slate-950 font-bold'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
          }`}
          aria-label="Toggle Large Text Size"
        >
          <Type className="w-3.5 h-3.5" />
          <span>Large Text</span>
        </button>

        {/* Plain Language Mode */}
        <button
          onClick={() => store.updateSettings({ plainLanguageMode: !settings.plainLanguageMode })}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-colors ${
            settings.plainLanguageMode
              ? 'bg-emerald-400 text-slate-950 font-bold'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
          }`}
          aria-label="Toggle Plain Language Mode"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Plain English</span>
        </button>

        {/* Language Selector */}
        <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded">
          <Globe className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={settings.selectedLanguage}
            onChange={(e) => store.updateSettings({ selectedLanguage: e.target.value as any })}
            className="bg-transparent text-slate-200 text-xs outline-none cursor-pointer"
            aria-label="Select Language Resource"
          >
            <option value="en" className="bg-slate-900 text-slate-200">English (Standard)</option>
            <option value="en_plain" className="bg-slate-900 text-slate-200">English (Simple Words)</option>
            <option value="indigenous_resource" className="bg-slate-900 text-slate-200">First Nations Language Guide</option>
          </select>
        </div>

        {/* Emergency SOS Button */}
        <button
          onClick={onOpenEmergencyModal}
          className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1 rounded flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 ml-2"
          aria-label="Emergency and Assistance Instructions"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Emergency & Help</span>
        </button>
      </div>
    </div>
  );
};
