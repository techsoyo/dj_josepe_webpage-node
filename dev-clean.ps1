# dev-clean.ps1
# Limpieza segura de la caché de Next.js en Windows y arranque del dev server.
# Evita errores EINVAL readlink en entornos con OneDrive/symlinks.

param(
  [switch]$Start
)

Write-Host "🧹 Limpiando .next ..."
Try {
  Remove-Item -Recurse -Force ".next" -ErrorAction SilentlyContinue
} Catch {
  Write-Warning "No se pudo eliminar .next: $($_.Exception.Message)"
}

# Sugerencia: excluir el repo de sincronización OneDrive si da problemas con symlinks
Write-Host "ℹ️ Si usas OneDrive, considera mover el proyecto fuera de carpetas sincronizadas."

if ($Start) {
  Write-Host "🚀 Iniciando pnpm dev ..."
  pnpm dev
} else {
  Write-Host "✅ Limpieza completada. Ejecuta: pnpm dev"
}
