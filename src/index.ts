/**
 * mcpiper - MCP Package Manager
 * Main exports for programmatic use
 */

export { configManager, ConfigManager } from './config';
export { RegistryClient } from './api';
export { CacheManager } from './cache';
export {
  BaseAdapter,
  ClaudeCodeAdapter,
  ClaudeDesktopAdapter,
  CursorAdapter,
  adapterRegistry,
  AdapterRegistry,
} from './adapters';
export * from './types';
