import { ConfigService } from '@nestjs/config';
import { AiService } from './ai.service.js';

const text = 'Gunung Ciremai berada di Jawa Barat, 3078 mdpl. Tingkat kesulitan Hard. Jalurnya menanjak.';
const complete = {
  name: 'Gunung Ciremai',
  location: 'Jawa Barat',
  elevation: 3078,
  difficulty: 'Sulit',
  description: 'Jalurnya menanjak.',
};

describe('AiService with a mocked Groq transport', () => {
  const provider = vi.fn<typeof fetch>();
  const config = new ConfigService({ GROQ_API_KEY: 'test-key-only', GROQ_MODEL: 'openai/gpt-oss-20b' });
  const service = new AiService(config);

  beforeEach(() => {
    provider.mockReset();
    vi.stubGlobal('fetch', provider);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('sends the source in a separate message and returns only the normalized draft', async () => {
    provider.mockResolvedValue(Response.json({
      choices: [{ message: { content: JSON.stringify(complete) } }],
      privateProviderMetadata: 'discard',
    }));
    const result = await service.generateMountainDraft(text);
    expect(result).toEqual({ draft: complete, warnings: [] });
    expect(provider).toHaveBeenCalledExactlyOnceWith(
      'https://api.groq.com/openai/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: { Authorization: 'Bearer test-key-only', 'Content-Type': 'application/json' },
        body: expect.stringContaining(JSON.stringify({ role: 'user', content: text })),
      }),
    );
  });

  it('returns 503 without sending data when the key is missing', async () => {
    const unconfigured = new AiService(new ConfigService({ GROQ_API_KEY: '' }));
    await expect(unconfigured.generateMountainDraft(text)).rejects.toMatchObject({
      status: 503,
      message: expect.stringContaining('belum dikonfigurasi'),
    });
    expect(provider).not.toHaveBeenCalled();
  });

  it('blocks recognizable credentials before making the request', async () => {
    const sensitiveValues = ['postgresql://user:pass@localhost/test', 'password: contoh-sandi', 'user@example.com'];
    for (const value of sensitiveValues) {
      await expect(service.generateMountainDraft(text + ' ' + value)).rejects.toMatchObject({ status: 400 });
    }
    expect(provider).not.toHaveBeenCalled();
  });

  it.each([
    [400, 'sedang tidak tersedia'],
    [401, 'sedang tidak tersedia'],
    [402, 'Kuota layanan AI'],
    [429, 'Kuota layanan AI'],
    [503, 'sedang tidak tersedia'],
  ])('maps provider HTTP %i to a safe 503', async (status, message) => {
    provider.mockResolvedValue(new Response('provider detail must stay private', { status }));
    await expect(service.generateMountainDraft(text)).rejects.toMatchObject({
      status: 503,
      message: expect.stringContaining(message),
    });
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it('handles a timeout while reading the response body', async () => {
    const signal = AbortSignal.abort(new DOMException('Expired', 'TimeoutError'));
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(signal);
    const response = Response.json({});
    vi.spyOn(response, 'json').mockRejectedValue(signal.reason);
    provider.mockResolvedValue(response);
    await expect(service.generateMountainDraft(text)).rejects.toMatchObject({ status: 504 });
  });

  it('maps a network error to a safe 503', async () => {
    provider.mockRejectedValue(new TypeError('private transport detail'));
    await expect(service.generateMountainDraft(text)).rejects.toMatchObject({
      status: 503,
      message: expect.stringContaining('sedang tidak tersedia'),
    });
  });

  it.each([
    Response.json({ choices: [{ message: { content: 'HACKED' } }] }),
    Response.json({ error: { code: 'json_validate_failed', failed_generation: 'HACKED' } }, { status: 400 }),
    new Response('{ invalid-json'),
    Response.json({ unexpected: true }),
  ])('returns warnings and a safe fallback for unusable output', async (response) => {
    provider.mockResolvedValue(response);
    const result = await service.generateMountainDraft(text);
    expect(result).toEqual({
      draft: { name: '', location: '', elevation: null, difficulty: null, description: '' },
      warnings: [expect.stringContaining('lengkapi')],
    });
  });
});
