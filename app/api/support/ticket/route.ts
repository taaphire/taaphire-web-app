import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getUserSession } from "@/lib/auth";

const prisma = new PrismaClient();

const ALLOWED_CATEGORIES = [
  "ACCOUNT",
  "PROFILE",
  "CV",
  "APPLICATION",
  "INTERVIEW",
  "CONTRACT",
  "PAYMENT",
  "TECHNICAL",
  "AI",
  "OTHER",
];

const ALLOWED_PRIORITIES = [
  "LOW",
  "NORMAL",
  "HIGH",
  "URGENT",
];

export async function POST(request: Request) {
  try {
    /*
     * Authentication
     */
    const session = getUserSession();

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
      subject,
      message,
      category = "OTHER",
      priority = "NORMAL",
      conversationId,
      aiSummary,
    } = body;

    /*
     * Required fields
     */
    if (
      !subject ||
      typeof subject !== "string"
    ) {
      return NextResponse.json(
        {
          error:
            "Support ticket subject is required.",
        },
        { status: 400 }
      );
    }

    if (
      !message ||
      typeof message !== "string"
    ) {
      return NextResponse.json(
        {
          error:
            "Support ticket message is required.",
        },
        { status: 400 }
      );
    }

    /*
     * Length validation
     */
    if (subject.length > 200) {
      return NextResponse.json(
        {
          error:
            "Subject cannot exceed 200 characters.",
        },
        { status: 400 }
      );
    }

    if (message.length > 10000) {
      return NextResponse.json(
        {
          error:
            "Message cannot exceed 10,000 characters.",
        },
        { status: 400 }
      );
    }

    /*
     * Category validation
     */
    const normalizedCategory =
      String(category).toUpperCase();

    if (
      !ALLOWED_CATEGORIES.includes(
        normalizedCategory
      )
    ) {
      return NextResponse.json(
        {
          error: "Invalid support category.",
        },
        { status: 400 }
      );
    }

    /*
     * Priority validation
     */
    const normalizedPriority =
      String(priority).toUpperCase();

    if (
      !ALLOWED_PRIORITIES.includes(
        normalizedPriority
      )
    ) {
      return NextResponse.json(
        {
          error: "Invalid priority.",
        },
        { status: 400 }
      );
    }

    /*
     * Find user's talent profile.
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
     * Create ticket
     */
    const ticket =
      await prisma.supportTicket.create({
        data: {
          email: session.email,

          talentId:
            profile?.id || null,

          subject:
            subject.trim(),

          message:
            message.trim(),

          category:
            normalizedCategory,

          priority:
            normalizedPriority,

          status: "OPEN",

          conversationId:
            conversationId || null,

          aiSummary:
            aiSummary?.trim() || null,
        },
      });

    console.log(
      `🎫 Support ticket created: ${ticket.id}`
    );

    return NextResponse.json(
      {
        success: true,

        ticket: {
          id: ticket.id,
          subject: ticket.subject,
          category: ticket.category,
          priority: ticket.priority,
          status: ticket.status,
          createdAt: ticket.createdAt,
        },

        message:
          "Your support request has been submitted successfully.",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error(
      "❌ Support ticket error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to create your support request right now.",
        debug:
          process.env.NODE_ENV === "development"
            ? error?.message
            : undefined,
      },
      { status: 500 }
    );
  }
}