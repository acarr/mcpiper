/**
 * Configuration manager for mcpiper
 * Handles reading, writing, and validating ~/.mcpiper/config.json
 */
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { McpiperConfig, InstalledServerInfo } from '../types';
import { McpiperConfigSchema, DEFAULT_CONFIG } from './schema';

export class ConfigManager {
  private configDir: string;
  private configPath: string;
  private cacheDir: string;
  private backupDir: string;
  private config: McpiperConfig | null = null;

  constructor() {
    this.configDir = path.join(os.homedir(), '.mcpiper');
    this.configPath = path.join(this.configDir, 'config.json');
    this.cacheDir = path.join(this.configDir, 'cache');
    this.backupDir = path.join(this.configDir, 'backups');
  }

  /**
   * Initialize the configuration directory and config file if they don't exist
   */
  async initialize(): Promise<void> {
    try {
      // Create directories
      await fs.mkdir(this.configDir, { recursive: true });
      await fs.mkdir(this.cacheDir, { recursive: true });
      await fs.mkdir(this.backupDir, { recursive: true });

      // Check if config file exists
      try {
        await fs.access(this.configPath);
      } catch {
        // Config doesn't exist, create default
        await this.writeConfig(DEFAULT_CONFIG as McpiperConfig);
      }

      // Load config into memory
      await this.load();
    } catch (error) {
      throw new Error(
        `Failed to initialize configuration: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Load configuration from disk
   */
  async load(): Promise<McpiperConfig> {
    try {
      const data = await fs.readFile(this.configPath, 'utf-8');
      const parsed = JSON.parse(data);

      // Validate with Zod
      const validated = McpiperConfigSchema.parse(parsed);
      this.config = validated;
      return validated;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error('Configuration file is corrupted (invalid JSON)');
      }
      throw error;
    }
  }

  /**
   * Get the current configuration (load if not in memory)
   */
  async getConfig(): Promise<McpiperConfig> {
    if (!this.config) {
      await this.load();
    }
    return this.config!;
  }

  /**
   * Write configuration to disk with backup
   */
  private async writeConfig(config: McpiperConfig): Promise<void> {
    // Validate before writing
    McpiperConfigSchema.parse(config);

    // Create backup if file exists
    try {
      await fs.access(this.configPath);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(this.backupDir, `config-${timestamp}.json`);
      await fs.copyFile(this.configPath, backupPath);

      // Clean old backups (keep last 10)
      await this.cleanOldBackups();
    } catch {
      // File doesn't exist yet, no backup needed
    }

    // Atomic write using temp file + rename
    const tempPath = `${this.configPath}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(config, null, 2), 'utf-8');
    await fs.rename(tempPath, this.configPath);

    // Update in-memory config
    this.config = config;
  }

  /**
   * Set a configuration value
   */
  async set(key: string, value: any): Promise<void> {
    const config = await this.getConfig();

    // Handle nested keys (e.g., "clients.claude-code.enabled")
    const keys = key.split('.');
    let current: any = config;

    for (let i = 0; i < keys.length - 1; i++) {
      if (!(keys[i] in current)) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }

    current[keys[keys.length - 1]] = value;

    await this.writeConfig(config);
  }

  /**
   * Get a configuration value
   */
  async get(key: string): Promise<any> {
    const config = await this.getConfig();

    const keys = key.split('.');
    let current: any = config;

    for (const k of keys) {
      if (!(k in current)) {
        return undefined;
      }
      current = current[k];
    }

    return current;
  }

  /**
   * Unset a configuration value (remove it or reset to default)
   */
  async unset(key: string): Promise<void> {
    const config = await this.getConfig();

    const keys = key.split('.');
    let current: any = config;

    for (let i = 0; i < keys.length - 1; i++) {
      if (!(keys[i] in current)) {
        return; // Key doesn't exist
      }
      current = current[keys[i]];
    }

    delete current[keys[keys.length - 1]];

    await this.writeConfig(config);
  }

  /**
   * Get all configuration as a plain object
   */
  async getAll(): Promise<McpiperConfig> {
    return await this.getConfig();
  }

  /**
   * Add an installed server to the configuration
   */
  async addInstalledServer(
    serverId: string,
    info: InstalledServerInfo
  ): Promise<void> {
    const config = await this.getConfig();
    config.installedServers[serverId] = info;
    await this.writeConfig(config);
  }

  /**
   * Remove an installed server from the configuration
   */
  async removeInstalledServer(serverId: string): Promise<void> {
    const config = await this.getConfig();
    delete config.installedServers[serverId];
    await this.writeConfig(config);
  }

  /**
   * Get all installed servers
   */
  async getInstalledServers(): Promise<Record<string, InstalledServerInfo>> {
    const config = await this.getConfig();
    return config.installedServers;
  }

  /**
   * Get installed servers for a specific client
   */
  async getInstalledServersForClient(
    clientName: string
  ): Promise<InstalledServerInfo[]> {
    const config = await this.getConfig();
    return Object.values(config.installedServers).filter(
      (server) => server.client === clientName
    );
  }

  /**
   * Clean old backup files (keep last 10)
   */
  private async cleanOldBackups(): Promise<void> {
    try {
      const files = await fs.readdir(this.backupDir);
      const backups = files
        .filter((f) => f.startsWith('config-') && f.endsWith('.json'))
        .map((f) => path.join(this.backupDir, f))
        .sort();

      if (backups.length > 10) {
        const toDelete = backups.slice(0, backups.length - 10);
        await Promise.all(toDelete.map((f) => fs.unlink(f)));
      }
    } catch {
      // Ignore errors during cleanup
    }
  }

  /**
   * Get configuration directory path
   */
  getConfigDir(): string {
    return this.configDir;
  }

  /**
   * Get cache directory path
   */
  getCacheDir(): string {
    return this.cacheDir;
  }

  /**
   * Get backup directory path
   */
  getBackupDir(): string {
    return this.backupDir;
  }
}

// Export singleton instance
export const configManager = new ConfigManager();
