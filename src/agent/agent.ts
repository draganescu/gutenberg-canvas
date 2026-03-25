import type { Artboard } from '../types';
import type { ToolCall } from './tools';

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    toolCalls?: ToolCall[];
    createdArtboards?: { id: string; label: string }[];
}

export interface AgentRequest {
    messages: ChatMessage[];
    artboards: Pick<Artboard, 'id' | 'label' | 'type' | 'slug'>[];
}

export interface AgentResponse {
    text: string;
    toolCalls: ToolCall[];
}
