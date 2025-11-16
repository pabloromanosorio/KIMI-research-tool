import { ThinkingBlock } from '@/types';
import { useEffect, useRef } from 'react';

interface ThinkingPanelProps {
  thinking: ThinkingBlock[];
}

export default function ThinkingPanel({ thinking }: ThinkingPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thinking]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="bg-blue-600 text-white px-4 py-2 font-semibold">
        Thinking Process
      </div>
      <div
        ref={scrollRef}
        className="p-4 overflow-y-auto custom-scrollbar"
        style={{ height: '600px' }}
      >
        {thinking.length === 0 ? (
          <div className="text-gray-500 dark:text-gray-400 text-center py-8">
            Waiting for reasoning...
          </div>
        ) : (
          <div className="space-y-3">
            {thinking.map((block) => (
              <div
                key={block.id}
                className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded border-l-4 border-blue-500"
              >
                <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {block.content}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  {new Date(block.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
