/**
 * Zod schemas for configuration validation
 */
import { z } from 'zod';

/**
 * Client configuration schema
 */
export const ClientConfigSchema = z.object({
  configPath: z.string().optional(),
  enabled: z.boolean(),
});

/**
 * Installed server info schema
 */
export const InstalledServerInfoSchema = z.object({
  name: z.string(),
  client: z.string(),
  command: z.string(),
  version: z.string().optional(),
  installedAt: z.string(),
});

/**
 * Main configuration schema
 */
export const McpiperConfigSchema = z.object({
  version: z.string(),
  defaultClient: z.string().optional(),
  registryUrl: z.string().url(),
  cacheEnabled: z.boolean(),
  cacheTTL: z.number().min(60),
  clients: z.record(ClientConfigSchema),
  installedServers: z.record(InstalledServerInfoSchema),
});

/**
 * Default configuration
 */
export const DEFAULT_CONFIG = {
  version: '1.0.0',
  registryUrl: 'https://registry.modelcontextprotocol.io',
  cacheEnabled: true,
  cacheTTL: 3600,
  clients: {},
  installedServers: {},
} as const;

/**
 * Valid configuration keys that can be set via CLI
 */
export const VALID_CONFIG_KEYS = [
  'defaultClient',
  'registryUrl',
  'cacheEnabled',
  'cacheTTL',
] as const;

export type ValidConfigKey = (typeof VALID_CONFIG_KEYS)[number];
