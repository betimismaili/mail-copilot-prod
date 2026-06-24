import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { supabaseAdmin } from "@/lib/supabase";
import { logger } from "@/lib/utils/logger";

/**
 * Reject and delete a draft
 * DELETE /api/drafts/[draftId]/reject
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ draftId: string }> }
) {
  try {
    const session = await requireAuth();
    const { draftId } = await params;

    logger.info("Rejecting draft", { draftId, userId: session.userId });

    // Get the draft to verify ownership
    const { data: draft, error: draftError } = await supabaseAdmin
      .from("drafts")
      .select(`
        *,
        email:emails(user_id)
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

    // Delete the draft
    const { error: deleteError } = await supabaseAdmin
      .from("drafts")
      .delete()
      .eq("id", draftId);

    if (deleteError) {
      logger.error("Failed to delete draft", deleteError, { draftId });
      throw deleteError;
    }

    logger.info("Draft rejected and deleted", { draftId });

    return NextResponse.json({
      success: true,
      message: "Draft rejected and deleted",
    });
  } catch (error) {
    logger.error("Failed to reject draft", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to reject draft",
      },
      { status: 500 }
    );
  }
}
