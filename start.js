#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Iniciando DJ Josepe Webpage...\n');

// Función para ejecutar comandos
function runCommand(command, args, cwd, name) {
  return new Promise((resolve, reject) => {
    console.log(`📦 Iniciando ${name}...`);
    
    const process = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: true
    });

    process.on('error', (error) => {
      console.error(`❌ Error en ${name}:`, error);
      reject(error);
    });

    process.on('exit', (code) => {
      if (code === 0) {
        console.log(`✅ ${name} iniciado correctamente`);
        resolve();
      } else {
        console.error(`❌ ${name} falló con código ${code}`);
        reject(new Error(`${name} failed with code ${code}`));
      }
    });
  });
}

// Función para verificar si las dependencias están instaladas
function checkDependencies(dir) {
  const nodeModulesPath = join(dir, 'node_modules');
  return fs.existsSync(nodeModulesPath);
}

async function main() {
  const backendDir = join(__dirname, 'backend');
  const frontendDir = join(__dirname, 'frontend');

  try {
    // Verificar e instalar dependencias del backend
    if (!checkDependencies(backendDir)) {
      console.log('📦 Instalando dependencias del backend...');
      await runCommand('npm', ['install'], backendDir, 'Backend Dependencies');
    }

    // Verificar e instalar dependencias del frontend
    if (!checkDependencies(frontendDir)) {
      console.log('📦 Instalando dependencias del frontend...');
      await runCommand('npm', ['install'], frontendDir, 'Frontend Dependencies');
    }

    // Generar cliente de Prisma
    console.log('🔧 Generando cliente de Prisma...');
    await runCommand('npx', ['prisma', 'generate'], backendDir, 'Prisma Generate');

    // Ejecutar migraciones de la base de datos
    console.log('🗄️ Ejecutando migraciones de la base de datos...');
    await runCommand('npx', ['prisma', 'migrate', 'dev', '--name', 'init'], backendDir, 'Database Migration');

    // Ejecutar seed de la base de datos
    console.log('🌱 Poblando la base de datos con datos de ejemplo...');
    await runCommand('npm', ['run', 'seed'], backendDir, 'Database Seed');

    console.log('\n🎉 ¡Configuración completada!\n');
    console.log('🌐 Iniciando servidores...\n');

    // Iniciar backend
    const backendProcess = spawn('npm', ['run', 'dev'], {
      cwd: backendDir,
      stdio: 'inherit',
      shell: true
    });

    // Esperar un poco antes de iniciar el frontend
    setTimeout(() => {
      // Iniciar frontend
      const frontendProcess = spawn('npm', ['run', 'dev'], {
        cwd: frontendDir,
        stdio: 'inherit',
        shell: true
      });

      // Manejar cierre del proceso
      process.on('SIGINT', () => {
        console.log('\n🛑 Cerrando servidores...');
        backendProcess.kill();
        frontendProcess.kill();
        process.exit(0);
      });

    }, 3000);

    console.log('🎵 Backend corriendo en: http://localhost:4000');
    console.log('🌐 Frontend corriendo en: http://localhost:3000');
    console.log('\n💡 Presiona Ctrl+C para detener los servidores\n');

  } catch (error) {
    console.error('❌ Error durante la inicialización:', error);
    process.exit(1);
  }
}

main();

