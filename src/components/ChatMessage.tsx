import type { ChatMessage as ChatMessageType } from '../agent/agent';
import { ArtboardChips } from './ArtboardChips';

interface ChatMessageProps {
    message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
    const isUser = message.role === 'user';

    return (
        <div className={`chat-message ${isUser ? 'user' : 'assistant'}`}>
            {!isUser && (
                <div className="chat-avatar">
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                    >
                        <rect
                            x="2"
                            y="2"
                            width="5"
                            height="5"
                            rx="1"
                            fill="currentColor"
                        />
                        <rect
                            x="9"
                            y="2"
                            width="5"
                            height="5"
                            rx="1"
                            fill="currentColor"
                        />
                        <rect
                            x="2"
                            y="9"
                            width="5"
                            height="5"
                            rx="1"
                            fill="currentColor"
                        />
                        <rect
                            x="9"
                            y="9"
                            width="5"
                            height="5"
                            rx="1"
                            fill="currentColor"
                        />
                    </svg>
                </div>
            )}
            <div className="chat-bubble">
                <p>{message.content}</p>
                {message.createdArtboards && message.createdArtboards.length > 0 && (
                    <ArtboardChips artboards={message.createdArtboards} />
                )}
            </div>
        </div>
    );
}
