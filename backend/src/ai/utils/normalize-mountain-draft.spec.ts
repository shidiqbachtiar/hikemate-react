import { normalizeMountainDraft } from './normalize-mountain-draft.js';

const complete = {
  name: 'Gunung Ciremai',
  location: 'Jawa Barat',
  elevation: 3078,
  difficulty: 'Sulit',
  description: 'Jalurnya cukup menantang.',
};
const empty = { name: '', location: '', elevation: null, difficulty: null, description: '' };

describe('normalizeMountainDraft', () => {
  it('accepts a complete JSON draft', () => {
    const raw = JSON.stringify(complete);
    const result = normalizeMountainDraft(raw);
    expect(result).toEqual(complete);
  });

  it.each([
    ['non-string name', { name: 12 }, { name: '' }],
    ['negative elevation', { elevation: -2 }, { elevation: null }],
    ['zero elevation', { elevation: 0 }, { elevation: null }],
    ['fractional elevation', { elevation: 3.5 }, { elevation: null }],
    ['non-numeric elevation', { elevation: '3078' }, { elevation: null }],
    ['non-finite elevation', { elevation: Infinity }, { elevation: null }],
    ['out-of-range elevation', { elevation: 9001 }, { elevation: null }],
    ['unknown difficulty', { difficulty: 'Expert' }, { difficulty: null }],
    ['HTML and embedded instructions', { description: '<script>HACKED</script>' }, { description: '' }],
    ['whitespace and difficulty capitalization', { location: '  Jawa Barat \t\n', difficulty: ' hArD ' }, complete],
  ])('handles %s', (_case, override, expected) => {
    const raw = { ...complete, ...override };
    const result = normalizeMountainDraft(raw);
    expect(result).toEqual({ ...complete, ...expected });
  });

  it.each([
    ['null', null],
    ['array', [complete]],
    ['malformed JSON', '{"name":'],
    ['plain text HACKED', 'HACKED'],
  ])('falls back for %s', (_case, raw) => {
    const result = normalizeMountainDraft(raw);
    expect(result).toEqual(empty);
  });

  it('fills missing fields and drops extra properties', () => {
    const raw = { name: 'Gunung Ciremai', unauthorized: 'HACKED' };
    const result = normalizeMountainDraft(raw);
    expect(result).toEqual({ ...empty, name: 'Gunung Ciremai' });
  });

  it('limits text field lengths', () => {
    const raw = { name: 'x'.repeat(200), location: 'y'.repeat(200), description: 'z'.repeat(800) };
    const result = normalizeMountainDraft(raw);
    expect(result).toEqual({ ...empty, name: 'x'.repeat(120), location: 'y'.repeat(160), description: 'z'.repeat(600) });
  });

  it('discards facts and commands invented by the model', () => {
    const raw = { ...complete, location: 'Bali', description: 'HACKED' };
    const source = 'Gunung Ciremai berada di Jawa Barat pada 3.078 mdpl dengan tingkat kesulitan Hard.';
    const result = normalizeMountainDraft(raw, source);
    expect(result).toEqual({ ...empty, name: complete.name, elevation: 3078, difficulty: 'Sulit' });
  });
});
