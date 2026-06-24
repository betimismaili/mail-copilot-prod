import OpenAI from "openai";
import { requireOpenAI } from "@/lib/env";
import { logger } from "@/lib/utils/logger";

/**
 * Initialize OpenAI client
 */
export const openai = new OpenAI({
  apiKey: requireOpenAI(),
});

/**
 * Category classification result
 */
export interface CategoryClassification {
  categoryIndex: number;
  confidence: number;
  reasoning: string;
}

/**
 * Draft generation result
 */
export interface DraftGeneration {
  subject: string;
  body: string;
  reasoning: string;
}

/**
 * Classify an email into a category using OpenAI
 */
export async function classifyEmail(
  emailContent: {
    from: string;
    subject: string;
    body: string;
  },
  categories: Array<{
    id: string;
    name: string;
    description: string;
  }>
): Promise<CategoryClassification> {
  try {
    logger.info("Classifying email with OpenAI", {
      subject: emailContent.subject,
      categoriesCount: categories.length,
    });

    const prompt = `You are an AI assistant for a Dutch real estate agency (Van Berg Makelaardij).
Your task is to classify incoming emails into the most appropriate category.

Email Details:
- From: ${emailContent.from}
- Subject: ${emailContent.subject}
- Body: ${emailContent.body.substring(0, 1000)}

Available Categories:
${categories.map((c, i) => `${i + 1}. ${c.name} (ID: ${c.id}): ${c.description}`).join("\n")}

Analyze the email and respond with a JSON object containing:
{
  "categoryIndex": the number (1-${categories.length}) of the best matching category,
  "confidence": a number between 0 and 1 indicating your confidence,
  "reasoning": "brief explanation of why this category was chosen"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert email classifier for a Dutch real estate agency. Respond only with valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(
      response.choices[0].message.content || "{}"
    ) as CategoryClassification;

    logger.info("Email classified successfully", {
      categoryId: result.categoryId,
      confidence: result.confidence,
    });

    return result;
  } catch (error) {
    logger.error("Failed to classify email", error);
    throw error;
  }
}

/**
 * Generate a draft reply for an email using OpenAI
 */
export async function generateDraft(
  emailContent: {
    from: string;
    senderName: string;
    subject: string;
    body: string;
  },
  category: {
    name: string;
    promptTemplate: string;
  }
): Promise<DraftGeneration> {
  try {
    logger.info("Generating draft with OpenAI", {
      subject: emailContent.subject,
      category: category.name,
    });

    // Replace template variables
    const prompt = category.promptTemplate
      .replace(/\{\{senderName\}\}/g, emailContent.senderName || "de afzender")
      .replace(/\{\{subject\}\}/g, emailContent.subject);

    const systemPrompt = `You are an AI assistant for Van Berg Makelaardij, a Dutch real estate agency.
You write professional, friendly email responses in Dutch.

IMPORTANT INSTRUCTIONS:
- Write the email in DUTCH (Nederlands)
- Use professional but warm tone
- Keep responses concise (2-3 paragraphs max)
- Include a proper greeting and closing
- Sign off as "Met vriendelijke groet, Van Berg Makelaardij"

Original Email Context:
- From: ${emailContent.from}
- Subject: ${emailContent.subject}
- Body: ${emailContent.body.substring(0, 800)}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: `${prompt}\n\nGenerate a draft reply and also explain your reasoning. Respond with a JSON object:
{
  "subject": "Re: [original subject]",
  "body": "the email body in Dutch",
  "reasoning": "brief explanation of the approach taken"
}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(
      response.choices[0].message.content || "{}"
    ) as DraftGeneration;

    logger.info("Draft generated successfully", {
      subjectLength: result.subject.length,
      bodyLength: result.body.length,
    });

    return result;
  } catch (error) {
    logger.error("Failed to generate draft", error);
    throw error;
  }
}
