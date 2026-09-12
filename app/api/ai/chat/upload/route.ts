import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

const ALLOWED_EXTENSIONS = [
  ".pdf",
  ".docx",
  ".txt",
];

function getExtension(filename: string) {
  const lastDot = filename.lastIndexOf(".");

  if (lastDot === -1) {
    return "";
  }

  return filename
    .substring(lastDot)
    .toLowerCase();
}

/**
 * Extract text from PDF.
 *
 * IMPORTANT:
 * We intentionally import the internal parser instead
 * of the package root because pdf-parse@1.1.1 can execute
 * its test code when bundled by Next.js/Turbopack.
 */
async function extractPdfText(buffer: Buffer) {
  const pdfParseModule = await import(
    "pdf-parse/lib/pdf-parse.js"
  );

  const pdfParse =
    (pdfParseModule as any).default ||
    pdfParseModule;

  if (typeof pdfParse !== "function") {
    throw new Error(
      "Unable to initialize PDF parser"
    );
  }

  const result = await pdfParse(buffer);

  return result?.text || "";
}

/**
 * Extract text from DOCX.
 */
async function extractDocxText(buffer: Buffer) {
  const mammoth = await import("mammoth");

  const result = await mammoth.extractRawText({
    buffer,
  });

  return result.value || "";
}

/**
 * Upload and extract CV/document text.
 */
export async function POST(request: Request) {
  try {
    /*
     * Authentication
     */
    const session = getServerSession(request);

    if (!session?.email) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    /*
     * Read multipart/form-data
     */
    const formData = await request.formData();

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error: "No file was uploaded",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Validate filename
     */
    const extension = getExtension(file.name);

    if (
      !ALLOWED_EXTENSIONS.includes(extension)
    ) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Please upload a PDF, DOCX, or TXT file.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Validate MIME type.
     */
    if (
      file.type &&
      !ALLOWED_TYPES.includes(file.type)
    ) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Please upload a PDF, DOCX, or TXT file.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Validate file size.
     */
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error:
            "File is too large. Maximum allowed size is 10 MB.",
        },
        {
          status: 400,
        }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        {
          error: "The uploaded file is empty.",
        },
        {
          status: 400,
        }
      );
    }

    console.log(
      `📎 AI document upload from ${session.email}: ${file.name}`
    );

    /*
     * Convert File -> Buffer
     */
    const arrayBuffer =
      await file.arrayBuffer();

    const buffer = Buffer.from(arrayBuffer);

    let extractedText = "";

    /*
     * Extract text.
     */
    if (extension === ".pdf") {
      extractedText =
        await extractPdfText(buffer);
    } else if (extension === ".docx") {
      extractedText =
        await extractDocxText(buffer);
    } else if (extension === ".txt") {
      extractedText =
        buffer.toString("utf-8");
    }

    /*
     * Clean extracted text.
     */
    extractedText = extractedText
      .replace(/\u0000/g, "")
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    /*
     * Make sure something was extracted.
     */
    if (!extractedText) {
      return NextResponse.json(
        {
          error:
            "We could not extract readable text from this file. If it is a scanned PDF, try uploading a text-based PDF or DOCX.",
        },
        {
          status: 422,
        }
      );
    }

    /*
     * Limit text passed to AI.
     */
    const MAX_EXTRACTED_TEXT = 50000;

    const truncated =
      extractedText.length >
      MAX_EXTRACTED_TEXT;

    const finalText = truncated
      ? extractedText.substring(
          0,
          MAX_EXTRACTED_TEXT
        )
      : extractedText;

    console.log(
      `✅ Extracted ${finalText.length} characters from ${file.name}`
    );

    return NextResponse.json({
      success: true,

      file: {
        name: file.name,
        type: file.type,
        size: file.size,
        extension,
      },

      extractedText: finalText,

      metadata: {
        truncated,
        characterCount:
          finalText.length,
      },
    });
  } catch (error: any) {
    console.error(
      "❌ AI document upload error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "We could not process this document. Please try another file.",

        debug:
          process.env.NODE_ENV ===
          "development"
            ? error?.message
            : undefined,
      },
      {
        status: 500,
      }
    );
  }
}