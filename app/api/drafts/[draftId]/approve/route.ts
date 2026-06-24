import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { supabaseAdmin } from "@/lib/supabase";
import { createDraft } from "@/lib/gmail/client";
import { logger } from "@/lib/utils/logger";

/**
 * Approve a draft and send it to Gmail
 * POST /api/drafts/[draftId]/approve
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ draftId: string }> }
) {
  try {
    const session = await requireAuth();
    const { draftId } = await params;

    logger.info("Approving draft", { draftId, userId: session.userId });

    // Get the draft with email information
    const { data: draft, error: draftError } = await supabaseAdmin
      .from("drafts")
      .select(`
        *,
        email:emails(id, user_id, sender_email, gmail_message_id)
      `)
      .eq("id", draftId)
      .single();

    if (draftError || !draft) {
      return NextResponse.json(
        { success: false, error: "Draft not found" },
        { status: 404 }
      );
    }

    // Verify ownership
    if (draft.email.user_id !== session.userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Check if already approved
    if (draft.approved_at) {
      return NextResponse.json(
        { success: false, error: "Draft already approved" },
        { status: 400 }
      );
    }

    // Create draft in Gmail
    const gmailDraft = await createDraft(session.userId, {
      to: draft.email.sender_email,
      subject: draft.subject,
      body: draft.body,
    });

    logger.info("Gmail draft created", {
      draftId,
      gmailDraftId: gmailDraft.id,
    });

    // Mark as approved in database
    const { error: updateError } = await supabaseAdmin
      .from("drafts")
      .update({
        approved_at: new Date().toISOString(),
        gmail_draft_id: gmailDraft.id,
      })
      .eq("id", draftId);

    if (updateError) {
      logger.error("Failed to update draft", updateError, { draftId });
      throw updateError;
    }

    logger.info("Draft approved successfully", { draftId });

    return NextResponse.json({
      success: true,
      message: "Draft approved and sent to Gmail",
      data: {
        draftId,
        gmailDraftId: gmailDraft.id,
      },
    });
  } catch (error) {
    logger.error("Failed to approve draft", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to approve draft",
      },
      { status: 500 }
    );
  }
}
