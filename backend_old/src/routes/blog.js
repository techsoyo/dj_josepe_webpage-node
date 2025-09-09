import express from "express";
import { PrismaClient } from "@prisma/client";
import { validateId, validatePagination } from "../middleware/validation.js";
import { authenticateToken } from "./auth.js";
import { body, validationResult } from "express-validator";

const router = express.Router();
const prisma = new PrismaClient();

// Validaciones para blog posts
const validateBlogPost = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters')
    .escape(),

  body('content')
    .trim()
    .isLength({ min: 50 })
    .withMessage('Content must be at least 50 characters long'),

  body('excerpt')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Excerpt must not exceed 500 characters')
    .escape(),

  body('slug')
    .optional()
    .trim()
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug can only contain lowercase letters, numbers, and hyphens'),

  body('published')
    .optional()
    .isBoolean()
    .withMessage('Published must be a boolean'),

  body('coverPhotoId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Cover photo ID must be a positive integer'),
];

// Función para generar slug único
const generateSlug = async (title, excludeId = null) => {
  let baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim('-');

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.blogPost.findUnique({
      where: { slug },
      select: { id: true }
    });

    if (!existing || (excludeId && existing.id === excludeId)) {
      break;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// GET /api/blog - Obtener posts del blog (público)
router.get("/", validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, published, search } = req.query;
    const offset = (page - 1) * limit;

    // Construir filtros
    let where = {};

    if (published !== undefined) {
      where.published = published === 'true';
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Ejecutar consultas en paralelo
    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        take: parseInt(limit),
        skip: offset,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          published: true,
          publishedAt: true,
          createdAt: true,
          updatedAt: true,
          author: {
            select: {
              id: true,
              name: true,
              username: true
            }
          },
          coverPhoto: {
            select: {
              id: true,
              path: true,
              thumbDataUri: true,
              title: true
            }
          }
        }
      }),
      prisma.blogPost.count({ where })
    ]);

    res.json({
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (err) {
    console.error("Error fetching blog posts:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// GET /api/blog/:slug - Obtener post específico por slug (público)
router.get("/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    const post = await prisma.blogPost.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        excerpt: true,
        published: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        coverPhoto: {
          select: {
            id: true,
            path: true,
            title: true,
            width: true,
            height: true
          }
        },
        comments: {
          where: { approved: true },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            name: true,
            content: true,
            createdAt: true
          }
        }
      }
    });

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    // Si el post no está publicado, solo permitir acceso a usuarios autenticados
    if (!post.published) {
      try {
        // Intentar verificar token sin requerir autenticación
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
          return res.status(404).json({ error: "Post not found" });
        }

        // Verificar token pero no fallar si es inválido
        const jwt = await import('jsonwebtoken');
        jwt.default.verify(token, process.env.JWT_SECRET || "dj_josepe_secret_key_2024");
      } catch {
        return res.status(404).json({ error: "Post not found" });
      }
    }

    res.json(post);

  } catch (err) {
    console.error("Error fetching blog post:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// POST /api/blog - Crear nuevo post (requiere autenticación)
router.post("/", authenticateToken, validateBlogPost, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { title, content, excerpt, published = false, coverPhotoId } = req.body;

    // Generar slug único
    const slug = await generateSlug(title);

    const post = await prisma.blogPost.create({
      data: {
        title: title.trim(),
        slug,
        content: content.trim(),
        excerpt: excerpt?.trim(),
        published,
        publishedAt: published ? new Date() : null,
        authorId: req.user.userId,
        coverPhotoId: coverPhotoId || null
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        published: true,
        publishedAt: true,
        createdAt: true,
        author: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        coverPhoto: {
          select: {
            id: true,
            path: true,
            thumbDataUri: true
          }
        }
      }
    });

    console.log(`📝 New blog post created:`, {
      id: post.id,
      title: post.title,
      slug: post.slug,
      published: post.published,
      author: req.user.username
    });

    res.status(201).json(post);

  } catch (err) {
    console.error("Error creating blog post:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// PUT /api/blog/:id - Actualizar post (requiere autenticación)
router.put("/:id", authenticateToken, validateId, validateBlogPost, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const id = parseInt(req.params.id, 10);
    const { title, content, excerpt, published, coverPhotoId, slug: customSlug } = req.body;

    // Verificar que el post existe
    const existingPost = await prisma.blogPost.findUnique({
      where: { id },
      select: { id: true, title: true, published: true }
    });

    if (!existingPost) {
      return res.status(404).json({ error: "Post not found" });
    }

    // Generar slug si el título cambió o se proporciona uno personalizado
    let slug = customSlug;
    if (!slug && title !== existingPost.title) {
      slug = await generateSlug(title, id);
    }

    const updateData = {
      title: title?.trim(),
      content: content?.trim(),
      excerpt: excerpt?.trim(),
      published: published !== undefined ? published : undefined,
      coverPhotoId: coverPhotoId !== undefined ? coverPhotoId : undefined
    };

    // Agregar slug si se generó uno nuevo
    if (slug) {
      updateData.slug = slug;
    }

    // Si se está publicando por primera vez, establecer publishedAt
    if (published && !existingPost.published) {
      updateData.publishedAt = new Date();
    } else if (!published) {
      updateData.publishedAt = null;
    }

    const post = await prisma.blogPost.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        published: true,
        publishedAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        coverPhoto: {
          select: {
            id: true,
            path: true,
            thumbDataUri: true
          }
        }
      }
    });

    res.json(post);

  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Post not found" });
    }

    console.error("Error updating blog post:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

// DELETE /api/blog/:id - Eliminar post (requiere autenticación)
router.delete("/:id", authenticateToken, validateId, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    await prisma.blogPost.delete({
      where: { id }
    });

    console.log(`🗑️ Blog post deleted:`, {
      id,
      deletedBy: req.user.username
    });

    res.json({ success: true, message: "Post deleted successfully" });

  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: "Post not found" });
    }

    console.error("Error deleting blog post:", err);
    res.status(500).json({ error: "internal_error" });
  }
});

export default router;

