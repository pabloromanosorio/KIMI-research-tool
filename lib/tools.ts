import { ToolDefinition } from '@/types';

export const tools: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'web_search',
      description: 'Search the web for information using Tavily API. Returns relevant search results with titles, URLs, and content snippets.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'The search query to execute',
          },
          max_results: {
            type: 'number',
            description: 'Maximum number of results to return (default: 5)',
            default: 5,
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'analyze_data',
      description: 'Execute Python code for data analysis and visualization. Can create charts, perform calculations, and analyze data. Returns the execution result and any generated visualizations as base64 encoded images.',
      parameters: {
        type: 'object',
        properties: {
          code: {
            type: 'string',
            description: 'Python code to execute. Can use libraries like pandas, matplotlib, numpy, etc.',
          },
          data: {
            type: 'object',
            description: 'Optional data to pass to the Python environment as a JSON object',
          },
        },
        required: ['code'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_pdf_report',
      description: 'Generate a professional PDF research report from markdown content. Returns a download URL for the PDF.',
      parameters: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'The title of the PDF report',
          },
          content: {
            type: 'string',
            description: 'The markdown content to include in the report',
          },
          author: {
            type: 'string',
            description: 'Report author name (default: "Kimi K2 Research Assistant")',
            default: 'Kimi K2 Research Assistant',
          },
        },
        required: ['title', 'content'],
      },
    },
  },
];

export async function executeTool(name: string, args: any): Promise<string> {
  try {
    const response = await fetch('/api/tools', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, arguments: args }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error);
    }

    const result = await response.json();
    return JSON.stringify(result, null, 2);
  } catch (error) {
    console.error('Tool execution error:', error);
    throw error;
  }
}
