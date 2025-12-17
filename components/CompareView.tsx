import React, { useState, useEffect, useRef } from 'react';
import { Message, Theme } from '../types';
import MarkdownRenderer from './MarkdownRenderer';

interface Props {
  messages: Message[];
  theme: Theme;
  onClose: () => void;
}

interface Section {
  title: string;
  content: string;
}

const CompareView: React.FC<Props> = ({ messages, theme, onClose }) => {
  const isDark = theme === 'dark';
  const [msg1, msg2] = messages;
  const [mode, setMode] = useState<'split' | 'analysis'>('split');
  const [syncScroll, setSyncScroll] = useState(true);

  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const isScrolling = useRef<'left' | 'right' | null>(null);

  // Extract sections logic
  const extractSections = (text: string): Section[] => {
    const lines = text.split('\n');
    const sections: Section[] = [];
    let currentTitle = 'مقدمه / بخش آغازین';
    let currentContent: string[] = [];

    const flush = () => {
      if (currentContent.length > 0) {
        sections.push({ title: currentTitle, content: currentContent.join('\n') });
      }
    };

    // Regex to find headers (Markdown headers or Bold numbered lists like "1. **Title**")
    const headerRegex = /^(#{1,3}\s+|(\d+\.\s+\*\*))(.*?)(\*\*|$)/;

    lines.forEach(line => {
      const match = line.match(headerRegex);
      if (match) {
        flush();
        // Clean title: remove markdown chars
        currentTitle = match[3].replace(/\*|#/g, '').trim(); 
        currentContent = [line];
      } else {
        currentContent.push(line);
      }
    });
    flush();
    return sections;
  };

  const sections1 = React.useMemo(() => extractSections(msg1.content), [msg1.content]);
  const sections2 = React.useMemo(() => extractSections(msg2.content), [msg2.content]);

  // Smart Alignment Logic: Match sections by title similarity instead of just index
  const alignedSections = React.useMemo(() => {
    const aligned: { title: string, content1?: string, content2?: string }[] = [];
    const usedIndices2 = new Set<number>();

    // Try to match sections from Report 1 to Report 2
    sections1.forEach(s1 => {
        // Clean titles for comparison (remove numbers, extra spaces)
        const cleanT1 = s1.title.replace(/^\d+[:.]\s*/, '').trim().toLowerCase();
        
        const idx2 = sections2.findIndex((s2, i) => {
            if (usedIndices2.has(i)) return false;
            const cleanT2 = s2.title.replace(/^\d+[:.]\s*/, '').trim().toLowerCase();
            return cleanT1 === cleanT2 || cleanT2.includes(cleanT1) || cleanT1.includes(cleanT2);
        });

        if (idx2 !== -1) {
            usedIndices2.add(idx2);
            aligned.push({
                title: s1.title,
                content1: s1.content,
                content2: sections2[idx2].content
            });
        } else {
             aligned.push({
                title: s1.title,
                content1: s1.content,
                content2: undefined
            });
        }
    });

    // Add remaining sections from Report 2
    sections2.forEach((s2, i) => {
        if (!usedIndices2.has(i)) {
             aligned.push({
                title: s2.title,
                content1: undefined,
                content2: s2.content
            });
        }
    });

    return aligned;
  }, [sections1, sections2]);

  // Scroll Sync Logic
  useEffect(() => {
    if (!syncScroll || mode !== 'split') return;

    const left = leftPanelRef.current;
    const right = rightPanelRef.current;

    if (!left || !right) return;

    const handleScrollLeft = () => {
      if (isScrolling.current === 'right') return;
      isScrolling.current = 'left';
      const percentage = left.scrollTop / (left.scrollHeight - left.clientHeight);
      if (!isNaN(percentage)) {
         right.scrollTop = percentage * (right.scrollHeight - right.clientHeight);
      }
      setTimeout(() => { isScrolling.current = null; }, 50);
    };

    const handleScrollRight = () => {
      if (isScrolling.current === 'left') return;
      isScrolling.current = 'right';
      const percentage = right.scrollTop / (right.scrollHeight - right.clientHeight);
      if (!isNaN(percentage)) {
          left.scrollTop = percentage * (left.scrollHeight - left.clientHeight);
      }
      setTimeout(() => { isScrolling.current = null; }, 50);
    };

    left.addEventListener('scroll', handleScrollLeft);
    right.addEventListener('scroll', handleScrollRight);

    return () => {
      left.removeEventListener('scroll', handleScrollLeft);
      right.removeEventListener('scroll', handleScrollRight);
    };
  }, [syncScroll, mode]);


  return (
    <div className={`fixed inset-0 z-50 flex flex-col ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {/* Header */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between p-3 border-b shadow-md gap-4 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isDark ? 'bg-orange-600' : 'bg-orange-500'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>
          </div>
          <div>
            <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>مقایسه تطبیقی گزارش‌ها</h2>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
               {mode === 'split' ? 'نمای کلی و خوانش همزمان' : 'تحلیل ساختاری و بخش‌به‌بخش'}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className={`flex items-center p-1 rounded-lg border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-300'}`}>
            <button
                onClick={() => setMode('split')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${mode === 'split' ? (isDark ? 'bg-slate-700 text-white shadow' : 'bg-white text-slate-800 shadow') : (isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')}`}
            >
                نمای کلی (Split)
            </button>
            <button
                onClick={() => setMode('analysis')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${mode === 'analysis' ? (isDark ? 'bg-orange-600 text-white shadow' : 'bg-orange-500 text-white shadow') : (isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')}`}
            >
                تحلیل بخش‌به‌بخش
            </button>
        </div>

        <div className="flex items-center gap-3">
             {mode === 'split' && (
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                    <input 
                        type="checkbox" 
                        checked={syncScroll} 
                        onChange={(e) => setSyncScroll(e.target.checked)}
                        className="rounded accent-orange-500"
                    />
                    <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>اسکرول همزمان</span>
                </label>
            )}
            <button 
                onClick={onClose}
                className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-200 text-slate-600'}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {mode === 'split' ? (
             <div className="flex h-full flex-col md:flex-row">
                {/* Left Panel */}
                <div ref={leftPanelRef} className={`flex-1 overflow-y-auto p-6 md:p-8 border-b md:border-b-0 md:border-l ${isDark ? 'border-slate-700 scrollbar-thumb-slate-600 scrollbar-track-slate-800' : 'border-slate-200 scrollbar-thumb-slate-300 scrollbar-track-slate-100'}`}>
                    <div className={`sticky top-0 z-10 mb-4 pb-2 border-b font-bold text-center flex justify-between ${isDark ? 'bg-slate-900 border-slate-700 text-orange-400' : 'bg-slate-50 border-slate-200 text-orange-600'}`}>
                        <span>گزارش اول ({msg1.role === 'user' ? 'کاربر' : 'تحلیلگر'})</span>
                        <span className="text-[10px] opacity-70 self-center">{msg1.content.length.toLocaleString()} کاراکتر</span>
                    </div>
                    <MarkdownRenderer content={msg1.content} theme={theme} />
                </div>

                {/* Right Panel */}
                <div ref={rightPanelRef} className={`flex-1 overflow-y-auto p-6 md:p-8 ${isDark ? 'scrollbar-thumb-slate-600 scrollbar-track-slate-800' : 'scrollbar-thumb-slate-300 scrollbar-track-slate-100'}`}>
                    <div className={`sticky top-0 z-10 mb-4 pb-2 border-b font-bold text-center flex justify-between ${isDark ? 'bg-slate-900 border-slate-700 text-blue-400' : 'bg-slate-50 border-slate-200 text-blue-600'}`}>
                         <span>گزارش دوم ({msg2.role === 'user' ? 'کاربر' : 'تحلیلگر'})</span>
                         <span className="text-[10px] opacity-70 self-center">{msg2.content.length.toLocaleString()} کاراکتر</span>
                    </div>
                    <MarkdownRenderer content={msg2.content} theme={theme} />
                </div>
                 {/* Divider visualization for desktop */}
                <div className={`hidden md:block absolute top-0 bottom-0 left-1/2 w-px -ml-[0.5px] pointer-events-none ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`}></div>
             </div>
        ) : (
            // Analysis Mode View
            <div className={`h-full overflow-y-auto p-4 md:p-8 ${isDark ? 'scrollbar-thumb-slate-600 scrollbar-track-slate-800' : 'scrollbar-thumb-slate-300 scrollbar-track-slate-100'}`}>
                {alignedSections.length === 0 && (
                     <div className="text-center py-20 opacity-50">
                        ساختار قابل شناسایی برای مقایسه بخش‌به‌بخش یافت نشد.
                     </div>
                )}
                {alignedSections.map((section, idx) => (
                    <div key={idx} className={`mb-8 rounded-xl border overflow-hidden ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
                        <div className={`p-3 text-center text-sm font-bold uppercase tracking-wider border-b ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                            {section.title}
                        </div>
                        <div className="flex flex-col md:flex-row">
                            <div className={`flex-1 p-4 border-b md:border-b-0 md:border-l relative ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                                <div className={`text-xs font-bold mb-2 flex justify-between ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                                    <span>گزارش ۱</span>
                                    {section.content1 && <span className="text-[9px] opacity-50 border px-1 rounded">موجود</span>}
                                </div>
                                {section.content1 ? (
                                    <MarkdownRenderer content={section.content1} theme={theme} />
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full min-h-[100px] text-center italic opacity-30">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                                        این بخش در گزارش اول یافت نشد
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 p-4 relative">
                                <div className={`text-xs font-bold mb-2 flex justify-between ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                                    <span>گزارش ۲</span>
                                    {section.content2 && <span className="text-[9px] opacity-50 border px-1 rounded">موجود</span>}
                                </div>
                                {section.content2 ? (
                                    <MarkdownRenderer content={section.content2} theme={theme} />
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full min-h-[100px] text-center italic opacity-30">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                                        این بخش در گزارش دوم یافت نشد
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default CompareView;