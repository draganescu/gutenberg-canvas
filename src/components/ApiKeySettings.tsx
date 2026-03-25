import { useState, useRef, useEffect } from 'react';
import { getApiKey, setApiKey } from '../agent/use-agent-chat';

interface ApiKeySettingsProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ApiKeySettings({ isOpen, onClose }: ApiKeySettingsProps) {
    const [key, setKey] = useState(getApiKey());
    const inputRef = useRef<HTMLInputElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const handleClick = (e: MouseEvent) => {
            if (
                popoverRef.current &&
                !popoverRef.current.contains(e.target as Node)
            ) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleSave = () => {
        setApiKey(key);
        onClose();
    };

    return (
        <div className="api-key-popover" ref={popoverRef}>
            <div className="api-key-popover-title">Anthropic API Key</div>
            <input
                ref={inputRef}
                className="api-key-input"
                type="password"
                placeholder="sk-ant-..."
                value={key}
                onChange={(e) => setKey(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <div className="api-key-hint">
                Your key is stored locally in this browser only.
            </div>
            <button className="api-key-save" onClick={handleSave}>
                Save
            </button>
        </div>
    );
}
