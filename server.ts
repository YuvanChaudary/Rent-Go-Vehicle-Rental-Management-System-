import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { app } from './src/app.js';
import { connectDB } from './src/config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function bootstrap() {
  const PORT = 3000;
  
  console.log('🚀 Booting RentiGo Vehicle Rental Management System Backend...');

  // 1. Establish data connectivity pools
  const dbConnected = await connectDB();

  // 2. Configure Vite middleware / Static client-side routing
  if (process.env.NODE_ENV !== 'production') {
    console.log('🛠️ Development Mode detected: Mounting Vite development server as middleware...');
    
    // Create Vite server in middleware mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    // Mount Vite dev server middleware to handle index.html and hot module delivery
    app.use(vite.middlewares);
  } else {
    console.log('📦 Production Mode detected: Serving compiled static assets and build objects...');
    
    const distPath = path.resolve(__dirname, 'dist');
    
    // Serve static files compiled inside 'dist/' directory
    app.use(express.static(distPath));
    
    // Handle client SPA fallback routing to index.html
    app.get('*', (req, res, next) => {
      // Avoid intercepting API routes that fall through
      if (req.path.startsWith('/api/')) {
        return next();
      }
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  // 3. Start Listening to port 3000
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🌐 PORTAL STARTUP SUCCESSFUL!`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`🔗 Interface Ingress Host: 0.0.0.0 (Reverse proxy maps cleanly)`);
    console.log(`🛠️ State Database Connection: ${dbConnected ? 'CONNECTED TO ATLAS' : 'RUNNING LOCAL MOCK ARRAYS'}`);
    console.log(`====================================================`);
  });
}

bootstrap().catch((err) => {
  console.error('🚨 PLATFORM CRITICAL BOOTSTRAP FAILURE:', err);
  process.exit(1);
});
