import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
// The course gets its own file, so a change in design does not make phones download every word again.
export default defineConfig({plugins:[react()],build:{rollupOptions:{output:{manualChunks:(id:string)=>/src\/(content|central|riders)\.json/.test(id)?'course':undefined}}}});
