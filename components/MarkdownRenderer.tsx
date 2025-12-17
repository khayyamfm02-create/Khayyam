import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Theme } from '../types';

interface Props {
  content: string;
  theme: Theme;
}

const MarkdownRenderer: React.FC<Props> = ({ content, theme }) => {
  const isDark = theme === 'dark';

  // Styles based on theme
  const linkClass = "text-blue-500 hover:text-blue-400 underline";
  const pClass = `mb-4 leading-relaxed ${isDark ? 'text-slate-200' : 'text-slate-800'}`;
  const listClass = `list-disc mr-6 mb-4 ${isDark ? 'text-slate-200' : 'text-slate-800'}`;
  const orderedListClass = `list-decimal mr-6 mb-4 ${isDark ? 'text-slate-200' : 'text-slate-800'}`;
  const h1Class = `text-2xl font-bold mb-4 mt-6 ${isDark ? 'text-white' : 'text-slate-900'}`;
  const h2Class = `text-xl font-bold mb-3 mt-5 ${isDark ? 'text-gray-100' : 'text-slate-800'}`;
  const h3Class = `text-lg font-semibold mb-2 mt-4 ${isDark ? 'text-gray-200' : 'text-slate-700'}`;
  const blockquoteClass = `border-r-4 pr-4 italic my-4 ${isDark ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-600'}`;
  
  const codeInlineClass = `px-1 py-0.5 rounded text-sm font-mono ${isDark ? 'bg-gray-800 text-pink-400' : 'bg-gray-100 text-pink-600'}`;
  const codeBlockWrapperClass = `rounded-lg p-4 overflow-x-auto my-4 text-left font-mono text-sm ${isDark ? 'bg-gray-800 text-slate-200' : 'bg-gray-100 text-slate-800'}`;

  return (
    <div className="prose prose-sm md:prose-base max-w-none dir-rtl text-right">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
            a: ({node, ...props}) => <a {...props} className={linkClass} target="_blank" rel="noopener noreferrer" />,
            p: ({node, ...props}) => <p {...props} className={pClass} />,
            ul: ({node, ...props}) => <ul {...props} className={listClass} />,
            ol: ({node, ...props}) => <ol {...props} className={orderedListClass} />,
            li: ({node, ...props}) => <li {...props} className="mb-1" />,
            h1: ({node, ...props}) => <h1 {...props} className={h1Class} />,
            h2: ({node, ...props}) => <h2 {...props} className={h2Class} />,
            h3: ({node, ...props}) => <h3 {...props} className={h3Class} />,
            code: ({node, className, children, ...props}) => {
                const match = /language-(\w+)/.exec(className || '')
                const isInline = !match && !String(children).includes('\n');
                return isInline ? (
                    <code className={codeInlineClass} {...props}>
                        {children}
                    </code>
                ) : (
                    <div className={codeBlockWrapperClass} dir="ltr">
                        <code className={className} {...props}>
                            {children}
                        </code>
                    </div>
                )
            },
            blockquote: ({node, ...props}) => <blockquote {...props} className={blockquoteClass} />
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;