import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { slugify } from '@/lib/utils';

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ✅ 1. ADD 'request: Request' HERE
export async function GET(request: Request) {
  try {
    // ✅ 2. NOW 'request' IS DEFINED AND CAN BE PASSED
    const session = getServerSession(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        include: {
          category: true,
          tags: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blogPost.count({ where }),
    ]);

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

// ✅ 3. ALSO ADD 'request: Request' TO POST
export async function POST(request: Request) {
  try {
    const session = getServerSession(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      slug: inputSlug,
      excerpt,
      content,
      featuredImage,
      categoryId,
      tagIds,
      status,
      publishedAt,
      scheduledFor,
      seoTitle,
      seoDescription,
      keywords,
      primaryKeyword,
    } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const slug = inputSlug || title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
    }

    const wordCount = content ? content.split(/\s+/).length : 0;
    const readTime = Math.ceil(wordCount / 200);

    const post = await prisma.blogPost.create({
      data: {
        title,
        slug,
        excerpt,
        content,
        featuredImage,
        authorName: session.username,
        categoryId,
        status: status || 'DRAFT',
        publishedAt: status === 'PUBLISHED' ? new Date() : publishedAt ? new Date(publishedAt) : null,
        scheduledFor: scheduledFor ? new Date(scheduledFor) : null,
        seoTitle,
        seoDescription,
        keywords: keywords || [],
        primaryKeyword,
        readTime,
      },
      include: { category: true, tags: true },
    });

    if (tagIds && tagIds.length > 0) {
      await prisma.blogPost.update({
        where: { id: post.id },
        data: { tags: { connect: tagIds.map((id: string) => ({ id })) } },
      });
    }

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}