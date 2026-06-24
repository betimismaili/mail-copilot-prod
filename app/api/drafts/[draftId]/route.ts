import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { supabaseAdmin } from "@/lib/supabase";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ draftId: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { draftId } = await context.params;
    const body = await request.json();
    const { subject, body: draftBody } = body;

    if (!subject || !draftBody) {
      return NextResponse.json({ error: "Subject and body are required" }, { status: 400 });
    }

    // Verify the draft belongs to the user
    const { data: draft, error: fetchError } = await supabaseAdmin
      .from("drafts")
      .select("id, email:emails!inner(user_id)")
      .eq("id", draftId)
      .eq("email.user_id", session.userId)
      .single();

    if (fetchError || !draft) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    // Update the draft
    const { error: updateError } = await supabaseAdmin
      .from("drafts")
      .update({
        subject,
        body: draftBody,
        updated_at: new Date().toISOString(),
      })
      .eq("id", draftId);

    if (updateError) {
      console.error("Error updating draft:", updateError);
      return NextResponse.json({ error: "Failed to update draft" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in PATCH /api/drafts/[draftId]:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
