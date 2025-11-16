import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';

interface ResultsPanelProps {
  content: string;
}

export default function ResultsPanel({ content }: ResultsPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [content]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="bg-purple-600 text-white px-4 py-2 font-semibold">
        Results
      </div>
      <div
        ref={scrollRef}
        className="p-4 overflow-y-auto custom-scrollbar"
        style={{ height: '600px' }}
      >
        {content.length === 0 ? (
          <div className="text-gray-500 dark:text-gray-400 text-center py-8">
            Waiting for results...
          </div>
        ) : (
          <div className="prose dark:prose-invert max-w-none">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
