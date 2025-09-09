import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function checkAdminUser() {
  try {
    console.log('🔍 Verificando usuario admin en la base de datos...');

    const user = await prisma.user.findUnique({
      where: { username: 'admin' },
      select: {
        id: true,
        username: true,
        email: true,
        password: true,
        role: true,
        isActive: true
      }
    });

    if (!user) {
      console.log('❌ Usuario admin NO encontrado en la base de datos');
      return;
    }

    console.log('✅ Usuario admin encontrado:');
    console.log('   - ID:', user.id);
    console.log('   - Username:', user.username);
    console.log('   - Email:', user.email);
    console.log('   - Role:', user.role);
    console.log('   - Activo:', user.isActive);

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare('admin123', user.password);
    console.log('   - Contraseña válida:', isValidPassword ? '✅ SÍ' : '❌ NO');

  } catch (error) {
    console.error('❌ Error al verificar usuario:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdminUser();
