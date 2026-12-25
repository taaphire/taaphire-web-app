import { after, NextResponse } from "next/server";
import { SeverityNumber } from "@opentelemetry/api-logs";
import { PrismaClient } from "@prisma/client";
import { careerChat } from "@/lib/ai/gemini";
import { getServerSession } from "@/lib/auth";
import { posthogLogger, posthogLogProvider } from "@/instrumentation";

const prisma = new PrismaClient();

function flushPostHogLogs() {
  after(async () => {
    await posthogLogProvider?.forceFlush().catch(() => {});
  });
}

export async function POST(request: Request) {
  try {
    /*
     * Authenticate using the Authorization header.
     */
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
      message,
      context = {},
      conversationId,
    } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        {
          error: "Message is required",
        },
        { status: 400 }
      );
    }

    console.log(
      `📨 Chat request from: ${session.email}`
    );

    console.log(
      `💬 Message: ${message.substring(0, 80)}...`
    );

    /*
     * Get the user's actual profile from the
     * authenticated session.
     */
    const profile =
      await prisma.talentProfile.findUnique({
        where: {
          email: session.email,
        },
        include: {
          projects: true,
        },
      });

    if (!profile) {
      console.warn(
        `⚠️ Profile not found for: ${session.email}`
      );
    }

    /*
     * Build rich AI context.
     *
     * The frontend can send:
     * - conversationHistory
     * - resumeText
     * - attachments
     * - currentPage
     *
     * But we always obtain the actual profile
     * from the authenticated user.
     */
    const aiContext = {
      profile: profile
        ? {
            id: profile.id,
            email: profile.email,
            bio: profile.bio,
            skills: profile.skills,
            experience: profile.experience,
            yearsOfExperience:
              profile.yearsOfExperience,
            seniorityLevel:
              profile.seniorityLevel,
            availability:
              profile.availability,
            hourlyRate:
              profile.hourlyRate,
            trustScore:
              profile.trustScore,
            completionPercentage:
              profile.completionPercentage,
            verificationStatus:
              profile.verificationStatus,
            linkedinUrl:
              profile.linkedinUrl,

            projects:
              profile.projects.map(
                (project: any) => ({
                  title: project.title,
                  description:
                    project.description,
                  skills: project.skills,
                  link: project.link,
                })
              ),
          }
        : null,

      conversationHistory:
        Array.isArray(
          context?.conversationHistory
        )
          ? context.conversationHistory
          : [],

      resumeText:
        typeof context?.resumeText === "string"
          ? context.resumeText
          : "",

      attachments:
        Array.isArray(context?.attachments)
          ? context.attachments
          : [],

      currentPage:
        typeof context?.currentPage === "string"
          ? context.currentPage
          : undefined,
    };

    console.log(
      "🔄 Calling TaapHire careerChat..."
    );

    posthogLogger?.emit({
      body: "ai_chat_request_started",
      severityNumber: SeverityNumber.INFO,
      attributes: {
        endpoint: "/api/ai/chat",
        operation: "career_chat",
      },
    });
    flushPostHogLogs();

    const response = await careerChat(
      message.trim(),
      aiContext,
      {
        distinctId: session.userId,
        sessionId:
          typeof conversationId === "string" && conversationId
            ? conversationId
            : null,
        spanName: "career_chat",
      },
    );

    if (!response) {
      console.error(
        "❌ careerChat returned empty response"
      );

      posthogLogger?.emit({
        body: "ai_chat_response_empty",
        severityNumber: SeverityNumber.ERROR,
        attributes: {
          endpoint: "/api/ai/chat",
          operation: "career_chat",
        },
      });
      flushPostHogLogs();

      return NextResponse.json(
        {
          error: "Empty AI response",
        },
        { status: 500 }
      );
    }

    console.log(
      "✅ Chat response successful"
    );

    posthogLogger?.emit({
      body: "ai_chat_response_completed",
      severityNumber: SeverityNumber.INFO,
      attributes: {
        endpoint: "/api/ai/chat",
        operation: "career_chat",
      },
    });
    flushPostHogLogs();

    return NextResponse.json({
      success: true,
      response,
    });
  } catch (error: any) {
    posthogLogger?.emit({
      body: "ai_chat_request_failed",
      severityNumber: SeverityNumber.ERROR,
      attributes: {
        endpoint: "/api/ai/chat",
        operation: "career_chat",
      },
    });
    flushPostHogLogs();

    console.error(
      "❌ Chat API Error:",
      {
        message: error?.message,
        status: error?.status,
        code: error?.code,
        details: error?.toString(),
      }
    );

    return NextResponse.json(
      {
        error:
          "AI service temporarily unavailable",

        debug:
          process.env.NODE_ENV === "development"
            ? error?.message
            : undefined,
      },
      { status: 500 }
    );
  }
}