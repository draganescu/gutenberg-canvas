import { useState } from 'react';
import { TopBar } from './components/TopBar';
import { Canvas } from './components/Canvas';
import { ChatPanel } from './components/ChatPanel';
import { ExportModal } from './components/ExportModal';

function App() {
    const [showExport, setShowExport] = useState(false);

    return (
        <>
            <TopBar onExport={() => setShowExport(true)} />
            <Canvas />
            <ChatPanel />
            <ExportModal
                isOpen={showExport}
                onClose={() => setShowExport(false)}
            />
        </>
    );
}

export default App;
