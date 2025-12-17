import React, { useMemo } from 'react';
import { Theme } from '../types';

interface TimelineEvent {
  date: string;
  description: string;
  significance?: string;
}

interface Props {
  content: string;
  theme: Theme;
}

const VisualTimeline: React.FC<Props> = ({ content, theme }) => {
  const isDark = theme === 'dark';

  const events = useMemo(() => {
    const extractedEvents: TimelineEvent[] = [];
    
    // 1. Isolate the Timeline Section
    // Look for variations of "Strategic Timeline" or "گاه‌شمار راهبردی"
    // Matches section headers like "## 2. Strategic Timeline" or "**2. گاه‌شمار راهبردی**"
    const sectionRegex = /(?:^|\n)(?:#{1,3}\s*|\d+\.\s+\*\*)?(?:Strategic Timeline|گاه‌شمار راهبردی|گاه‌شمار|Timeline)(?:.*?)(\n[\s\S]*?)(?:$|\n#{1,3}\s|\n\d+\.\s+\*\*)/i;
    const match = content.match(sectionRegex);
    
    if (!match) return [];

    const sectionContent = match[1];
    
    // 2. Parse lines
    // Pattern: **[Date]**: Description (- Significance)?
    // Flexible pattern to catch Markdown lists with bold dates
    // Example: - **2024 (January)**: Event description - Significance
    const lineRegex = /(?:^|\n)\s*[-*]?\s*\*\*\[?([^\]]+)\]?\*\*[:\s]+(.*?)(?:\s[–-]\s*(.*))?$/gm;
    
    let lineMatch;
    while ((lineMatch = lineRegex.exec(sectionContent)) !== null) {
      extractedEvents.push({
        date: lineMatch[1].trim(),
        description: lineMatch[2].trim(),
        significance: lineMatch[3]?.trim()
      });
    }

    return extractedEvents;
  }, [content]);

  if (events.length === 0) return null;

  return (
    <div className={`my-6 p-6 rounded-xl border animate-fadeIn ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
      <h3 className={`text-lg font-bold mb-8 flex items-center gap-2 border-b pb-4 ${isDark ? 'text-orange-400 border-slate-700' : 'text-orange-600 border-slate-200'}`}>
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        گاه‌شمار گرافیکی رویدادها (Visual Timeline)
      </h3>
      
      <div className="relative border-r-2 border-slate-300 dark:border-slate-600 mr-3 space-y-8">
        {events.map((evt, idx) => (
          <div key={idx} className="relative pr-8 group">
            {/* Connector Line/Dot */}
            <div className={`absolute -right-[9px] top-1.5 w-4 h-4 rounded-full border-2 z-10 transition-colors duration-300
              ${isDark 
                ? 'bg-slate-900 border-orange-500 group-hover:bg-orange-500' 
                : 'bg-white border-orange-500 group-hover:bg-orange-500'}`} 
            />
            
            {/* Content Card */}
            <div className={`p-4 rounded-lg border transition-all duration-300 hover:shadow-md 
                ${isDark ? 'bg-slate-800 border-slate-700 hover:border-slate-500' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                
                {/* Date Tag */}
                <span className={`inline-block px-2.5 py-0.5 rounded text-sm font-bold mb-2 font-mono
                ${isDark ? 'bg-orange-900/30 text-orange-300' : 'bg-orange-100 text-orange-700'}`}>
                {evt.date}
                </span>

                {/* Description */}
                <p className={`text-sm font-bold mb-1 leading-relaxed ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                {evt.description}
                </p>

                {/* Significance */}
                {evt.significance && (
                <div className={`mt-2 text-xs flex items-start gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <svg className="w-4 h-4 shrink-0 opacity-70" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                    <span className="italic leading-relaxed">{evt.significance}</span>
                </div>
                )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VisualTimeline;