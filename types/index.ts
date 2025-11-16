export interface ThinkingBlock {
  id: string;
  content: string;
  timestamp: number;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: string;
  result?: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  timestamp: number;
}

export interface Metrics {
  thinkingTokens: number;
  inputTokens: number;
  outputTokens: number;
  toolCalls: number;
  elapsedTime: number;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface StreamChunk {
  type: 'thinking' | 'tool_call' | 'tool_result' | 'content' | 'metrics' | 'done';
  data?: any;
}

export interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, any>;
      required: string[];
    };
  };
}
