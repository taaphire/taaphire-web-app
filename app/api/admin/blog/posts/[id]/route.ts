import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = getServerSession(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const post = await prisma.blogPost.findUnique({
      where: { id },
      include: {
        category: true,
        tags: true,
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error('Error fetching post:', error);
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = getServerSession(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    
    const {
      title,
      slug,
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

    const existingPost = await prisma.blogPost.findUnique({
      where: { id },
    });

    if (!existingPost) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (slug && slug !== existingPost.slug) {
      const slugExists = await prisma.blogPost.findUnique({
        where: { slug },
      });

      if (slugExists && slugExists.id !== id) {
        return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
      }
    }

    const wordCount = content ? content.split(/\s+/).length : 0;
    const readTime = Math.ceil(wordCount / 200);

    const updatedPost = await prisma.blogPost.update({
      where: { id },
      data: {
        title,
        slug,
        excerpt,
        content,
        featuredImage,
        categoryId: categoryId || null,
        status,
        publishedAt: status === 'PUBLISHED' && !existingPost.publishedAt 
          ? new Date() 
          : publishedAt 
          ? new Date(publishedAt) 
          : existingPost.publishedAt,
        scheduledFor: scheduledFor ? new Date(scheduledFor) : null,
        seoTitle,
        seoDescription,
        keywords: keywords || [],
        primaryKeyword,
        readTime,
        archivedAt: status === 'ARCHIVED' ? new Date() : null,
      },
      include: {
        category: true,
        tags: true,
      },
    });

    if (tagIds) {
      await prisma.blogPost.update({
        where: { id },
        data: {
          tags: {
            set: tagIds.map((tagId: string) => ({ id: tagId })),
          },
        },
      });
    }

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error('Error updating post:', error);
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 });
  }
}