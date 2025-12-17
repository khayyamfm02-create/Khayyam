import React, { useState, useEffect, useRef } from 'react';
import SettingsBar from './components/SettingsBar';
import ChatMessage from './components/ChatMessage';
import CompareView from './components/CompareView';
import { AppState, Message, GroundingSource, CitationStyle } from './types';
import * as GeminiService from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    messages: [
      {
        id: 'welcome',
        role: 'model',
        content: 'سلام. من سامانه هوشمند «تحلیل رصدی» هستم.\n\nمن خبرگزاری‌ها و اندیشکده‌های جهان (با تمرکز ویژه بر آمریکای لاتین) را رصد کرده و گزارش‌های کامل تحلیلی به همراه استنادات دقیق بین‌المللی ارائه می‌دهم.\n\nموضوع مورد نظر خود را بفرمایید.',
      }
    ],
    input: '',
    isLoading: false,
    citationStyle: 'APA', // Default style
    theme: 'dark', // Default theme
    compareSelection: [],
    isComparing: false
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const apiKeyChecked = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!state.isComparing) {
        scrollToBottom();
    }
  }, [state.messages, state.isComparing]);

  // Ensure user has selected a Paid API Key (Required for Gemini 3 Pro)
  const ensureApiKeyForPro = async (): Promise<boolean> => {
    if (apiKeyChecked.current) return true;

    try {
        const aiStudio = (window as any).aistudio;
        if (aiStudio && aiStudio.hasSelectedApiKey) {
            const hasKey = await aiStudio.hasSelectedApiKey();
            if (!hasKey) {
                if (aiStudio.openSelectKey) {
                    await aiStudio.openSelectKey();
                    // Assume success after opening dialog to prevent race conditions/loops
                    apiKeyChecked.current = true;
                    return true; 
                }
                return false;
            }
            apiKeyChecked.current = true;
            return true;
        }
        apiKeyChecked.current = true;
        return true; 
    } catch (e) {
        console.error("API Key check failed", e);
        const aiStudioOnError = (window as any).aistudio;
        if (aiStudioOnError && aiStudioOnError.openSelectKey) {
            await aiStudioOnError.openSelectKey();
        }
        apiKeyChecked.current = true;
        return true;
    }
  };

  const toggleTheme = () => {
      setState(prev => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  };

  const handleSourceFeedback = (messageId: string, sourceIndex: number, feedback: 'up' | 'down') => {
    setState(prev => ({
      ...prev,
      messages: prev.messages.map(msg => {
        if (msg.id !== messageId || !msg.sources) return msg;
        
        const newSources = [...msg.sources];
        const currentFeedback = newSources[sourceIndex].feedback;
        
        // Toggle feedback
        newSources[sourceIndex] = {
            ...newSources[sourceIndex],
            feedback: currentFeedback === feedback ? undefined : feedback
        };
        
        return { ...msg, sources: newSources };
      })
    }));
  };

  const handleToggleSelect = (id: string) => {
    setState(prev => {
        const isSelected = prev.compareSelection.includes(id);
        if (isSelected) {
            return { ...prev, compareSelection: prev.compareSelection.filter(msgId => msgId !== id) };
        } else {
            if (prev.compareSelection.length >= 2) return prev; // Max 2
            return { ...prev, compareSelection: [...prev.compareSelection, id] };
        }
    });
  };

  const handleStartCompare = () => {
      if (state.compareSelection.length === 2) {
          setState(prev => ({ ...prev, isComparing: true }));
      }
  };

  const handleCloseCompare = () => {
      setState(prev => ({ ...prev, isComparing: false, compareSelection: [] }));
  };

  const handleSend = async () => {
    if (!state.input.trim() || state.isLoading) return;

    await ensureApiKeyForPro();

    const newMessageId = Date.now().toString();
    const userMessage: Message = {
      id: newMessageId,
      role: 'user',
      content: state.input,
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
      input: '',
    }));

    const aiMessageId = (Date.now() + 1).toString();
    const initialAiMessage: Message = {
      id: aiMessageId,
      role: 'model',
      content: '...',
      isLoading: true,
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, initialAiMessage]
    }));

    try {
      await GeminiService.performObservationalReport(
        userMessage.content, 
        state.citationStyle,
        (text, newSources) => {
          setState(prev => ({
              ...prev,
              messages: prev.messages.map(msg => {
                if (msg.id !== aiMessageId) return msg;

                let mergedSources = newSources;
                if (newSources && msg.sources) {
                    const feedbackMap = new Map<string, 'up'|'down'>();
                    msg.sources.forEach(s => {
                        if (s.feedback) feedbackMap.set(s.uri, s.feedback);
                    });
                    
                    if (feedbackMap.size > 0) {
                        mergedSources = newSources.map(ns => {
                            const fb = feedbackMap.get(ns.uri);
                            return fb ? { ...ns, feedback: fb } : ns;
                        });
                    }
                }

                return { ...msg, content: text, sources: mergedSources, isLoading: true };
              })
            }));
      });
      
      setState(prev => ({
        ...prev,
        messages: prev.messages.map(msg => 
            msg.id === aiMessageId ? { ...msg, isLoading: false } : msg
        )
      }));

    } catch (error) {
      console.error(error);
      setState(prev => ({
        ...prev,
        messages: prev.messages.map(msg => 
          msg.id === aiMessageId 
            ? { ...msg, content: 'متاسفانه در برقراری ارتباط با منابع رصدی خطایی رخ داد. لطفا مجددا تلاش کنید.', isLoading: false } 
            : msg
        ),
        isLoading: false
      }));
    } finally {
        setState(prev => ({...prev, isLoading: false}));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isDark = state.theme === 'dark';

  return (
    <div className={`flex flex-col h-screen font-sans transition-colors duration-300 ${isDark ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <SettingsBar 
        citationStyle={state.citationStyle}
        onCitationStyleChange={(style) => setState(prev => ({...prev, citationStyle: style}))}
        theme={state.theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
        <div className="max-w-4xl mx-auto flex flex-col justify-end min-h-full pb-16">
            {state.messages.map((msg) => (
                <ChatMessage 
                    key={msg.id} 
                    message={msg} 
                    theme={state.theme}
                    onSourceFeedback={handleSourceFeedback}
                    isSelected={state.compareSelection.includes(msg.id)}
                    onToggleSelect={handleToggleSelect}
                    selectionCount={state.compareSelection.length}
                />
            ))}
            {/* Loading Indicator */}
            {state.isLoading && state.messages[state.messages.length - 1].content === '...' && (
                <div className={`animate-pulse text-sm mb-4 font-bold flex items-center gap-2 ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                   <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></span>
                   در حال رصد منابع خبری و اندیشکده‌ها...
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Floating Action Button for Comparison */}
      {state.compareSelection.length === 2 && !state.isComparing && (
          <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 z-30 animate-bounce">
              <button 
                onClick={handleStartCompare}
                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white px-6 py-3 rounded-full shadow-xl font-bold transition-all transform hover:scale-105"
              >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>
                  شروع مقایسه (۲ مورد)
              </button>
          </div>
      )}

      {/* Comparison Overlay */}
      {state.isComparing && state.compareSelection.length === 2 && (
          <CompareView 
             messages={state.messages.filter(m => state.compareSelection.includes(m.id))}
             theme={state.theme}
             onClose={handleCloseCompare}
          />
      )}

      {/* Input Area */}
      <div className={`p-4 border-t transition-colors ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="max-w-4xl mx-auto">
          <div className={`relative flex items-end gap-2 rounded-xl border p-2 focus-within:ring-2 focus-within:ring-purple-500/50 transition-all ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
            <textarea
              value={state.input}
              onChange={(e) => setState(prev => ({...prev, input: e.target.value}))}
              onKeyDown={handleKeyDown}
              placeholder="موضوع مورد نظر برای گزارش تحلیلی رصدی را وارد کنید..."
              className={`w-full bg-transparent placeholder-slate-500 resize-none py-3 px-2 focus:outline-none max-h-32 text-right ${isDark ? 'text-white' : 'text-slate-900'}`}
              rows={1}
              style={{ minHeight: '48px' }}
            />

            <button
              onClick={handleSend}
              disabled={state.isLoading || !state.input.trim()}
              className="p-3 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-500 disabled:text-slate-300 text-white rounded-lg shadow-lg transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={state.isLoading ? "animate-spin" : ""}><path d={state.isLoading ? "M21 12a9 9 0 1 1-6.219-8.56" : "m5 12 7-7 7 7M12 19V5"}/></svg>
            </button>
          </div>
          <div className="text-center mt-2">
             <p className="text-[10px] text-slate-500">
               سامانه هوشمند تحلیل رصدی - نسخه حرفه‌ای
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;