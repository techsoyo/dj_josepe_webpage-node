#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Arranque rápido DJ Josepe...\n');

// Arrancar backend y frontend en paralelo sin esperar Prisma
const backendPath = join(__dirname, 'backend');
const frontendPath = join(__dirname, 'frontend');

// Backend
const backend = spawn('npm', ['run', 'dev'], {
  cwd: backendPath,
  stdio: 'pipe',
  shell: true
});

// Frontend  
const frontend = spawn('npm', ['run', 'dev'], {
  cwd: frontendPath,
  stdio: 'pipe',
  shell: true
});

backend.stdout.on('data', (data) => {
  process.stdout.write(`🔧 Backend: ${data}`);
});

backend.stderr.on('data', (data) => {
  process.stdout.write(`🔧 Backend Error: ${data}`);
});

frontend.stdout.on('data', (data) => {
  process.stdout.write(`🌐 Frontend: ${data}`);
});

frontend.stderr.on('data', (data) => {
  process.stdout.write(`🌐 Frontend Error: ${data}`);
});

// Manejar cierre
process.on('SIGINT', () => {
  console.log('\n🛑 Cerrando servicios...');
  backend.kill();
  frontend.kill();
  process.exit(0);
});

console.log('✅ Servicios iniciados en paralelo');
console.log('   - Backend: http://localhost:4000');
console.log('   - Frontend: http://localhost:3001');
console.log('   - Presiona Ctrl+C para detener\n');
