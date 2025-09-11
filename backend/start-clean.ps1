# Script para arrancar el backend limpiamente
# Mata todos los procesos de Node.js y luego arranca el backend

# Cambiar al directorio del backend
$backendDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $backendDir

Write-Host "🔄 Limpiando procesos de Node.js..." -ForegroundColor Yellow

# Matar todos los procesos de Node.js
try {
  $nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue
  if ($nodeProcesses) {
    Write-Host "⚠️  Deteniendo $($nodeProcesses.Count) procesos de Node.js..." -ForegroundColor Yellow
    Stop-Process -Name node -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
  }
  else {
    Write-Host "✅ No hay procesos de Node.js activos" -ForegroundColor Green
  }
}
catch {
  Write-Host "⚠️  Error al detener procesos: $($_.Exception.Message)" -ForegroundColor Red
}

# Verificar que el puerto 4000 esté libre
$port4000 = netstat -ano | Select-String ":4000"
if ($port4000) {
  Write-Host "⚠️  Puerto 4000 aún ocupado:" -ForegroundColor Red
  Write-Host $port4000 -ForegroundColor Red
    
  # Intentar matar el proceso específico
  $processId = ($port4000 -split '\s+')[-1]
  if ($processId -and $processId -match '^\d+$') {
    Write-Host "🔪 Matando proceso PID: $processId" -ForegroundColor Yellow
    try {
      Stop-Process -Id $processId -Force -ErrorAction Stop
      Start-Sleep -Seconds 2
    }
    catch {
      Write-Host "❌ No se pudo matar el proceso PID: $processId" -ForegroundColor Red
    }
  }
}

Write-Host "🚀 Iniciando backend en puerto 4000..." -ForegroundColor Green
Write-Host "📍 Directorio: $(Get-Location)" -ForegroundColor Cyan
Write-Host "🔗 URL: http://localhost:4000" -ForegroundColor Cyan
Write-Host "📊 Health check: http://localhost:4000/api/health" -ForegroundColor Cyan
Write-Host ""
Write-Host "Para detener: Ctrl+C" -ForegroundColor Yellow
Write-Host "============================================" -ForegroundColor Magenta

# Arrancar el backend
node server.js
