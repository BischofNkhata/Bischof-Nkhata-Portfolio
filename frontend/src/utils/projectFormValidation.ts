/**
 * Project Form Field Validation Utilities
 * Ensures each field follows its specific format rules
 */

export interface FieldValidation {
  isValid: boolean;
  error?: string;
  warning?: string;
  suggestions?: string[];
}

export function validateRequired(value: string, fieldName: string): FieldValidation {
  if (!value.trim()) {
    return { isValid: false, error: `${fieldName} is required` };
  }
  return { isValid: true };
}

// Title: A short sentence (max 100 chars, single line)
export function validateTitle(value: string): FieldValidation {
  if (!value.trim()) {
    return { isValid: false, error: 'Title is required' };
  }

  const trimmed = value.trim();

  if (trimmed.length > 100) {
    return { isValid: false, error: 'Title must be 100 characters or less' };
  }

  if (trimmed.includes('\n')) {
    return { isValid: false, error: 'Title must be a single line' };
  }

  if (trimmed.split(' ').length < 2) {
    return { isValid: true, warning: 'Consider making the title more descriptive' };
  }

  return { isValid: true };
}

// Overview: A short paragraph (2-4 sentences, max 300 chars)
export function validateOverview(value: string): FieldValidation {
  if (!value.trim()) {
    return { isValid: false, error: 'Overview is required' };
  }

  const trimmed = value.trim();

  if (trimmed.length < 50) {
    return { isValid: false, error: 'Overview should be at least 50 characters' };
  }

  if (trimmed.length > 400) {
    return { isValid: false, error: 'Overview should be no more than 400 characters (keep it brief)' };
  }

  const sentences = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length < 2) {
    return { isValid: true, warning: 'Consider adding 2-3 sentences for better description' };
  }

  return { isValid: true };
}

// Goals & Success Criteria: Bullet sentences only (-, *, numbers)
export function validateGoals(value: string): FieldValidation {
  if (!value.trim()) {
    return { isValid: false, error: 'Goals & Success Criteria is required' };
  }

  const trimmed = value.trim();
  const lines = trimmed.split('\n').filter((line) => line.trim().length > 0);

  if (lines.length === 0) {
    return { isValid: false, error: 'Add at least one goal' };
  }

  // Check if lines are formatted as bullets
  const bulletPattern = /^[\s]*[-*•][\s]+|^[\s]*\d+[\s]*[.):][\s]+/;
  const validLines = lines.filter((line) => bulletPattern.test(line));

  if (validLines.length < lines.length) {
    return {
      isValid: false,
      error: `Format error: Use bullets (-, *, •) or numbers (1., 1)) at the start of each line`,
      suggestions: [
        `Example: "- First goal here"`,
        `Example: "• Second goal"`,
        `Example: "1. Third goal"`,
      ],
    };
  }

  return { isValid: true };
}

// Detailed sections: Section header + paragraph(s)
export function validateDetailedSection(value: string, fieldName: string): FieldValidation {
  if (!value.trim()) {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const trimmed = value.trim();

  if (trimmed.length < 100) {
    return { isValid: false, error: `${fieldName} should be at least 100 characters for detailed content` };
  }

  if (trimmed.length > 2000) {
    return { isValid: false, error: `${fieldName} is too long (max 2000 characters)` };
  }

  // Check if it looks like it has sections (headers and content)
  const hasLineBreaks = trimmed.includes('\n');
  if (!hasLineBreaks) {
    return {
      isValid: true,
      warning: `${fieldName}: Consider break it into multiple paragraphs for better readability`,
      suggestions: [`Use line breaks between sections and paragraphs`],
    };
  }

  return { isValid: true };
}

// Reflection: Subsection supported markdown
export function validateReflection(value: string): FieldValidation {
  if (!value.trim()) {
    return { isValid: false, error: 'Reflection is required' };
  }

  const trimmed = value.trim();

  if (trimmed.length < 50) {
    return { isValid: false, error: 'Reflection should be at least 50 characters' };
  }

  if (trimmed.length > 2000) {
    return { isValid: false, error: 'Reflection is too long (max 2000 characters)' };
  }

  return { isValid: true };
}

/**
 * Calculate character count and warnings
 */
export function getFieldMetrics(value: string) {
  return {
    charCount: value.length,
    lineCount: value.split('\n').length,
    wordCount: value.trim() ? value.trim().split(/\s+/).length : 0,
  };
}

/**
 * Format hints for each field type
 */
export const FieldHints = {
  title: 'A short, descriptive sentence (max 100 chars, single line)',
  problem: 'What was the core problem or need being addressed?',
  solution: 'High-level description of the solution delivered',
  lessons: 'Key takeaways or lessons learned from the project',
  overview: 'A brief paragraph describing the project (2-4 sentences, max 400 chars)',
  status: 'Current project status: live, archived, or development',
  duration: 'Project timeline (e.g., "9 weeks", "2 days (48 hours)")',
  team_size: 'Number of people on the team (e.g., "5 people", "Solo project")',
  my_role: 'Your specific role (e.g., "Lead Full-Stack Developer")',
  top_achievements: 'Key impact metrics as bullets (e.g., "* 96% success rate")',
  goals: 'Bullet points only (use -, *, •, or numbers like 1., 2.)',
  planning: 'Detailed section with header and paragraphs describing your planning process',
  solutionDesign: 'Detailed section with header and paragraphs about your solution design',
  implementation: 'Detailed section with header and paragraphs about the implementation process',
  challenges: 'Detailed section with header and paragraphs about challenges and how you solved them',
  results: 'Detailed section with header and paragraphs about results and impact',
  reflection: 'Personal reflection with markdown subsections (use ## headers)',
};

/**
 * Validate all fields at once
 */
export function validateProjectForm(form: any) {
  const errors: Record<string, string> = {};

  const titleValidation = validateTitle(form.title);
  if (!titleValidation.isValid) {
    errors.title = titleValidation.error || 'Invalid title';
  }

  const problemValidation = validateRequired(form.problem || '', 'Problem Statement');
  if (!problemValidation.isValid) {
    errors.problem = problemValidation.error || 'Invalid problem';
  }

  const solutionBaseValidation = validateRequired(form.solution || '', 'Solution Statement');
  if (!solutionBaseValidation.isValid) {
    errors.solution = solutionBaseValidation.error || 'Invalid solution';
  }

  const lessonsValidation = validateRequired(form.lessons || '', 'Lessons Learned');
  if (!lessonsValidation.isValid) {
    errors.lessons = lessonsValidation.error || 'Invalid lessons';
  }

  const overviewValidation = validateOverview(form.overview || '');
  if (!overviewValidation.isValid) {
    errors.overview = overviewValidation.error || 'Invalid overview';
  }

  const goalsValidation = validateGoals(form.goals || '');
  if (!goalsValidation.isValid) {
    errors.goals = goalsValidation.error || 'Invalid goals';
  }

  const planningValidation = validateDetailedSection(form.planning || '', 'Planning & Research');
  if (!planningValidation.isValid) {
    errors.planning = planningValidation.error || 'Invalid planning section';
  }

  const solutionValidation = validateDetailedSection(form.solution_design || '', 'Solution Design');
  if (!solutionValidation.isValid) {
    errors.solution_design = solutionValidation.error || 'Invalid solution design';
  }

  const implementationValidation = validateDetailedSection(form.implementation || '', 'Implementation Process');
  if (!implementationValidation.isValid) {
    errors.implementation = implementationValidation.error || 'Invalid implementation';
  }

  const challengesValidation = validateDetailedSection(form.challenges || '', 'Challenges & Solutions');
  if (!challengesValidation.isValid) {
    errors.challenges = challengesValidation.error || 'Invalid challenges section';
  }

  const resultsValidation = validateDetailedSection(form.results || '', 'Results & Impact');
  if (!resultsValidation.isValid) {
    errors.results = resultsValidation.error || 'Invalid results section';
  }

  const reflectionValidation = validateReflection(form.reflection || '');
  if (!reflectionValidation.isValid) {
    errors.reflection = reflectionValidation.error || 'Invalid reflection';
  }

  const achievementsValidation = validateGoals(form.top_achievements || '');
  if (!achievementsValidation.isValid) {
    errors.top_achievements = achievementsValidation.error || 'Invalid top achievements section (use bullets)';
  }

  return errors;
}

