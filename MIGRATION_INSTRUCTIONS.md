# Instrucciones para Aplicar la Nueva Estructura de Base de Datos

## 1. Preparar el Entorno

Asegúrate de estar en el directorio del backend:
```bash
cd backend
```

## 2. Backup de la Base de Datos Actual (Opcional pero Recomendado)

Si tienes datos importantes, haz un backup:
```bash
# Copiar la base de datos actual
cp src/db/database.sqlite src/db/database_backup_$(date +%Y%m%d_%H%M%S).sqlite
```

## 3. Aplicar la Nueva Migración

### Opción A: Migración Incremental (Recomendada si tienes datos)
```bash
# Generar migración basada en los cambios del schema
npx prisma migrate dev --name "enhanced-dashboard-schema"
```

### Opción B: Reset Completo (Solo si no tienes datos importantes)
```bash
# Reset completo de la base de datos
npx prisma migrate reset --force
```

## 4. Generar el Cliente de Prisma

```bash
# Regenerar el cliente con las nuevas tablas
npx prisma generate
```

## 5. Ejecutar el Seed Mejorado

```bash
# Poblar la base de datos con datos de ejemplo
npx prisma db seed
```

## 6. Verificar la Migración

```bash
# Ver el estado de las migraciones
npx prisma migrate status

# Explorar la base de datos (opcional)
npx prisma studio
```

## Posibles Problemas y Soluciones

### Error: "Column doesn't have a default value"
Si recibes errores sobre columnas sin valores por defecto:

1. Revisa el schema.prisma
2. Asegúrate de que las nuevas columnas tengan `@default()` o sean opcionales con `?`

### Error: "Foreign key constraint fails"
Si hay problemas con las relaciones:

1. Ejecuta `npx prisma migrate reset --force`
2. Luego ejecuta el seed nuevamente

### Error en el Seed
Si el seed falla:

1. Revisa los logs para ver qué datos fallan
2. Puedes ejecutar el seed parcialmente comentando secciones
3. Verifica que las relaciones estén correctas

## Scripts de Package.json

Agrega estos scripts al `package.json` del backend si no existen:

```json
{
  "scripts": {
    "db:migrate": "npx prisma migrate dev",
    "db:reset": "npx prisma migrate reset --force",
    "db:seed": "npx prisma db seed",
    "db:studio": "npx prisma studio",
    "db:generate": "npx prisma generate"
  },
  "prisma": {
    "seed": "node prisma/seed.js"
  }
}
```

## Comandos Útiles Post-Migración

```bash
# Ver todas las tablas
npx prisma db execute --stdin < sql_queries/show_tables.sql

# Contar registros en cada tabla
npx prisma db execute --stdin < sql_queries/count_records.sql

# Verificar datos del admin
npx prisma db execute --stdin < sql_queries/check_admin.sql
```

## Datos de Prueba Creados

El seed creará los siguientes datos de ejemplo:

### 👤 Usuario Admin
- **Username**: admin
- **Password**: admin123
- **Email**: admin@dj.local

### 📊 Dashboard Data
- 10 configuraciones del sitio
- 2 fotos de galería con metadatos completos
- 1 post de blog con SEO
- 2 mensajes de contacto de ejemplo
- 2 eventos con información completa
- 2 sets musicales con tracks detallados
- 3 testimonios de clientes
- Actividades de auditoría
- Datos de analytics
- Notificaciones del sistema

### 🔧 Configuraciones del Sitio
- Información básica (título, descripción)
- Emails de contacto y booking
- Enlaces de redes sociales
- Configuraciones de analytics
- Configuraciones técnicas

## Verificación Post-Instalación

1. **Acceso al admin**: Ve a la homepage y presiona `Ctrl+Alt+ñ`
2. **Login**: Usa las credenciales arriba mencionadas
3. **Dashboard**: Navega por todas las secciones del dashboard
4. **Datos de prueba**: Verifica que todos los datos aparezcan correctamente

## Troubleshooting

### Si el frontend no encuentra las nuevas tablas:
```bash
# En el directorio backend
npx prisma generate

# Luego reinicia el servidor backend
npm run dev
```

### Si hay errores de TypeScript:
```bash
# Regenerar tipos
npx prisma generate

# Limpiar cache de Next.js (en frontend)
rm -rf .next
npm run dev
```

## Respaldo y Restauración

### Crear Respaldo
```bash
# Exportar datos
npx prisma db execute --stdin < backup_scripts/export_all.sql > backup_$(date +%Y%m%d).sql
```

### Restaurar Respaldo
```bash
# Importar datos
npx prisma db execute --stdin < backup_$(date +%Y%m%d).sql
```

¡La nueva estructura está lista para soportar todas las funcionalidades avanzadas del dashboard!
