const difficultyOptions = {
  Mudah: ['mudah', 'easy'],
  Menengah: ['menengah', 'medium', 'moderate'],
  Sulit: ['sulit', 'hard'],
} as const;

type Difficulty = keyof typeof difficultyOptions;

export interface MountainDraft {
  name: string;
  location: string;
  elevation: number | null;
  difficulty: Difficulty | null;
  description: string;
}

function parseOutput(output: unknown): Record<string, unknown> {
  if (typeof output === 'string') {
    try {
      output = JSON.parse(output);
    } catch {
      return {};
    }
  }
  if (!output || typeof output !== 'object' || Array.isArray(output)) return {};
  return output as Record<string, unknown>;
}

function comparable(text: string) {
  return text.toLowerCase().replace(/\s+/g, ' ');
}

function normalizeText(value: unknown, max: number, source?: string) {
  if (typeof value !== 'string' || /[<>]/.test(value)) return '';
  const trimmed = value.trim();
  if (source !== undefined && !source.includes(comparable(trimmed))) return '';
  return Array.from(trimmed).slice(0, max).join('');
}

export function normalizeMountainDraft(rawOutput: unknown, sourceText?: string): MountainDraft {
  const { name, location, elevation, difficulty, description } = parseOutput(rawOutput);
  const source = sourceText === undefined ? undefined : comparable(sourceText);
  const normalizedDifficulty = typeof difficulty === 'string' ? difficulty.trim().toLowerCase() : '';
  const difficultyMatch = (Object.keys(difficultyOptions) as Difficulty[]).find((option) =>
    difficultyOptions[option].some((label) => label === normalizedDifficulty) &&
    (source === undefined || difficultyOptions[option].some((label) => new RegExp('\\b' + label + '\\b').test(source))),
  );
  const validElevation = typeof elevation === 'number' && Number.isInteger(elevation) &&
    elevation >= 1 && elevation <= 9000 &&
    (source === undefined || Array.from(source.matchAll(/(?<![\d.,+-])(?:\d{1,3}(?:[.,]\d{3})+|\d+)(?!\d|[.,]\d)/g),
      ([number]) => Number(number.replace(/[.,]/g, '')),
    ).includes(elevation));

  return {
    name: normalizeText(name, 120, source),
    location: normalizeText(location, 160, source),
    elevation: validElevation ? elevation : null,
    difficulty: difficultyMatch ?? null,
    description: normalizeText(description, 600, source),
  };
}
