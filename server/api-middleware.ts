import type { Connect } from 'vite';
import Anthropic from '@anthropic-ai/sdk';
import { agentTools } from '../src/agent/tools';
import { SYSTEM_PROMPT } from '../src/agent/system-prompt';
import type { AgentRequest } from '../src/agent/agent';
import { fixBlocksInTemplate } from './block-fixer/block-fixer';

interface ArtboardSummary {
    id: string;
    label: string;
    type: string;
    slug: string;
}

function buildAnthropicMessages(
    request: AgentRequest
): Anthropic.MessageParam[] {
    const msgs: Anthropic.MessageParam[] = [];

    for (const msg of request.messages) {
        if (msg.role === 'user') {
            msgs.push({ role: 'user', content: msg.content });
        } else if (msg.role === 'assistant') {
            // Reconstruct assistant message with tool_use blocks if present
            const content: Anthropic.ContentBlock[] = [];

            if (msg.content) {
                content.push({ type: 'text', text: msg.content });
            }

            if (msg.toolCalls && msg.toolCalls.length > 0) {
                for (const tc of msg.toolCalls) {
                    content.push({
                        type: 'tool_use',
                        id: tc.id,
                        name: tc.name,
                        input: tc.input,
                    });
                }
                // Add assistant message with tool uses
                msgs.push({ role: 'assistant', content });

                // Add tool results as user message
                const toolResults: Anthropic.ToolResultBlockParam[] =
                    msg.toolCalls.map((tc) => ({
                        type: 'tool_result' as const,
                        tool_use_id: tc.id,
                        content: JSON.stringify({
                            success: true,
                            ...(tc.name === 'create_artboard'
                                ? { artboardId: 'created' }
                                : {}),
                        }),
                    }));
                msgs.push({ role: 'user', content: toolResults });
            } else {
                msgs.push({ role: 'assistant', content: msg.content });
            }
        }
    }

    return msgs;
}

export function apiMiddleware(): Connect.NextHandleFunction {
    return async (req, res, next) => {
        if (req.url !== '/api/chat' || req.method !== 'POST') {
            return next();
        }

        // Read request body
        let body = '';
        for await (const chunk of req) {
            body += chunk;
        }

        let request: AgentRequest;
        let apiKey: string;
        try {
            const parsed = JSON.parse(body);
            request = parsed;
            apiKey = parsed.apiKey;
            if (!apiKey) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(
                    JSON.stringify({ error: 'API key is required' })
                );
                return;
            }
        } catch {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Invalid request body' }));
            return;
        }

        const client = new Anthropic({ apiKey });

        // Set up SSE
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive',
        });

        const sendEvent = (event: string, data: unknown) => {
            res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        };

        try {
            let messages = buildAnthropicMessages(request);
            let artboards: ArtboardSummary[] = [...(request.artboards || [])];
            const allToolCalls: {
                id: string;
                name: string;
                input: Record<string, unknown>;
            }[] = [];
            let finalText = '';

            // Tool loop — keep calling until we get a non-tool response
            let maxIterations = 10;
            while (maxIterations-- > 0) {
                const response = await client.messages.create({
                    model: 'claude-sonnet-4-20250514',
                    max_tokens: 8192,
                    system: SYSTEM_PROMPT,
                    tools: agentTools,
                    messages,
                });

                // Extract text and tool use from response
                const textBlocks = response.content.filter(
                    (b): b is Anthropic.TextBlock => b.type === 'text'
                );
                const toolUseBlocks = response.content.filter(
                    (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use'
                );

                if (textBlocks.length > 0) {
                    finalText += textBlocks.map((b) => b.text).join('');
                    // Stream text chunks to client
                    sendEvent('text', {
                        text: textBlocks.map((b) => b.text).join(''),
                    });
                }

                if (toolUseBlocks.length === 0 || response.stop_reason === 'end_turn') {
                    // No more tools, we're done
                    break;
                }

                // Process tool calls
                const toolResults: Anthropic.ToolResultBlockParam[] = [];

                for (const toolUse of toolUseBlocks) {
                    const input = toolUse.input as Record<string, unknown>;
                    allToolCalls.push({
                        id: toolUse.id,
                        name: toolUse.name,
                        input,
                    });

                    let result: unknown;

                    switch (toolUse.name) {
                        case 'create_artboard': {
                            const artboardId = crypto.randomUUID();
                            // Validate and fix block content before sending to client
                            const rawContent = input.blockContent as string;
                            const fixResult = await fixBlocksInTemplate(rawContent);
                            if (fixResult.fixed) {
                                console.error(
                                    `[API] Block content fixed for "${input.label}" (${fixResult.issues.length} issue(s))`
                                );
                            }
                            const fixedInput = {
                                ...input,
                                blockContent: fixResult.html,
                                artboardId,
                            };
                            result = {
                                success: true,
                                artboardId,
                                blockValidation: {
                                    wasFixed: fixResult.fixed,
                                    issueCount: fixResult.issues.length,
                                    issues: fixResult.issues,
                                },
                            };
                            artboards.push({
                                id: artboardId,
                                label: input.label as string,
                                type: input.type as string,
                                slug: input.slug as string,
                            });
                            // Send fixed tool call to client for execution
                            sendEvent('tool_call', {
                                id: toolUse.id,
                                name: toolUse.name,
                                input: fixedInput,
                            });
                            break;
                        }
                        case 'update_artboard_content': {
                            // Validate and fix block content before sending to client
                            const rawUpdateContent = input.blockContent as string;
                            const updateFixResult =
                                await fixBlocksInTemplate(rawUpdateContent);
                            if (updateFixResult.fixed) {
                                console.error(
                                    `[API] Block content fixed for update (${updateFixResult.issues.length} issue(s))`
                                );
                            }
                            const fixedUpdateInput = {
                                ...input,
                                blockContent: updateFixResult.html,
                            };
                            result = {
                                success: true,
                                blockValidation: {
                                    wasFixed: updateFixResult.fixed,
                                    issueCount: updateFixResult.issues.length,
                                    issues: updateFixResult.issues,
                                },
                            };
                            sendEvent('tool_call', {
                                id: toolUse.id,
                                name: toolUse.name,
                                input: fixedUpdateInput,
                            });
                            break;
                        }
                        case 'list_artboards': {
                            result = { artboards };
                            break;
                        }
                        case 'delete_artboard': {
                            artboards = artboards.filter(
                                (a) => a.id !== input.artboardId
                            );
                            result = { success: true };
                            sendEvent('tool_call', {
                                id: toolUse.id,
                                name: toolUse.name,
                                input,
                            });
                            break;
                        }
                        case 'update_theme_settings': {
                            result = { success: true };
                            sendEvent('tool_call', {
                                id: toolUse.id,
                                name: toolUse.name,
                                input,
                            });
                            break;
                        }
                        default:
                            result = {
                                error: `Unknown tool: ${toolUse.name}`,
                            };
                    }

                    toolResults.push({
                        type: 'tool_result',
                        tool_use_id: toolUse.id,
                        content: JSON.stringify(result),
                    });
                }

                // Continue the conversation with tool results
                messages = [
                    ...messages,
                    { role: 'assistant' as const, content: response.content },
                    { role: 'user' as const, content: toolResults },
                ];
            }

            sendEvent('done', {
                text: finalText,
                toolCalls: allToolCalls,
            });
            res.end();
        } catch (error: unknown) {
            const message =
                error instanceof Error ? error.message : 'Unknown error';
            sendEvent('error', { error: message });
            res.end();
        }
    };
}
