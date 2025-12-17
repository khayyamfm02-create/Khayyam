import React, { useRef, useState } from 'react';
import { Message, Theme } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import VisualTimeline from './VisualTimeline';

interface Props {
  message: Message;
  theme: Theme;
  onSourceFeedback?: (messageId: string, sourceIndex: number, feedback: 'up' | 'down') => void;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  selectionCount: number;
}

const ChatMessage: React.FC<Props> = ({ message, theme, onSourceFeedback, isSelected, onToggleSelect, selectionCount }) => {
  const isUser = message.role === 'user';
  const isDark = theme === 'dark';
  const contentRef = useRef<HTMLDivElement>(null);
  const [showTimeline, setShowTimeline] = useState(false);

  // Calculate Progress
  const wordCount = message.content ? message.content.trim().split(/\s+/).length : 0;
  const targetWords = 5000;
  const percent = Math.min(Math.round((wordCount / targetWords) * 100), 100);

  // Check if timeline might exist (simple heuristic to show button)
  const hasTimelineContent = !isUser && (message.content.includes('گاه‌شمار') || message.content.includes('Timeline'));

  // Dynamic Styles
  const baseContainerClass = isUser 
    ? (isDark ? 'bg-slate-700 text-white rounded-br-none' : 'bg-blue-600 text-white rounded-br-none') 
    : (isDark ? 'bg-slate-800 text-slate-100 rounded-bl-none border border-slate-700' : 'bg-white text-slate-800 rounded-bl-none border border-slate-200 shadow-sm');
  
  // Add highlight if selected
  const containerClass = isSelected 
    ? `${baseContainerClass} ring-2 ring-orange-500 ring-offset-2 ring-offset-slate-900`
    : baseContainerClass;
  
  const labelColor = isUser 
    ? (isDark ? 'text-slate-400' : 'text-blue-100')
    : (isDark ? 'text-slate-400' : 'text-slate-500');

  const progressBg = isDark ? 'bg-slate-900/50 border-purple-500/20' : 'bg-slate-50 border-purple-200';
  const progressText = isDark ? 'text-purple-300' : 'text-purple-700';
  const progressBarBg = isDark ? 'bg-slate-700' : 'bg-slate-200';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content).then(() => {
        alert('متن گزارش در حافظه کپی شد.');
    });
  };

  const handleDownloadWord = () => {
    if (!contentRef.current) return;
    
    // Create a simple HTML structure for Word
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' 
                          xmlns:w='urn:schemas-microsoft-com:office:word' 
                          xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Report</title>
        <style>
           body { font-family: Tahoma, Arial, sans-serif; direction: rtl; text-align: right; }
           p { margin-bottom: 10px; line-height: 1.5; }
        </style>
      </head><body>`;
    
    const content = contentRef.current.innerHTML;
    const footer = "</body></html>";
    const sourceHTML = header + content + footer;
    
    const blob = new Blob(['\ufeff', sourceHTML], {
      type: 'application/msword'
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report-${Date.now()}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = () => {
    if (!contentRef.current) return;
    const element = contentRef.current;
    
    const opt = {
      margin:       [10, 10, 10, 10], 
      filename:     `report-${Date.now()}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    const html2pdf = (window as any).html2pdf;
    if (html2pdf) {
        html2pdf().set(opt).from(element).save();
    } else {
        alert('کتابخانه PDF بارگذاری نشده است.');
    }
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-start' : 'justify-end'}`}>
      <div 
        className={`max-w-[95%] md:max-w-[90%] rounded-2xl p-5 shadow-lg transition-all duration-300 ${containerClass}`}
      >
        <div className={`flex items-center justify-between mb-3 border-b pb-2 ${isDark ? 'border-slate-600/50' : 'border-slate-200'}`}>
           <span className={`text-xs font-bold uppercase tracking-wider ${labelColor}`}>
             {isUser ? 'کاربر' : 'تحلیلگر هوشمند'}
           </span>
           <div className="flex gap-2 items-center">
               {!isUser && message.sources && (
                 <span className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                   {message.sources.length} منبع
                 </span>
               )}
               
               {/* Selection Checkbox */}
               <button 
                  onClick={() => onToggleSelect(message.id)}
                  className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded-full border transition-all
                    ${isSelected 
                        ? 'bg-orange-500 border-orange-600 text-white' 
                        : (isDark ? 'bg-slate-700 text-slate-400 border-slate-600 hover:bg-slate-600' : 'bg-slate-100 text-slate-500 border-slate-300 hover:bg-slate-200')
                    }
                    ${(!isSelected && selectionCount >= 2) ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                  disabled={!isSelected && selectionCount >= 2}
                  title="انتخاب برای مقایسه"
               >
                  {isSelected ? (
                     <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  ) : (
                     <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/></svg>
                  )}
                  {isSelected ? 'انتخاب شده' : 'مقایسه'}
               </button>
           </div>
        </div>

        {/* Progress Bar for AI generation */}
        {!isUser && message.isLoading && (
            <div className={`mb-4 rounded-lg p-3 border ${progressBg}`}>
                <div className={`flex justify-between text-xs mb-1 ${progressText}`}>
                    <span>پیشرفت تولید گزارش</span>
                    <span>{percent}٪ ({wordCount} / {targetWords} واژه)</span>
                </div>
                <div className={`w-full rounded-full h-2.5 ${progressBarBg}`}>
                    <div 
                        className="bg-purple-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
                        style={{ width: `${percent}%` }}
                    ></div>
                </div>
                <div className={`text-[10px] mt-1 text-center ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    در حال گسترش فصول و تحلیل داده‌ها...
                </div>
            </div>
        )}

        <div className="text-sm md:text-base leading-relaxed" ref={contentRef}>
          {isUser ? (
             <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
             <>
               {showTimeline && <VisualTimeline content={message.content} theme={theme} />}
               <MarkdownRenderer content={message.content} theme={theme} />
             </>
          )}
        </div>

        {!isUser && (
            <div className={`flex flex-wrap gap-2 mt-4 pt-3 border-t justify-end ${isDark ? 'border-slate-700/50' : 'border-slate-200'}`}>
                {/* Status indicator if finished but short */}
                {!message.isLoading && wordCount < 500 && wordCount > 0 && (
                     <span className="text-[10px] text-yellow-500 flex items-center ml-auto">
                        تکمیل شده (خلاصه) - {wordCount} واژه
                     </span>
                )}
                 {!message.isLoading && wordCount >= 500 && (
                     <span className="text-[10px] text-green-500 flex items-center ml-auto">
                        تکمیل شده - {wordCount} واژه
                     </span>
                )}
                
                {hasTimelineContent && (
                    <button 
                        onClick={() => setShowTimeline(!showTimeline)} 
                        className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded border transition-colors ${
                            showTimeline 
                            ? (isDark ? 'bg-orange-600 text-white border-orange-500' : 'bg-orange-500 text-white border-orange-400')
                            : (isDark ? 'bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-600' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300')
                        }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        {showTimeline ? 'مخفی کردن گاه‌شمار' : 'نمایش گرافیکی گاه‌شمار'}
                    </button>
                )}

                <button onClick={handleCopy} className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded border transition-colors ${isDark ? 'bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-600' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                    کپی متن
                </button>
                <button onClick={handleDownloadWord} className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded border transition-colors ${isDark ? 'bg-blue-900/40 hover:bg-blue-800/60 text-blue-200 border-blue-800/50' : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8"/><path d="M8 17h8"/><path d="M10 9h4"/></svg>
                    دانلود Word
                </button>
                <button onClick={handleDownloadPDF} className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded border transition-colors ${isDark ? 'bg-red-900/40 hover:bg-red-800/60 text-red-200 border-red-800/50' : 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                    دانلود PDF
                </button>
            </div>
        )}

        {!isUser && message.sources && message.sources.length > 0 && (
          <div className={`mt-4 pt-4 border-t ${isDark ? 'border-slate-600/50' : 'border-slate-200'}`}>
            <h4 className={`text-xs font-bold mb-2 flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"/></svg>
              منابع و استنادات بین‌المللی (هدف‌گذاری ۱۰۰+):
            </h4>
            <div className={`flex flex-wrap gap-2 max-h-60 overflow-y-auto p-2 rounded-lg border scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent ${isDark ? 'bg-slate-900/30 border-slate-700/50' : 'bg-slate-50 border-slate-200'}`}>
              {message.sources.map((source, idx) => (
                <div key={idx} className={`flex items-stretch rounded border transition-all max-w-full md:max-w-[48%] flex-grow group ${isDark ? 'bg-slate-900/80 border-slate-700 hover:border-purple-500/50' : 'bg-white border-slate-300 hover:border-purple-300'}`}>
                    <a
                      href={source.uri}
                      target="_blank"
                      rel="noreferrer"
                      className={`flex-grow text-[11px] px-3 py-1.5 truncate transition-colors block ${isDark ? 'text-slate-300 hover:text-purple-200' : 'text-slate-700 hover:text-purple-600'}`}
                      title={source.title}
                    >
                      <span className="opacity-50 ml-1">{idx + 1}.</span> {source.title}
                    </a>
                    <div className={`flex items-center px-1 border-r shrink-0 ${isDark ? 'border-slate-700/50 bg-slate-900/50' : 'border-slate-200 bg-slate-50'}`}>
                        <button 
                            onClick={() => onSourceFeedback?.(message.id, idx, 'up')}
                            className={`p-1 rounded transition-colors ${source.feedback === 'up' ? 'text-green-500' : (isDark ? 'text-slate-500 hover:text-green-300 hover:bg-slate-700' : 'text-slate-400 hover:text-green-600 hover:bg-slate-200')}`}
                            title="مفید بود"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
                        </button>
                        <button 
                            onClick={() => onSourceFeedback?.(message.id, idx, 'down')}
                            className={`p-1 rounded transition-colors ${source.feedback === 'down' ? 'text-red-500' : (isDark ? 'text-slate-500 hover:text-red-300 hover:bg-slate-700' : 'text-slate-400 hover:text-red-600 hover:bg-slate-200')}`}
                            title="مفید نبود"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>
                        </button>
                    </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;