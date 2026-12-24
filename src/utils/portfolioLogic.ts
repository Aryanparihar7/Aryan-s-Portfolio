export type ProjectDiscipline = 'All' | 'Product' | 'Systems' | 'AI Tools' | 'Brand';

export interface ProjectSummary {
  id: string;
  discipline: Exclude<ProjectDiscipline, 'All'>;
  title: string;
  company: string;
  year: string;
}

export interface ContactNoteInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactNoteInput, string>>;
}

export function filterProjects<T extends { discipline: Exclude<ProjectDiscipline, 'All'> }>(
  projects: T[],
  discipline: ProjectDiscipline
): T[] {
  if (discipline === 'All') return projects;
  return projects.filter((project) => project.discipline === discipline);
}

export function getAdjacentProjectId<T extends { id: string }>(
  projects: T[],
  currentId: string,
  direction: 'prev' | 'next'
): string | null {
  if (projects.length === 0) return null;
  const idx = projects.findIndex((p) => p.id === currentId);
  if (idx === -1) return projects[0].id;
  if (direction === 'next') {
    return projects[(idx + 1) % projects.length].id;
  }
  return projects[(idx - 1 + projects.length) % projects.length].id;
}

export function validateContactNote(input: ContactNoteInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactNoteInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please share your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please add a short note (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatFlowerCountCopy(count: number): string {
  const safeCount = Math.max(0, Math.floor(count));
  if (safeCount === 0) return 'click the meadow to leave a flower';
  if (safeCount === 1) return 'you left 1 flower for aryan';
  return `you left ${safeCount} flowers for aryan`;
}
