import { TEMPLATE_VARIABLE_REGEX } from "@/lib/constants";

/**
 * Replaces template variables like {{variableName}} with actual values
 *
 * Example:
 * interpolateTemplate("Hello {{name}}", { name: "John" }) => "Hello John"
 */
export function interpolateTemplate(
  template: string,
  variables: Record<string, string>
): string {
  return template.replace(TEMPLATE_VARIABLE_REGEX, (match, variableName) => {
    return variables[variableName] || match;
  });
}

/**
 * Extracts all variable names from a template string
 *
 * Example:
 * extractTemplateVariables("Hello {{name}} from {{city}}") => ["name", "city"]
 */
export function extractTemplateVariables(template: string): string[] {
  const variables: string[] = [];
  let match;

  // Reset regex lastIndex
  const regex = new RegExp(TEMPLATE_VARIABLE_REGEX);

  while ((match = regex.exec(template)) !== null) {
    variables.push(match[1]);
  }

  return [...new Set(variables)]; // Remove duplicates
}

/**
 * Validates that a template only uses allowed variable names
 */
export function validateTemplate(
  template: string,
  allowedVariables: string[]
): { valid: boolean; invalidVariables: string[] } {
  const usedVariables = extractTemplateVariables(template);
  const invalidVariables = usedVariables.filter(
    (v) => !allowedVariables.includes(v)
  );

  return {
    valid: invalidVariables.length === 0,
    invalidVariables,
  };
}
