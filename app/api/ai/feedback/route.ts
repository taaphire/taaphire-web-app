import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import {getServerSession} from '@/lib/auth'

const prisma = new PrismaClient();

const ALLOWED_RATINGS = [
  "POSITIVE",
  "NEGATIVE",
];

const ALLOWED_CATEGORIES = [
  "INACCURATE",
  "NOT_HELPFUL",
  "WRONG_CAREER_ADVICE",
  "TECHNICAL_ERROR",
  "OTHER",
];

export async function POST(request: Request) {
  try {
    const session = getServerSession(request);

    if (!session?.email) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      rating,
      feedback,
      category,
      conversationId,
      messageId,
    } = body;

    /*
     * Validate rating
     */
    if (
      !rating ||
      !ALLOWED_RATINGS.includes(
        String(rating).toUpperCase()
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Rating must be POSITIVE or NEGATIVE.",
        },
        { status: 400 }
      );
    }

    /*
     * Validate feedback length
     */
    if (
      feedback &&
      typeof feedback === "string" &&
      feedback.length > 2000
    ) {
      return NextResponse.json(
        {
          error:
            "Feedback cannot exceed 2000 characters.",
        },
        { status: 400 }
      );
    }

    /*
     * Validate category
     */
    if (
      category &&
      !ALLOWED_CATEGORIES.includes(
        String(category).toUpperCase()
      )
    ) {
      return NextResponse.json(
        {
          error: "Invalid feedback category.",
        },
        { status: 400 }
      );
    }

    /*
     * Find the user's talent profile.
     */
    const profile =
      await prisma.talentProfile.findUnique({
        where: {
          email: session.email,
        },
        select: {
          id: true,
        },
      });

    /*
     * Save feedback
     */
    const saved =
      await prisma.aIFeedback.create({
        data: {
          email: session.email,

          talentId:
            profile?.id || null,

          conversationId:
            conversationId || null,

          messageId:
            messageId || null,

          rating:
            String(rating).toUpperCase(),

          feedback:
            feedback?.trim() || null,

          category:
            category
              ? String(category).toUpperCase()
              : null,
        },
      });

    console.log(
      `👍 AI feedback received from ${session.email}: ${saved.rating}`
    );

    return NextResponse.json({
      success: true,
      feedback: {
        id: saved.id,
        rating: saved.rating,
      },
    });
  } catch (error: any) {
    console.error(
      "❌ AI feedback error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to save feedback right now.",
        debug:
          process.env.NODE_ENV === "development"
            ? error?.message
            : undefined,
      },
      { status: 500 }
    );
  }
}