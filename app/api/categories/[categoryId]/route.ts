import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { supabaseAdmin } from "@/lib/supabase";
import { logger } from "@/lib/utils/logger";

/**
 * Update a category
 * PATCH /api/categories/[categoryId]
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ categoryId: string }> }
) {
  try {
    const session = await requireAuth();
    const { categoryId } = await params;
    const body = await request.json();

    const { name, description, prompt_template } = body;

    logger.info("Updating category", { categoryId, userId: session.userId });

    // Get the category to check ownership and fallback status
    const { data: category, error: fetchError } = await supabaseAdmin
      .from("categories")
      .select("*")
      .eq("id", categoryId)
      .eq("user_id", session.userId)
      .single();

    if (fetchError || !category) {
      return NextResponse.json(
        { success: false, error: "Category not found" },
        { status: 404 }
      );
    }

    // Prepare update data
    const updateData: any = {
      prompt_template: prompt_template?.trim(),
    };

    // Only allow name/description updates for non-fallback categories
    if (!category.is_fallback) {
      if (name) updateData.name = name.trim();
      if (description) updateData.description = description.trim();
    }

    // Update the category
    const { data: updatedCategory, error: updateError } = await supabaseAdmin
      .from("categories")
      .update(updateData)
      .eq("id", categoryId)
      .select()
      .single();

    if (updateError) {
      logger.error("Failed to update category", updateError, { categoryId });
      throw updateError;
    }

    logger.info("Category updated successfully", { categoryId });

    return NextResponse.json({
      success: true,
      data: updatedCategory,
    });
  } catch (error) {
    logger.error("Failed to update category", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to update category",
      },
      { status: 500 }
    );
  }
}

/**
 * Delete a category
 * DELETE /api/categories/[categoryId]
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ categoryId: string }> }
) {
  try {
    const session = await requireAuth();
    const { categoryId } = await params;

    logger.info("Deleting category", { categoryId, userId: session.userId });

    // Get the category to check ownership and fallback status
    const { data: category, error: fetchError } = await supabaseAdmin
      .from("categories")
      .select("*")
      .eq("id", categoryId)
      .eq("user_id", session.userId)
      .single();

    if (fetchError || !category) {
      return NextResponse.json(
        { success: false, error: "Category not found" },
        { status: 404 }
      );
    }

    // Prevent deletion of fallback category
    if (category.is_fallback) {
      return NextResponse.json(
        { success: false, error: "Cannot delete the fallback category" },
        { status: 400 }
      );
    }

    // Delete the category
    const { error: deleteError } = await supabaseAdmin
      .from("categories")
      .delete()
      .eq("id", categoryId);

    if (deleteError) {
      logger.error("Failed to delete category", deleteError, { categoryId });
      throw deleteError;
    }

    logger.info("Category deleted successfully", { categoryId });

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    logger.error("Failed to delete category", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to delete category",
      },
      { status: 500 }
    );
  }
}
