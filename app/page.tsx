'use client';

import { useState, useRef } from 'react';
import MetricsPanel from '@/components/MetricsPanel';
import ThinkingPanel from '@/components/ThinkingPanel';
import ToolCallsPanel from '@/components/ToolCallsPanel';
import ResultsPanel from '@/components/ResultsPanel';
import { ThinkingBlock, ToolCall, Metrics } from '@/types';

const EXAMPLE_QUERIES = [
  'Research Notion, Obsidian, and Roam Research. Find pricing, create a comparison chart, and generate a PDF report.',
  'Analyze the top 3 AI coding assistants. Research pricing and features, create visualizations, and export a PDF.',
  'Research cloud storage providers. Find pricing tiers, calculate cost per GB, create a chart, and generate a PDF decision matrix.',
];

export default function Home() {
  const [query, setQuery] = useState('');
  const [thinking, setThinking] = useState<ThinkingBlock[]>([]);
  const [toolCalls, setToolCalls] = useState<ToolCall[]>([]);
  const [content, setContent] = useState('');
  const [metrics, setMetrics] = useState<Metrics>({
    thinkingTokens: 0,
    inputTokens: 0,
    outputTokens: 0,
    toolCalls: 0,
    elapsedTime: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    // Reset state
    setThinking([]);
    setToolCalls([]);
    setContent('');
    setMetrics({
      thinkingTokens: 0,
      inputTokens: 0,
      outputTokens: 0,
      toolCalls: 0,
      elapsedTime: 0,
    });
    setIsLoading(true);

    // Create abort controller
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: query,
            },
          ],
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No reader available');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();

            if (data === '[DONE]') {
              continue;
            }

            try {
              const parsed = JSON.parse(data);

              switch (parsed.type) {
                case 'thinking':
                  setThinking((prev) => [
                    ...prev,
                    {
                      id: `thinking-${Date.now()}-${Math.random()}`,
                      content: parsed.data.content,
                      timestamp: Date.now(),
                    },
                  ]);
                  break;

                case 'content':
                  setContent((prev) => prev + parsed.data.content);
                  break;

                case 'tool_call':
                  setToolCalls((prev) => {
                    const existing = prev.find((t) => t.id === parsed.data.id);
                    if (existing) {
                      return prev.map((t) =>
                        t.id === parsed.data.id
                          ? { ...t, status: parsed.data.status }
                          : t
                      );
                    }
                    return [
                      ...prev,
                      {
                        id: parsed.data.id,
                        name: parsed.data.name,
                        arguments: JSON.stringify(parsed.data.arguments, null, 2),
                        status: parsed.data.status,
                        timestamp: Date.now(),
                      },
                    ];
                  });
                  break;

                case 'tool_result':
                  setToolCalls((prev) =>
                    prev.map((t) =>
                      t.id === parsed.data.id
                        ? {
                            ...t,
                            result: parsed.data.result,
                            status: parsed.data.status,
                          }
                        : t
                    )
                  );
                  break;

                case 'metrics':
                  setMetrics(parsed.data);
                  break;

                case 'done':
                  setIsLoading(false);
                  break;

                case 'error':
                  console.error('Stream error:', parsed.data.message);
                  setIsLoading(false);
                  break;
              }
            } catch (err) {
              console.error('Error parsing SSE data:', err);
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request aborted');
      } else {
        console.error('Error:', error);
        alert('An error occurred. Please check your API keys and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
    }
  };

  const handleExampleClick = (exampleQuery: string) => {
    setQuery(exampleQuery);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Kimi K2 Thinking Demo
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Experience extended reasoning and multi-tool capabilities
          </p>
        </div>

        {/* Input Area */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label
                htmlFor="query"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Research Query
              </label>
              <textarea
                id="query"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Enter your research query..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={isLoading}
              />
            </div>

            {/* Example Prompts */}
            <div className="mb-4">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Example Queries:
              </div>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_QUERIES.map((example, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleExampleClick(example)}
                    disabled={isLoading}
                    className="px-3 py-1 text-sm bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Example {index + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Processing...' : 'Start Research'}
              </button>
              {isLoading && (
                <button
                  type="button"
                  onClick={handleStop}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Stop
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Metrics Panel */}
        <MetricsPanel metrics={metrics} />

        {/* Three Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ThinkingPanel thinking={thinking} />
          <ToolCallsPanel toolCalls={toolCalls} />
          <ResultsPanel content={content} />
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-600 dark:text-gray-400">
          <p>
            Powered by{' '}
            <a
              href="https://www.moonshot.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Moonshot AI
            </a>{' '}
            Kimi K2 Model
          </p>
        </div>
      </div>
    </div>
  );
}
