/**
 * Registry for managing MCP client adapters
 */
import { IClientAdapter } from '../types';
import { ClaudeCodeAdapter } from './ClaudeCodeAdapter';
import { ClaudeDesktopAdapter } from './ClaudeDesktopAdapter';
import { CursorAdapter } from './CursorAdapter';

export class AdapterRegistry {
  private adapters: Map<string, IClientAdapter>;

  constructor() {
    this.adapters = new Map();
    this.registerDefaultAdapters();
  }

  /**
   * Register default adapters
   */
  private registerDefaultAdapters(): void {
    this.register(new ClaudeCodeAdapter());
    this.register(new ClaudeDesktopAdapter());
    this.register(new CursorAdapter());
  }

  /**
   * Register a new adapter
   */
  register(adapter: IClientAdapter): void {
    this.adapters.set(adapter.name, adapter);
  }

  /**
   * Get an adapter by name
   */
  get(name: string): IClientAdapter | undefined {
    return this.adapters.get(name);
  }

  /**
   * Get all registered adapters
   */
  getAll(): IClientAdapter[] {
    return Array.from(this.adapters.values());
  }

  /**
   * Get all adapter names
   */
  getNames(): string[] {
    return Array.from(this.adapters.keys());
  }

  /**
   * Detect all installed clients
   */
  async detectAll(): Promise<IClientAdapter[]> {
    const detected: IClientAdapter[] = [];

    for (const adapter of this.adapters.values()) {
      const isInstalled = await adapter.detect();
      if (isInstalled) {
        detected.push(adapter);
      }
    }

    return detected;
  }

  /**
   * Detect and return the first installed client
   */
  async detectFirst(): Promise<IClientAdapter | null> {
    for (const adapter of this.adapters.values()) {
      const isInstalled = await adapter.detect();
      if (isInstalled) {
        return adapter;
      }
    }

    return null;
  }

  /**
   * Check if a client is available
   */
  async isClientAvailable(name: string): Promise<boolean> {
    const adapter = this.get(name);
    if (!adapter) return false;

    return await adapter.detect();
  }
}

// Export singleton instance
export const adapterRegistry = new AdapterRegistry();
