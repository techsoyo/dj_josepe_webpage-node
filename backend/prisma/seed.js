import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos mejorada...');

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
      isActive: true,
      avatar: "/images/avatars/admin.jpg",
      bio: "DJ profesional especializado en House y Tech House, con más de 5 años de experiencia en la escena barcelonesa.",
      preferences: {
        theme: "dark",
        notifications: true,
        autoSave: true,
        dashboardLayout: "grid"
      }
    }
  });

  console.log('👤 Usuario admin creado');

  // Configuraciones del sitio
  const siteConfigs = [
    { key: 'site_title', value: 'DJ Josepe', category: 'general', description: 'Título del sitio web' },
    { key: 'site_description', value: 'DJ profesional en Barcelona - House, Tech House y más', category: 'seo', description: 'Descripción meta del sitio' },
    { key: 'contact_email', value: 'booking@djjosepe.com', category: 'general', description: 'Email principal de contacto' },
    { key: 'booking_email', value: 'booking@djjosepe.com', category: 'general', description: 'Email para contrataciones' },
    { key: 'social_instagram', value: '@djjosepe', category: 'social', description: 'Usuario de Instagram' },
    { key: 'social_soundcloud', value: 'djjosepe', category: 'social', description: 'Usuario de SoundCloud' },
    { key: 'social_mixcloud', value: 'djjosepe', category: 'social', description: 'Usuario de Mixcloud' },
    { key: 'analytics_enabled', value: 'true', type: 'boolean', category: 'analytics', description: 'Activar analytics' },
    { key: 'maintenance_mode', value: 'false', type: 'boolean', category: 'general', description: 'Modo mantenimiento' },
    { key: 'max_upload_size', value: '50', type: 'number', category: 'general', description: 'Tamaño máximo de subida en MB' }
  ];

  for (const config of siteConfigs) {
    await prisma.siteConfig.upsert({
      where: { key: config.key },
      update: {},
      create: config
    });
  }

  console.log('⚙️ Configuraciones del sitio creadas');

  // Fotos de galería de ejemplo
  const galleryPhotos = await Promise.all([
    prisma.galleryPhoto.create({
      data: {
        filename: 'event_bcn_001.webp',
        path: '/uploads/gallery/event_bcn_001.webp',
        hash: 'abc123def456',
        title: 'Noche épica en Barcelona',
        description: 'Una noche increíble en uno de los mejores clubs de Barcelona',
        alt: 'DJ Josepe en vivo en Barcelona',
        category: 'eventos',
        tags: 'barcelona, club, house music, live',
        mime: 'image/webp',
        sizeOriginal: 850000,
        sizeMedium: 250000,
        sizeThumb: 45000,
        width: 1920,
        height: 1080,
        featured: true,
        isPublic: true,
        authorId: admin.id,
        viewCount: 156,
        downloadCount: 23
      }
    }),
    prisma.galleryPhoto.create({
      data: {
        filename: 'studio_session_001.webp',
        path: '/uploads/gallery/studio_session_001.webp',
        hash: 'def456ghi789',
        title: 'Sesión de estudio',
        description: 'Preparando nuevos sets en el estudio',
        alt: 'DJ Josepe en el estudio de grabación',
        category: 'estudio',
        tags: 'studio, production, tech house',
        mime: 'image/webp',
        sizeOriginal: 720000,
        sizeMedium: 180000,
        sizeThumb: 35000,
        width: 1600,
        height: 900,
        featured: false,
        isPublic: true,
        authorId: admin.id,
        viewCount: 89,
        downloadCount: 12
      }
    })
  ]);

  console.log('📸 Fotos de galería creadas');

  // Blog post de ejemplo con SEO completo
  await prisma.blogPost.upsert({
    where: { slug: "bienvenido-al-mundo-del-house" },
    update: {},
    create: {
      title: "Bienvenido al mundo del House Music",
      slug: "bienvenido-al-mundo-del-house",
      excerpt: "Descubre la evolución del house music y cómo ha influenciado mi carrera como DJ",
      content: "<h2>La evolución del House</h2><p>El house music ha sido una constante en mi vida desde que empecé como DJ. En este post te cuento sobre su evolución y cómo ha influenciado mi estilo.</p><h3>Mis influencias</h3><p>Desde los clásicos de Chicago hasta el tech house moderno, cada era ha aportado algo único a mi sound.</p>",
      seo_title: "Evolución del House Music | DJ Josepe Blog",
      seo_description: "Descubre la historia del house music y cómo ha influenciado el estilo único de DJ Josepe en Barcelona.",
      tags: "house music, tech house, deep house, DJ, Barcelona",
      status: "published",
      featured: true,
      published: true,
      publishedAt: new Date(),
      authorId: admin.id,
      coverPhotoId: galleryPhotos[0].id,
      viewCount: 234,
      likeCount: 18
    }
  });

  console.log('📝 Blog post creado');

  // Mensajes de contacto de ejemplo
  const contactMessages = [
    {
      name: "María González",
      email: "maria@eventos.com",
      phone: "+34 666 123 456",
      company: "Eventos Premium",
      subject: "Contratación para boda",
      message: "Hola, estamos organizando una boda el 15 de julio y nos gustaría contar contigo como DJ. ¿Podrías enviarnos presupuesto?",
      type: "booking",
      priority: "high",
      status: "new",
      source: "website"
    },
    {
      name: "Carlos Ruiz",
      email: "carlos@nightclub.com",
      subject: "Residencia en club",
      message: "Nos interesa ofrecerte una residencia mensual en nuestro club. Contacta conmigo para más detalles.",
      type: "collaboration",
      priority: "normal",
      status: "read",
      source: "instagram"
    }
  ];

  for (const message of contactMessages) {
    await prisma.contactMessage.create({ data: message });
  }

  console.log('✉️ Mensajes de contacto creados');

  // Eventos con información completa
  const events = [
    {
      title: 'House Night at Club Paradiso',
      slug: 'house-night-club-paradiso-december',
      description: 'Una noche épica de house music con los mejores beats de la ciudad. Únete a nosotros para una experiencia musical inolvidable.',
      shortDescription: 'Noche épica de house music en el mejor club de Barcelona',
      venue: 'Club Paradiso',
      address: 'Calle Principal 123',
      city: 'Barcelona',
      country: 'España',
      coordinates: '41.3851,2.1734',
      date: new Date('2024-12-15T22:00:00Z'),
      endDate: new Date('2024-12-16T04:00:00Z'),
      time: '22:00',
      endTime: '04:00',
      price: '€15-25',
      currency: 'EUR',
      ticketUrl: 'https://example.com/tickets/paradiso',
      facebookUrl: 'https://facebook.com/events/123456',
      instagramUrl: 'https://instagram.com/p/abc123',
      status: 'scheduled',
      eventType: 'performance',
      capacity: 300,
      attendees: 0,
      featured: true,
      published: true,
      seo_title: 'House Night Barcelona - Club Paradiso | DJ Josepe',
      seo_description: 'Únete a DJ Josepe en una noche épica de house music en Club Paradiso, Barcelona. Entradas disponibles.',
      organizerId: admin.id,
      coverPhotoId: galleryPhotos[0].id
    },
    {
      title: 'Underground Sessions - Tech House',
      slug: 'underground-sessions-tech-house-warehouse',
      description: 'Sesión underground con los sonidos más profundos del tech house. Una experiencia única en un ambiente industrial.',
      shortDescription: 'Sesión underground de tech house en ambiente industrial',
      venue: 'Warehouse 51',
      address: 'Zona Industrial Polígono Sud',
      city: 'Barcelona',
      country: 'España',
      coordinates: '41.3621,2.1100',
      date: new Date('2024-12-22T23:30:00Z'),
      endDate: new Date('2024-12-23T06:00:00Z'),
      time: '23:30',
      endTime: '06:00',
      price: '€20',
      currency: 'EUR',
      ticketUrl: 'https://example.com/tickets/warehouse51',
      status: 'scheduled',
      eventType: 'performance',
      capacity: 150,
      attendees: 0,
      featured: false,
      published: true,
      organizerId: admin.id,
      coverPhotoId: galleryPhotos[1].id
    }
  ];

  for (const event of events) {
    await prisma.event.create({ data: event });
  }

  console.log('📅 Eventos creados');

  // Sets de música con información completa
  const musicSet1 = await prisma.musicSet.create({
    data: {
      title: 'Deep House Vibes Vol. 1',
      slug: 'deep-house-vibes-vol-1',
      description: 'Una selección cuidadosa de los mejores tracks de deep house, perfecta para crear el ambiente ideal en cualquier momento del día.',
      genre: 'Deep House',
      subgenre: 'Melodic Deep House',
      bpm: '120-125',
      key: 'Am/Cm',
      duration: '1:15:30',
      durationSeconds: 4530,
      releaseDate: new Date('2024-01-15'),
      recordedAt: 'Home Studio Barcelona',
      equipment: 'CDJ-3000, XONE:96 Mixer',
      mood: 'Relaxed, Melodic, Deep',
      tags: 'deep house, melodic, chill, evening',
      soundcloudUrl: 'https://soundcloud.com/djjosepe/deep-house-vibes-1',
      mixcloudUrl: 'https://mixcloud.com/djjosepe/deep-house-vibes-1',
      youtubeUrl: 'https://youtube.com/watch?v=deephouse1',
      downloadUrl: 'https://djjosepe.com/downloads/deep-house-vibes-1',
      playCount: 1542,
      downloadCount: 89,
      likeCount: 156,
      shareCount: 23,
      featured: true,
      exclusive: false,
      liveRecording: false,
      quality: 'high',
      fileSize: 87435264,
      bitrate: '320kbps',
      seo_title: 'Deep House Vibes Vol. 1 - DJ Josepe Mix',
      seo_description: 'Sumérgete en los sonidos más profundos del deep house con esta selección especial de DJ Josepe.',
      published: true,
      authorId: admin.id,
      coverPhotoId: galleryPhotos[0].id,
      tracks: {
        create: [
          {
            title: 'Midnight Dreams',
            artist: 'Deep Artist',
            album: 'Night Sessions',
            label: 'Deep Records',
            year: 2023,
            genre: 'Deep House',
            bpm: 122,
            key: 'Am',
            duration: '6:45',
            durationSeconds: 405,
            position: 1,
            startTime: '00:00',
            endTime: '06:45',
            notes: 'Track de apertura, perfecto para comenzar el viaje',
            transition: 'Smooth fade',
            spotifyId: 'spotify:track:abc123'
          },
          {
            title: 'Ocean Waves',
            artist: 'House Master',
            album: 'Liquid Sounds',
            label: 'Aqua Music',
            year: 2023,
            genre: 'Deep House',
            bpm: 123,
            key: 'Cm',
            duration: '7:20',
            durationSeconds: 440,
            position: 2,
            startTime: '06:45',
            endTime: '14:05',
            notes: 'Transición perfecta con elementos acuáticos',
            transition: 'Key match blend'
          },
          {
            title: 'City Lights',
            artist: 'Urban Sound',
            album: 'Metropolitan',
            label: 'City Beats',
            year: 2024,
            genre: 'Progressive House',
            bpm: 124,
            key: 'Em',
            duration: '5:55',
            durationSeconds: 355,
            position: 3,
            startTime: '14:05',
            endTime: '20:00',
            notes: 'Subida de energía gradual',
            transition: 'Echo delay'
          }
        ]
      }
    }
  });

  const musicSet2 = await prisma.musicSet.create({
    data: {
      title: 'Tech House Revolution',
      slug: 'tech-house-revolution-barcelona',
      description: 'Los beats más frescos del tech house barcelonés. Una selección que representa la evolución del sonido underground.',
      genre: 'Tech House',
      subgenre: 'Underground Tech House',
      bpm: '125-130',
      key: 'Fm/Gm',
      duration: '1:05:15',
      durationSeconds: 3915,
      releaseDate: new Date('2024-02-20'),
      recordedAt: 'Club Paradiso - Live Set',
      equipment: 'Pioneer CDJ-3000, Allen & Heath XONE:96',
      mood: 'Energetic, Underground, Driving',
      tags: 'tech house, underground, barcelona, live',
      soundcloudUrl: 'https://soundcloud.com/djjosepe/tech-house-revolution',
      youtubeUrl: 'https://youtube.com/watch?v=techhouse1',
      playCount: 2156,
      downloadCount: 134,
      likeCount: 298,
      shareCount: 45,
      featured: true,
      exclusive: true,
      liveRecording: true,
      quality: 'high',
      fileSize: 92486784,
      bitrate: '320kbps',
      published: true,
      authorId: admin.id,
      coverPhotoId: galleryPhotos[1].id,
      tracks: {
        create: [
          {
            title: 'Electric Pulse',
            artist: 'Tech Producer',
            album: 'Digital Revolution',
            label: 'Tech Records',
            year: 2024,
            genre: 'Tech House',
            bpm: 126,
            key: 'Fm',
            duration: '6:30',
            durationSeconds: 390,
            position: 1,
            startTime: '00:00',
            endTime: '06:30',
            notes: 'Entrada potente con sintetizadores analógicos',
            transition: 'Hard cut'
          },
          {
            title: 'Digital Dreams',
            artist: 'Cyber DJ',
            album: 'Future Sounds',
            label: 'Cyber Music',
            year: 2024,
            genre: 'Tech House',
            bpm: 128,
            key: 'Gm',
            duration: '7:15',
            durationSeconds: 435,
            position: 2,
            startTime: '06:30',
            endTime: '13:45',
            notes: 'Elementos futuristas con baseline profundo',
            transition: 'Filter sweep'
          }
        ]
      }
    }
  });

  console.log('🎵 Sets musicales creados');

  // Testimonios de clientes
  const testimonials = [
    {
      name: "Ana Martínez",
      email: "ana@bodasluxury.com",
      phone: "+34 666 789 123",
      company: "Bodas Luxury",
      position: "Wedding Planner",
      content: "DJ Josepe hizo que nuestra boda fuera perfecta. Su selección musical se adaptó perfectamente al ambiente que queríamos crear. ¡Todos los invitados siguieron bailando hasta el final!",
      rating: 5,
      eventType: "boda",
      eventDate: new Date('2023-09-15'),
      location: "Hotel Majestic, Barcelona",
      featured: true,
      verified: true,
      published: true,
      source: "email",
      tags: "boda, hotel, barcelona",
      approvedBy: admin.id
    },
    {
      name: "Carlos Fernández",
      email: "carlos@eventoscorporativos.com",
      company: "Eventos Corporativos BCN",
      position: "Director de Eventos",
      content: "Profesional, puntual y con un gusto musical excelente. DJ Josepe sabe leer perfectamente el ambiente y adaptar la música según el momento. Lo recomendamos al 100%.",
      rating: 5,
      eventType: "corporativo",
      eventDate: new Date('2023-11-20'),
      location: "Centro de Convenciones Barcelona",
      featured: false,
      verified: true,
      published: true,
      source: "website",
      approvedBy: admin.id
    },
    {
      name: "Laura Sánchez",
      content: "Increíble set en la fiesta de cumpleaños. La música estuvo perfecta toda la noche y el ambiente fue espectacular. ¡Gracias DJ Josepe!",
      rating: 5,
      eventType: "privado",
      eventDate: new Date('2023-12-08'),
      location: "Evento Privado, Sitges",
      featured: false,
      verified: false,
      published: true,
      source: "instagram"
    }
  ];

  for (const testimonial of testimonials) {
    await prisma.testimonial.create({ data: testimonial });
  }

  console.log('💬 Testimonios creados');

  // Actividades de ejemplo (historial del admin)
  const activities = [
    {
      userId: admin.id,
      action: 'CREATE',
      resource: 'musicSet',
      resourceId: musicSet1.id,
      description: 'Creó el set "Deep House Vibes Vol. 1"',
      metadata: { setGenre: 'Deep House', duration: '1:15:30' },
      ipAddress: '127.0.0.1'
    },
    {
      userId: admin.id,
      action: 'UPDATE',
      resource: 'event',
      resourceId: 1,
      description: 'Actualizó información del evento "House Night at Club Paradiso"',
      metadata: { field: 'description', oldValue: 'old desc', newValue: 'new desc' },
      ipAddress: '127.0.0.1'
    },
    {
      userId: admin.id,
      action: 'LOGIN',
      resource: 'auth',
      description: 'Inició sesión en el dashboard',
      metadata: { userAgent: 'Mozilla/5.0...' },
      ipAddress: '127.0.0.1'
    }
  ];

  for (const activity of activities) {
    await prisma.activity.create({ data: activity });
  }

  console.log('📊 Actividades registradas');

  // Analytics de ejemplo
  const analyticsData = [
    {
      metric: 'page_view',
      value: 1,
      properties: { page: '/home', source: 'direct' },
      page: '/home',
      device: 'desktop',
      browser: 'chrome',
      country: 'Spain',
      city: 'Barcelona',
      date: new Date()
    },
    {
      metric: 'set_play',
      value: 1,
      properties: { setId: musicSet1.id, setTitle: 'Deep House Vibes Vol. 1' },
      page: '/sets',
      device: 'mobile',
      browser: 'safari',
      country: 'Spain',
      city: 'Madrid',
      date: new Date()
    },
    {
      metric: 'contact_form',
      value: 1,
      properties: { type: 'booking', source: 'website' },
      page: '/contact',
      device: 'desktop',
      browser: 'firefox',
      country: 'France',
      city: 'Paris',
      date: new Date()
    }
  ];

  for (const analytics of analyticsData) {
    await prisma.analytics.create({ data: analytics });
  }

  console.log('📈 Datos de analytics creados');

  // Notificaciones de ejemplo
  const notifications = [
    {
      title: 'Nuevo mensaje de contacto',
      message: 'María González ha enviado una consulta para contratación',
      type: 'info',
      category: 'booking',
      actionUrl: '/admin/dashboard/contacto',
      metadata: { contactId: 1, priority: 'high' }
    },
    {
      title: 'Set destacado',
      message: 'Tu set "Deep House Vibes Vol. 1" ha alcanzado 1000 reproducciones',
      type: 'success',
      category: 'achievement',
      actionUrl: '/admin/dashboard/sets',
      metadata: { setId: musicSet1.id, plays: 1000 }
    }
  ];

  for (const notification of notifications) {
    await prisma.notification.create({ data: notification });
  }

  console.log('🔔 Notificaciones creadas');

  console.log('\n✅ Seed completado exitosamente');
  console.log('\n🔐 Credenciales de admin:');
  console.log('   Username: admin');
  console.log('   Password: admin123');
  console.log('   Email: admin@dj.local');
  console.log('\n📊 Datos creados:');
  console.log('   👤 1 Usuario admin');
  console.log('   ⚙️ 10 Configuraciones del sitio');
  console.log('   📸 2 Fotos de galería');
  console.log('   📝 1 Post de blog');
  console.log('   ✉️ 2 Mensajes de contacto');
  console.log('   📅 2 Eventos');
  console.log('   🎵 2 Sets musicales con tracks');
  console.log('   💬 3 Testimonios');
  console.log('   📊 3 Actividades registradas');
  console.log('   📈 3 Datos de analytics');
  console.log('   🔔 2 Notificaciones');
  console.log('\n🎯 Acceso al admin: Ctrl+Alt+ñ en la web');
  console.log('🌐 Dashboard: /admin/dashboard');
}

main()
  .catch(e => {
    console.error('❌ Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

