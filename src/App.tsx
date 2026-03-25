import { useEffect } from 'react';
import { TopBar } from './components/TopBar';
import { Canvas } from './components/Canvas';
import { ChatPanel } from './components/ChatPanel';
import { useCanvasStore } from './store/canvas-store';
import { sampleArtboards } from './data/sample-artboards';

function App() {
    const { artboards, addArtboard } = useCanvasStore();

    useEffect(() => {
        if (artboards.length === 0) {
            sampleArtboards.forEach((artboard) => addArtboard(artboard));
        }
    }, []);

    return (
        <>
            <TopBar />
            <Canvas />
            <ChatPanel />
        </>
    );
}

export default App;
