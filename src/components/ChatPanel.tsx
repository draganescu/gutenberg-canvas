import { useState, useRef, useEffect } from 'react';
import { useAgentChat } from '../agent/use-agent-chat';
import { ChatMessage } from './ChatMessage';
import { ApiKeySettings } from './ApiKeySettings';

export function ChatPanel() {
    const { messages, isLoading, error, sendMessage } = useAgentChat();
    const [input, setInput] = useState('');
    const [showSettings, setShowSettings] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        const text = input.trim();
        if (!text || isLoading) return;
        setInput('');
        sendMessage(text);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="chat-panel">
            <div className="chat-header">
                <div className="chat-header-info">
                    <div className="chat-agent-avatar">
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
                    <div>
                        <div className="chat-agent-name">Canvas Agent</div>
                        <div className="chat-agent-subtitle">
                            Building your theme...
                        </div>
                    </div>
                </div>
                <button
                    className="chat-settings-btn"
                    onClick={() => setShowSettings(!showSettings)}
                    title="API Key Settings"
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
                    </svg>
                </button>
                <ApiKeySettings
                    isOpen={showSettings}
                    onClose={() => setShowSettings(false)}
                />
            </div>

            <div className="chat-messages">
                {messages.length === 0 && (
                    <div className="chat-empty">
                        <p className="chat-empty-title">
                            What would you like to build?
                        </p>
                        <p className="chat-empty-hint">
                            Try: "Create a header with navigation and a hero
                            section with a dark background"
                        </p>
                    </div>
                )}
                {messages.map((msg, i) => (
                    <ChatMessage key={i} message={msg} />
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                    <div className="chat-message assistant">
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
                        <div className="chat-bubble">
                            <div className="chat-typing">
                                <span />
                                <span />
                                <span />
                            </div>
                        </div>
                    </div>
                )}
                {error && <div className="chat-error">{error}</div>}
                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
                <textarea
                    ref={inputRef}
                    className="chat-input"
                    placeholder="Describe what to build..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    disabled={isLoading}
                />
                <button
                    className="chat-send-btn"
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                    >
                        <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
