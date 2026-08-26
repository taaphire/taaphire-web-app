import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> } // ✅ 1. Type as Promise
) {
  try {
    // ✅ 2. Await the params
    const { slug } = await params;

    const post = await prisma.blogPost.findUnique({
      where: { 
        slug: slug,
        status: 'PUBLISHED',
      },
      include: {
        category: true,
        tags: true,
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Track view
    await prisma.blogView.create({
      data: {
        postId: post.id,
        ipAddress: request.headers.get('x-forwarded-for') || null,
        userAgent: request.headers.get('user-agent') || null,
      },
    });

    // Increment view count
    await prisma.blogPost.update({
      where: { id: post.id },
      data: {
        views: { increment: 1 },
      },
    });

    // Find related posts
    const relatedPosts = await prisma.blogPost.findMany({
      where: {
        AND: [
          {
            OR: [
              { categoryId: post.categoryId },
              { tags: { some: { id: { in: post.tags.map(t => t.id) } } } },
            ],
          },
          { id: { not: post.id } },
          { status: 'PUBLISHED' },
        ],
      },
      include: {
        category: true,
        tags: true,
      },
      orderBy: { publishedAt: 'desc' },
      take: 3,
    });

    return NextResponse.json({
      post,
      relatedPosts,
    });
  } catch (error) {
    console.error('Error fetching post:', error);
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}