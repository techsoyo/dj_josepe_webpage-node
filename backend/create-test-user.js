import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createTestUser() {
  try {
    console.log('🔧 Creando usuario de prueba...');

    // Primero intentar encontrar el usuario existente
    let user = await prisma.user.findUnique({
      where: { username: 'admin' }
    });

    if (user) {
      console.log('✅ Usuario admin ya existe');
      console.log('   Username:', user.username);
      console.log('   Email:', user.email);
      console.log('   Activo:', user.isActive);

      // Verificar contraseña
      const isValid = await bcrypt.compare('admin123', user.password);
      console.log('   Contraseña correcta:', isValid ? '✅ SÍ' : '❌ NO');

      return;
    }

    // Si no existe, crear uno nuevo
    console.log('🚀 Creando nuevo usuario admin...');

    const hashedPassword = await bcrypt.hash('admin123', 12);

    user = await prisma.user.create({
      data: {
        username: 'admin',
        name: 'DJ Josepe Admin',
        email: 'admin@dj.local',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      }
    });

    console.log('✅ Usuario admin creado exitosamente');
    console.log('   ID:', user.id);
    console.log('   Username:', user.username);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();
