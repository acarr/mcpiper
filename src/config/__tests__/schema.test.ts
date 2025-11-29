/**
 * Tests for configuration schema
 */
import { McpiperConfigSchema, DEFAULT_CONFIG } from '../schema';

describe('Configuration Schema', () => {
  it('should validate default config', () => {
    const result = McpiperConfigSchema.safeParse(DEFAULT_CONFIG);
    expect(result.success).toBe(true);
  });

  it('should reject invalid registryUrl', () => {
    const invalidConfig = {
      ...DEFAULT_CONFIG,
      registryUrl: 'not-a-url',
    };

    const result = McpiperConfigSchema.safeParse(invalidConfig);
    expect(result.success).toBe(false);
  });

  it('should reject cacheTTL below minimum', () => {
    const invalidConfig = {
      ...DEFAULT_CONFIG,
      cacheTTL: 30, // Below minimum of 60
    };

    const result = McpiperConfigSchema.safeParse(invalidConfig);
    expect(result.success).toBe(false);
  });

  it('should accept valid config with all fields', () => {
    const validConfig = {
      version: '1.0.0',
      defaultClient: 'claude-code',
      registryUrl: 'https://registry.modelcontextprotocol.io',
      cacheEnabled: true,
      cacheTTL: 3600,
      clients: {
        'claude-code': {
          enabled: true,
        },
      },
      installedServers: {
        'test-server': {
          name: 'test-server',
          client: 'claude-code',
          command: 'npx test-server',
          version: '1.0.0',
          installedAt: '2025-01-01T00:00:00.000Z',
        },
      },
    };

    const result = McpiperConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });
});
