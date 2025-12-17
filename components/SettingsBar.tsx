import React from 'react';
import { CitationStyle, Theme } from '../types';

interface Props {
  citationStyle: CitationStyle;
  onCitationStyleChange: (style: CitationStyle) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

const SettingsBar: React.FC<Props> = ({ citationStyle, onCitationStyleChange, theme, onToggleTheme }) => {
  const isDark = theme === 'dark';

  return (
    <div className={`flex flex-col md:flex-row items-center justify-between p-4 border-b gap-4 sticky top-0 z-20 shadow-md transition-colors duration-300
        ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
      
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg shadow-lg ${isDark ? 'bg-purple-600 shadow-purple-500/20' : 'bg-purple-500 shadow-purple-400/20'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
        </div>
        <div>
            <h1 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>موتور تحلیل رصدی پیشرفته (Mega Report)</h1>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>جستجوی وسیع در ۱۰۰+ منبع | گزارش‌های ۵۰۰۰ واژه‌ای</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme Toggle Button */}
        <button 
            onClick={onToggleTheme}
            className={`p-2 rounded-full transition-colors ${isDark ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            title={isDark ? "تغییر به حالت روشن" : "تغییر به حالت تاریک"}
        >
            {isDark ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            )}
        </button>

        <div className={`flex items-center gap-2 rounded px-3 py-1.5 border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
            <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>شیوه استناد:</span>
            <select 
                value={citationStyle}
                onChange={(e) => onCitationStyleChange(e.target.value as CitationStyle)}
                className={`bg-transparent text-xs focus:outline-none cursor-pointer font-bold ${isDark ? 'text-purple-300' : 'text-purple-600'}`}
            >
                <option value="APA" className="bg-slate-800 text-slate-200">APA</option>
                <option value="MLA" className="bg-slate-800 text-slate-200">MLA</option>
                <option value="Chicago" className="bg-slate-800 text-slate-200">Chicago</option>
            </select>
        </div>
         <span className={`text-xs font-mono px-3 py-1.5 rounded-full border hidden sm:inline-block ${
             isDark 
             ? 'text-purple-300 bg-purple-900/30 border-purple-800' 
             : 'text-purple-700 bg-purple-100 border-purple-200'
         }`}>
           Gemini 3 Pro
         </span>
      </div>
    </div>
  );
};

export default SettingsBar;