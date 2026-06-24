import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { supabaseAdmin } from "@/lib/supabase";
import { logger } from "@/lib/utils/logger";

/**
 * Create a new category
 * POST /api/categories
 */
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();

    const { name, description, prompt_template } = body;

    if (!name || !description || !prompt_template) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    logger.info("Creating category", { userId: session.userId, name });

    // Create the category
    const { data: category, error } = await supabaseAdmin
      .from("categories")
      .insert({
        user_id: session.userId,
        name: name.trim(),
        description: description.trim(),
        prompt_template: prompt_template.trim(),
        is_fallback: false,
      })
      .select()
      .single();

    if (error) {
      logger.error("Failed to create category", error, { userId: session.userId });
      throw error;
    }

    logger.info("Category created successfully", {
      userId: session.userId,
      categoryId: category.id,
    });

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    logger.error("Failed to create category", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to create category",
      },
      { status: 500 }
    );
  }
}
