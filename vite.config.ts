import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { apiMiddleware } from './server/api-middleware';

export default defineConfig({
    plugins: [
        react(),
        {
            name: 'api-server',
            configureServer(server) {
                server.middlewares.use(apiMiddleware());
            },
        },
    ],
    define: {
        'process.env': JSON.stringify({}),
    },
});
