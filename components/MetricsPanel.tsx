import { Metrics } from '@/types';

interface MetricsPanelProps {
  metrics: Metrics;
}

export default function MetricsPanel({ metrics }: MetricsPanelProps) {
  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-4">
      <h2 className="text-lg font-semibold mb-3 text-gray-800 dark:text-gray-200">
        Metrics
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded">
          <div className="text-xs text-gray-600 dark:text-gray-400">Thinking Tokens</div>
          <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
            {metrics.thinkingTokens.toLocaleString()}
          </div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded">
          <div className="text-xs text-gray-600 dark:text-gray-400">Input Tokens</div>
          <div className="text-xl font-bold text-green-600 dark:text-green-400">
            {metrics.inputTokens.toLocaleString()}
          </div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded">
          <div className="text-xs text-gray-600 dark:text-gray-400">Output Tokens</div>
          <div className="text-xl font-bold text-purple-600 dark:text-purple-400">
            {metrics.outputTokens.toLocaleString()}
          </div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded">
          <div className="text-xs text-gray-600 dark:text-gray-400">Tool Calls</div>
          <div className="text-xl font-bold text-orange-600 dark:text-orange-400">
            {metrics.toolCalls}
          </div>
        </div>
        <div className="bg-pink-50 dark:bg-pink-900/20 p-3 rounded">
          <div className="text-xs text-gray-600 dark:text-gray-400">Elapsed Time</div>
          <div className="text-xl font-bold text-pink-600 dark:text-pink-400">
            {formatTime(metrics.elapsedTime)}
          </div>
        </div>
      </div>
    </div>
  );
}
