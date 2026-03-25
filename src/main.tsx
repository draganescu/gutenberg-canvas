import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerCoreBlocks } from '@wordpress/block-library';
import App from './App';
import './styles/canvas.css';
import './styles/chat.css';
import './styles/export.css';

registerCoreBlocks();

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>
);
