import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Usuario admin con contraseña hasheada
  const hashedPassword = await bcrypt.hash("admin123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@dj.local" },
    update: {},
    create: {
      username: "admin",
      name: "DJ Josepe Admin",
      email: "admin@dj.local",
      password: hashedPassword,
      role: "admin",
      isActive: true
    }
  });

  // un post de ejemplo
  await prisma.blogPost.upsert({
    where: { slug: "bienvenido" },
    update: {},
    create: {
      title: "Bienvenido",
      slug: "bienvenido",
      excerpt: "Post inicial",
      content: "<p>Bienvenido al blog del DJ</p>",
      authorId: admin.id,
      published: true,
      publishedAt: new Date()
    }
  });

  // mensaje de contacto de prueba
  await prisma.contactMessage.create({
    data: {
      name: "Visitante",
      email: "visitante@example.com",
      subject: "Prueba",
      message: "Este es un mensaje de prueba desde seed"
    }
  });

  // Crear eventos de ejemplo
  const events = await prisma.event.createMany({
    data: [
      {
        title: 'House Night at Club Paradiso',
        description: 'Una noche épica de house music con los mejores beats',
        venue: 'Club Paradiso',
        address: 'Calle Principal 123, Ciudad',
        date: new Date('2024-12-15T22:00:00Z'),
        time: '22:00',
        price: '€15',
        ticketUrl: 'https://example.com/tickets/1',
        imageUrl: '/images/events/event1.jpg'
      },
      {
        title: 'Underground Sessions',
        description: 'Sesión underground con los sonidos más profundos',
        venue: 'Warehouse 51',
        address: 'Zona Industrial, Ciudad',
        date: new Date('2024-12-22T23:30:00Z'),
        time: '23:30',
        price: '€20',
        ticketUrl: 'https://example.com/tickets/2',
        imageUrl: '/images/events/event2.jpg'
      }
    ]
  });

  // Crear sets de música de ejemplo
  const musicSet1 = await prisma.musicSet.upsert({
    where: { id: 1 },
    update: {},
    create: {
      title: 'Deep House Vibes Vol. 1',
      description: 'Una selección de los mejores tracks de deep house',
      genre: 'Deep House',
      duration: '1:15:30',
      releaseDate: new Date('2024-01-15'),
      soundcloudUrl: 'https://soundcloud.com/djjosepe/deep-house-vibes-1',
      mixcloudUrl: 'https://mixcloud.com/djjosepe/deep-house-vibes-1',
      imageUrl: '/images/sets/set1.jpg',
      tracks: {
        create: [
          {
            title: 'Midnight Dreams',
            artist: 'Deep Artist',
            duration: '6:45',
            position: 1
          },
          {
            title: 'Ocean Waves',
            artist: 'House Master',
            duration: '7:20',
            position: 2
          },
          {
            title: 'City Lights',
            artist: 'Urban Sound',
            duration: '5:55',
            position: 3
          }
        ]
      }
    }
  });

  const musicSet2 = await prisma.musicSet.upsert({
    where: { id: 2 },
    update: {},
    create: {
      title: 'Tech House Revolution',
      description: 'Los beats más frescos del tech house',
      genre: 'Tech House',
      duration: '1:05:15',
      releaseDate: new Date('2024-02-20'),
      soundcloudUrl: 'https://soundcloud.com/djjosepe/tech-house-revolution',
      youtubeUrl: 'https://youtube.com/watch?v=example',
      imageUrl: '/images/sets/set2.jpg',
      tracks: {
        create: [
          {
            title: 'Electric Pulse',
            artist: 'Tech Producer',
            duration: '6:30',
            position: 1
          },
          {
            title: 'Digital Dreams',
            artist: 'Cyber DJ',
            duration: '7:15',
            position: 2
          }
        ]
      }
    }
  });

  // Crear testimonios de ejemplo
  const testimonials = await prisma.testimonial.createMany({
    data: [
      {
        name: 'María González',
        role: 'Event Manager',
        company: 'Club Paradiso',
        content: 'DJ Josepe siempre entrega sets increíbles que mantienen a la pista llena toda la noche. Su selección musical es impecable.',
        rating: 5,
        imageUrl: '/images/testimonials/maria.jpg'
      },
      {
        name: 'Carlos Ruiz',
        role: 'Promoter',
        company: 'Underground Events',
        content: 'Trabajar con Josepe es siempre un placer. Profesional, puntual y con un sonido que conecta perfectamente con el público.',
        rating: 5,
        imageUrl: '/images/testimonials/carlos.jpg'
      },
      {
        name: 'Ana Martín',
        role: 'Club Owner',
        company: 'Warehouse 51',
        content: 'Desde que Josepe toca en nuestro club, hemos visto un aumento significativo en la asistencia. ¡Es increíble!',
        rating: 5,
        imageUrl: '/images/testimonials/ana.jpg'
      }
    ]
  });

  console.log('✅ Seed completado exitosamente');
  console.log(`📅 Eventos creados: ${events.count}`);
  console.log(`🎵 Sets creados: 2`);
  console.log(`💬 Testimonios creados: ${testimonials.count}`);
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });

console.log('✅ Seed completado exitosamente');
console.log('🔐 Credenciales de admin:');
console.log('   Username: admin');
console.log('   Password: admin123');
console.log('   Email: admin@dj.local');
console.log('📅 Eventos creados: ${events.count}');
console.log('🎵 Sets creados: 2');
console.log('💬 Testimonios creados: ${testimonials.count}');
console.log('🎯 Acceso al admin: Ctrl+Shift+A en la web');

