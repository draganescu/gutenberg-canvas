import { useState, useCallback, useRef } from 'react';
import { useCanvasStore } from '../store/canvas-store';
import { fixBlockContent } from '../utils/block-fixer';
import type { ChatMessage } from './agent';

const API_KEY_STORAGE_KEY = 'gutenberg-canvas-api-key';

export function getApiKey(): string {
    return localStorage.getItem(API_KEY_STORAGE_KEY) || '';
}

export function setApiKey(key: string): void {
    localStorage.setItem(API_KEY_STORAGE_KEY, key);
}

function findNextPosition(artboards: { position: { x: number; y: number }; size: { width: number } }[]): { x: number; y: number } {
    if (artboards.length === 0) return { x: 100, y: 100 };
    // Place new artboards to the right of the rightmost one
    let maxRight = 0;
    let yAtMax = 100;
    for (const a of artboards) {
        const right = a.position.x + a.size.width;
        if (right > maxRight) {
            maxRight = right;
            yAtMax = a.position.y;
        }
    }
    return { x: maxRight + 60, y: yAtMax + Math.random() * 100 - 50 };
}

export function useAgentChat() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const messagesRef = useRef<ChatMessage[]>([]);

    const sendMessage = useCallback(async (userText: string) => {
        const apiKey = getApiKey();
        if (!apiKey) {
            setError('Please set your Anthropic API key in settings.');
            return;
        }

        const userMessage: ChatMessage = {
            role: 'user',
            content: userText,
        };

        const updatedMessages = [...messagesRef.current, userMessage];
        messagesRef.current = updatedMessages;
        setMessages([...updatedMessages]);
        setIsLoading(true);
        setError(null);

        // Get current artboards for context
        const store = useCanvasStore.getState();
        const artboards = store.artboards.map((a) => ({
            id: a.id,
            label: a.label,
            type: a.type,
            slug: a.slug,
        }));

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: updatedMessages,
                    artboards,
                    apiKey,
                }),
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'API request failed');
            }

            // Process SSE stream
            const reader = response.body!.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            let assistantText = '';
            const toolCalls: ChatMessage['toolCalls'] = [];
            const createdArtboards: ChatMessage['createdArtboards'] = [];

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                let eventType = '';
                for (const line of lines) {
                    if (line.startsWith('event: ')) {
                        eventType = line.slice(7);
                    } else if (line.startsWith('data: ')) {
                        const data = JSON.parse(line.slice(6));

                        if (eventType === 'text') {
                            assistantText += data.text;
                            // Update message in real-time
                            const assistantMsg: ChatMessage = {
                                role: 'assistant',
                                content: assistantText,
                                toolCalls: [...toolCalls],
                                createdArtboards: [...createdArtboards],
                            };
                            setMessages([
                                ...updatedMessages,
                                assistantMsg,
                            ]);
                        } else if (eventType === 'tool_call') {
                            toolCalls.push({
                                id: data.id,
                                name: data.name,
                                input: data.input,
                            });
                            // Execute tool call against store
                            executeToolCall(data.name, data.input, createdArtboards);
                        } else if (eventType === 'error') {
                            throw new Error(data.error);
                        }
                    }
                }
            }

            // Final assistant message
            const finalMsg: ChatMessage = {
                role: 'assistant',
                content: assistantText,
                toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
                createdArtboards:
                    createdArtboards.length > 0
                        ? createdArtboards
                        : undefined,
            };

            const finalMessages = [...updatedMessages, finalMsg];
            messagesRef.current = finalMessages;
            setMessages([...finalMessages]);
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : 'Something went wrong';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const clearMessages = useCallback(() => {
        messagesRef.current = [];
        setMessages([]);
    }, []);

    return { messages, isLoading, error, sendMessage, clearMessages };
}

function executeToolCall(
    name: string,
    input: Record<string, unknown>,
    createdArtboards: { id: string; label: string }[]
) {
    const store = useCanvasStore.getState();

    switch (name) {
        case 'create_artboard': {
            const pos = findNextPosition(store.artboards);
            const type = input.type as 'template' | 'template-part' | 'pattern';
            const width = type === 'template' ? 600 : 500;
            // Validate and fix block content before adding to canvas
            const rawContent = input.blockContent as string;
            const fixResult = fixBlockContent(rawContent);
            if (fixResult.fixed) {
                console.log(
                    `[Agent] Block content fixed for "${input.label}" (${fixResult.issues.length} issue(s))`
                );
            }
            const artboard = store.addArtboard({
                id: input.artboardId as string,
                label: input.label as string,
                type,
                slug: input.slug as string,
                position: pos,
                size: { width, height: 0 },
                blockContent: fixResult.html,
                isNew: true,
                createdBy: 'agent',
            });
            createdArtboards.push({
                id: artboard.id,
                label: artboard.label,
            });

            // Auto-pan to the new artboard
            setTimeout(() => {
                const currentViewport = useCanvasStore.getState().viewport;
                store.setViewport({
                    panX: -pos.x * currentViewport.zoom + 200,
                    panY: -pos.y * currentViewport.zoom + 100,
                });
            }, 100);
            break;
        }
        case 'update_artboard_content': {
            const rawUpdateContent = input.blockContent as string;
            const updateFixResult = fixBlockContent(rawUpdateContent);
            if (updateFixResult.fixed) {
                console.log(
                    `[Agent] Block content fixed for update (${updateFixResult.issues.length} issue(s))`
                );
            }
            store.setArtboardContent(
                input.artboardId as string,
                updateFixResult.html
            );
            break;
        }
        case 'delete_artboard': {
            store.removeArtboard(input.artboardId as string);
            break;
        }
        case 'update_theme_settings': {
            store.setThemeSettings(
                input as { name?: string; colors?: never; fontFamilies?: never }
            );
            break;
        }
    }
}
