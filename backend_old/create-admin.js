import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createAdminUser() {
  try {
    console.log('🔍 Verificando si existe usuario admin...');

    const existingUser = await prisma.user.findUnique({
      where: { username: 'admin' }
    });

    if (existingUser) {
      console.log('✅ Usuario admin ya existe:', existingUser.username);
      return;
    }

    console.log('🚀 Creando usuario admin...');

    const hashedPassword = await bcrypt.hash('admin123', 12);

    const admin = await prisma.user.create({
      data: {
        username: 'admin',
        name: 'DJ Josepe Admin',
        email: 'admin@dj.local',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      }
    });

    console.log('✅ Usuario admin creado exitosamente:', admin.username);

    // Crear datos de ejemplo
    await createSampleData();

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

async function createSampleData() {
  try {
    console.log('📝 Creando datos de ejemplo...');

    // Post de ejemplo
    await prisma.blogPost.upsert({
      where: { slug: 'bienvenido' },
      update: {},
      create: {
        title: 'Bienvenido',
        slug: 'bienvenido',
        excerpt: 'Post inicial',
        content: '<p>Bienvenido al blog del DJ</p>',
        authorId: 1,
        published: true,
        publishedAt: new Date()
      }
    });

    // Mensaje de contacto de ejemplo
    await prisma.contactMessage.create({
      data: {
        name: 'Visitante',
        email: 'visitante@example.com',
        subject: 'Prueba',
        message: 'Este es un mensaje de prueba desde seed'
      }
    });

    console.log('✅ Datos de ejemplo creados');

  } catch (error) {
    console.error('❌ Error creando datos de ejemplo:', error);
  }
}

createAdminUser();
