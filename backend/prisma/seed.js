import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // usuario admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@dj.local" },
    update: {},
    create: {
      name: "Admin DJ",
      email: "admin@dj.local",
      password: "admin123" // en prod: hash!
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

  console.log("Seed completado.");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
