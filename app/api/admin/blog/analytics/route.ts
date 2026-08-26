import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
// ✅ ADD 'request: Request' HERE
export async function GET(request: Request) {
  try {
    // ✅ Now 'request' is defined and can be passed to getServerSession
    const session = getServerSession(request); 
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [
      totalPosts,
      publishedPosts,
      draftPosts,
      scheduledPosts,
      archivedPosts,
      totalViews,
      mostViewedPosts,
      recentPosts,
      viewsByCategory,
      viewsOverTime,
    ] = await Promise.all([
      prisma.blogPost.count(),
      prisma.blogPost.count({ where: { status: 'PUBLISHED' } }),
      prisma.blogPost.count({ where: { status: 'DRAFT' } }),
      prisma.blogPost.count({ where: { status: 'SCHEDULED' } }),
      prisma.blogPost.count({ where: { status: 'ARCHIVED' } }),
      prisma.blogPost.aggregate({ _sum: { views: true } }),
      prisma.blogPost.findMany({
        orderBy: { views: 'desc' },
        take: 5,
        select: { id: true, title: true, views: true, slug: true },
      }),
      prisma.blogPost.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        take: 5,
        include: { category: true },
      }),
      prisma.blogCategory.findMany({
        include: {
          _count: { select: { posts: true } },
          posts: { select: { views: true } },
        },
      }),
      prisma.blogView.groupBy({
        by: ['viewedAt'],
        _count: true,
        orderBy: { viewedAt: 'desc' },
        take: 30,
      }),
    ]);

    return NextResponse.json({
      totalPosts,
      publishedPosts,
      draftPosts,
      scheduledPosts,
      archivedPosts,
      totalViews: totalViews._sum.views || 0,
      mostViewedPosts,
      recentPosts,
      viewsByCategory: viewsByCategory.map((cat: any) => ({
        name: cat.name,
        views: cat.posts.reduce((sum: number, post: any) => sum + post.views, 0),
        postCount: cat._count.posts,
      })),
      viewsOverTime: viewsOverTime.map((item: any) => ({
        date: item.viewedAt,
        views: item._count,
      })),
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}