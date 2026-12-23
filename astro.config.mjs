import { defineConfig } from 'astro/config';
import {contactHandler} from './server/contact.mjs';
try { process.loadEnvFile('.env'); } catch(error) { if(error.code!=='ENOENT')throw error; }

export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 4321 },
  vite: {plugins:[{name:'marsoft-local-contact',configureServer(server){server.middlewares.use((req,res,next)=>contactHandler(req,res,next));},configurePreviewServer(server){server.middlewares.use((req,res,next)=>contactHandler(req,res,next));}}]},
});
