import { ToolCall } from '@/types';
import { useEffect, useRef } from 'react';

interface ToolCallsPanelProps {
  toolCalls: ToolCall[];
}

export default function ToolCallsPanel({ toolCalls }: ToolCallsPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [toolCalls]);

  const getStatusColor = (status: ToolCall['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 dark:bg-gray-700 border-gray-400';
      case 'running':
        return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500';
      case 'completed':
        return 'bg-green-50 dark:bg-green-900/20 border-green-500';
      case 'error':
        return 'bg-red-50 dark:bg-red-900/20 border-red-500';
    }
  };

  const getStatusIcon = (status: ToolCall['status']) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'running':
        return '⚙️';
      case 'completed':
        return '✅';
      case 'error':
        return '❌';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="bg-green-600 text-white px-4 py-2 font-semibold">
        Tool Calls
      </div>
      <div
        ref={scrollRef}
        className="p-4 overflow-y-auto custom-scrollbar"
        style={{ height: '600px' }}
      >
        {toolCalls.length === 0 ? (
          <div className="text-gray-500 dark:text-gray-400 text-center py-8">
            No tool calls yet...
          </div>
        ) : (
          <div className="space-y-3">
            {toolCalls.map((call) => (
              <div
                key={call.id}
                className={`p-3 rounded border-l-4 ${getStatusColor(call.status)}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-gray-800 dark:text-gray-200">
                    {getStatusIcon(call.status)} {call.name}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(call.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                <div className="text-xs mb-2">
                  <div className="text-gray-600 dark:text-gray-400 font-semibold mb-1">
                    Arguments:
                  </div>
                  <pre className="bg-gray-100 dark:bg-gray-700 p-2 rounded overflow-x-auto text-gray-800 dark:text-gray-200">
                    {call.arguments}
                  </pre>
                </div>
                {call.result && (
                  <div className="text-xs">
                    <div className="text-gray-600 dark:text-gray-400 font-semibold mb-1">
                      Result:
                    </div>
                    <pre className="bg-gray-100 dark:bg-gray-700 p-2 rounded overflow-x-auto max-h-40 text-gray-800 dark:text-gray-200">
                      {call.result}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
