# Kimi K2 Thinking Demo App

A web application that demonstrates the Kimi K2 Thinking model's extended reasoning and multi-tool capabilities. This app showcases real-time thinking processes, tool execution, and comprehensive research capabilities.

## Features

- **Real-time Thinking Display**: Watch the AI's reasoning process unfold in real-time
- **Multi-Tool Support**:
  - Web search using Tavily API
  - Data analysis with Python code execution
  - PDF report generation
- **Live Metrics**: Track thinking tokens, input/output tokens, tool calls, and elapsed time
- **Three-Column Layout**:
  - Left: Thinking/Reasoning process
  - Middle: Tool calls with arguments and results
  - Right: Final research report in markdown
- **Example Queries**: Pre-built research queries to get started quickly

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v3
- **UI**: React with server-side streaming
- **API**: Moonshot AI (Kimi K2 Thinking model)
- **Search**: Tavily API

## Prerequisites

- Node.js 18+ installed
- Moonshot API key ([Get it here](https://platform.moonshot.cn/))
- Tavily API key ([Get it here](https://tavily.com/))

## Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/pabloromanosorio/KIMI-research-tool.git
   cd KIMI-research-tool
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your API keys:
   ```
   MOONSHOT_API_KEY=your_moonshot_api_key_here
   TAVILY_API_KEY=your_tavily_api_key_here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open the app**:
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Example Queries

The app comes with three pre-built example queries:

1. **Productivity Tools Comparison**:
   "Research Notion, Obsidian, and Roam Research. Find pricing, create a comparison chart, and generate a PDF report."

2. **AI Coding Assistants Analysis**:
   "Analyze the top 3 AI coding assistants. Research pricing and features, create visualizations, and export a PDF."

3. **Cloud Storage Decision Matrix**:
   "Research cloud storage providers. Find pricing tiers, calculate cost per GB, create a chart, and generate a PDF decision matrix."

### Custom Queries

You can enter any research query in the text area. The AI will:
1. Break down the query and show its thinking process
2. Execute necessary tool calls (web search, data analysis, etc.)
3. Generate a comprehensive research report

### Understanding the Interface

- **Metrics Panel**: Shows real-time statistics about the ongoing research
  - Thinking Tokens: Tokens used for reasoning
  - Input/Output Tokens: Standard model token usage
  - Tool Calls: Number of tools executed
  - Elapsed Time: Total processing time

- **Thinking Panel** (Left, Blue): Displays the AI's internal reasoning process as it formulates responses

- **Tool Calls Panel** (Middle, Green): Shows all tool executions with:
  - Tool name and status
  - Input arguments
  - Execution results

- **Results Panel** (Right, Purple): Displays the final research report in formatted markdown

## Project Structure

```
KIMI-research-tool/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   └── route.ts          # Moonshot API streaming endpoint
│   │   └── tools/
│   │       └── route.ts          # Tool execution endpoint
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main page component
├── components/
│   ├── MetricsPanel.tsx          # Metrics display component
│   ├── ThinkingPanel.tsx         # Thinking process display
│   ├── ToolCallsPanel.tsx        # Tool calls display
│   └── ResultsPanel.tsx          # Results display
├── lib/
│   └── tools.ts                  # Tool definitions and utilities
├── types/
│   └── index.ts                  # TypeScript type definitions
├── .env.example                  # Environment variables template
├── next.config.js                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
└── package.json                  # Project dependencies
```

## Available Tools

### 1. web_search
Searches the web using Tavily API for up-to-date information.

**Parameters**:
- `query` (string, required): The search query
- `max_results` (number, optional): Maximum results to return (default: 5)

### 2. analyze_data
Executes Python code for data analysis and visualization.

**Parameters**:
- `code` (string, required): Python code to execute
- `data` (object, optional): Data to pass to Python environment

**Note**: For the demo, this simulates Python execution. In production, you'd need a proper Python execution environment.

### 3. create_pdf_report
Generates professional PDF research reports.

**Parameters**:
- `title` (string, required): Report title
- `content` (string, required): Markdown content for the report
- `author` (string, optional): Report author name

## Development

### Building for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## API Configuration

### Moonshot API

The app uses the Moonshot API with the following configuration:
- Model: `moonshot-v1-128k` (Kimi K2 Thinking model)
- Streaming: Enabled
- Temperature: 0.7
- Tools: Enabled with function calling

### Tavily API

Web search is powered by Tavily's advanced search API with:
- Search depth: Advanced
- Answer inclusion: Enabled
- Raw content: Disabled (for cleaner results)

## Troubleshooting

### API Key Errors

If you see "MOONSHOT_API_KEY is not configured" or "TAVILY_API_KEY is not configured":
1. Ensure you've created a `.env` file in the project root
2. Verify your API keys are correctly copied
3. Restart the development server after adding environment variables

### Streaming Issues

If the streaming doesn't work:
1. Check browser console for errors
2. Verify your internet connection
3. Ensure your Moonshot API key has sufficient credits

### Tool Execution Failures

If tool calls fail:
1. Check the Tool Calls panel for error messages
2. Verify your Tavily API key is valid
3. Check browser network tab for API request failures

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Acknowledgments

- [Moonshot AI](https://www.moonshot.cn/) for the Kimi K2 Thinking model
- [Tavily](https://tavily.com/) for web search capabilities
- [Next.js](https://nextjs.org/) for the amazing framework
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
