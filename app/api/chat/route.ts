import { NextRequest } from 'next/server';
import { tools } from '@/lib/tools';

const MOONSHOT_API_URL = 'https://api.moonshot.cn/v1/chat/completions';
const MOONSHOT_MODEL = 'moonshot-v1-128k'; // Kimi K2 Thinking model

interface Message {
  role: string;
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();
    const apiKey = process.env.MOONSHOT_API_KEY;

    if (!apiKey) {
      return new Response('MOONSHOT_API_KEY is not configured', { status: 500 });
    }

    // Create a TransformStream to handle SSE
    const encoder = new TextEncoder();
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();

    // Start the async process
    (async () => {
      try {
        const startTime = Date.now();
        let metrics = {
          thinkingTokens: 0,
          inputTokens: 0,
          outputTokens: 0,
          toolCalls: 0,
          elapsedTime: 0,
        };

        // Call Moonshot API with streaming
        const response = await fetch(MOONSHOT_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: MOONSHOT_MODEL,
            messages: messages,
            tools: tools,
            stream: true,
            temperature: 0.7,
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Moonshot API error:', errorText);
          await writer.write(
            encoder.encode(`data: ${JSON.stringify({
              type: 'error',
              data: { message: `API Error: ${response.statusText}` }
            })}\n\n`)
          );
          await writer.close();
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('No reader available');
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let fullContent = '';
        let currentToolCall: any = null;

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
                metrics.elapsedTime = Date.now() - startTime;
                await writer.write(
                  encoder.encode(`data: ${JSON.stringify({ type: 'metrics', data: metrics })}\n\n`)
                );
                await writer.write(
                  encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`)
                );
                continue;
              }

              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta;

                if (!delta) continue;

                // Handle thinking (reasoning) content
                if (delta.reasoning_content) {
                  await writer.write(
                    encoder.encode(`data: ${JSON.stringify({
                      type: 'thinking',
                      data: { content: delta.reasoning_content }
                    })}\n\n`)
                  );
                }

                // Handle regular content
                if (delta.content) {
                  fullContent += delta.content;
                  await writer.write(
                    encoder.encode(`data: ${JSON.stringify({
                      type: 'content',
                      data: { content: delta.content }
                    })}\n\n`)
                  );
                }

                // Handle tool calls
                if (delta.tool_calls) {
                  for (const toolCall of delta.tool_calls) {
                    const index = toolCall.index;

                    if (toolCall.id) {
                      currentToolCall = {
                        id: toolCall.id,
                        name: toolCall.function?.name || '',
                        arguments: '',
                      };
                    }

                    if (toolCall.function?.arguments) {
                      if (currentToolCall) {
                        currentToolCall.arguments += toolCall.function.arguments;
                      }
                    }

                    // When tool call is complete
                    if (toolCall.function && currentToolCall && currentToolCall.arguments) {
                      try {
                        const args = JSON.parse(currentToolCall.arguments);

                        await writer.write(
                          encoder.encode(`data: ${JSON.stringify({
                            type: 'tool_call',
                            data: {
                              id: currentToolCall.id,
                              name: currentToolCall.name,
                              arguments: args,
                              status: 'running'
                            }
                          })}\n\n`)
                        );

                        // Execute the tool
                        metrics.toolCalls++;
                        const toolResult = await executeToolOnServer(currentToolCall.name, args);

                        await writer.write(
                          encoder.encode(`data: ${JSON.stringify({
                            type: 'tool_result',
                            data: {
                              id: currentToolCall.id,
                              result: toolResult,
                              status: 'completed'
                            }
                          })}\n\n`)
                        );

                        currentToolCall = null;
                      } catch (err) {
                        console.error('Error parsing tool call:', err);
                      }
                    }
                  }
                }

                // Update metrics from usage
                if (parsed.usage) {
                  metrics.inputTokens = parsed.usage.prompt_tokens || 0;
                  metrics.outputTokens = parsed.usage.completion_tokens || 0;
                  metrics.thinkingTokens = parsed.usage.reasoning_tokens || 0;
                }
              } catch (err) {
                console.error('Error parsing SSE data:', err);
              }
            }
          }
        }

        await writer.close();
      } catch (error) {
        console.error('Streaming error:', error);
        await writer.write(
          encoder.encode(`data: ${JSON.stringify({
            type: 'error',
            data: { message: error instanceof Error ? error.message : 'Unknown error' }
          })}\n\n`)
        );
        await writer.close();
      }
    })();

    return new Response(stream.readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

async function executeToolOnServer(name: string, args: any): Promise<string> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

    const response = await fetch(`${baseUrl}/api/tools`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, arguments: args }),
    });

    if (!response.ok) {
      throw new Error(`Tool execution failed: ${response.statusText}`);
    }

    const result = await response.json();
    return JSON.stringify(result, null, 2);
  } catch (error) {
    console.error('Tool execution error:', error);
    return JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
}
