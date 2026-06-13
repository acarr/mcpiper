/**
 * Core type definitions for mcpiper
 */

/**
 * Configuration for mcpiper stored in ~/.mcpiper/config.json
 */
export interface McpiperConfig {
  version: string;
  defaultClient?: string;
  registryUrl: string;
  cacheEnabled: boolean;
  cacheTTL: number;
  clients: {
    [clientName: string]: ClientConfig;
  };
  installedServers: {
    [serverId: string]: InstalledServerInfo;
  };
}

/**
 * Client-specific configuration
 */
export interface ClientConfig {
  configPath?: string;
  enabled: boolean;
}

/**
 * Information about an installed MCP server
 */
export interface InstalledServerInfo {
  name: string;
  client: string;
  command?: string;        // For npm-based servers
  url?: string;           // For remote servers
  type?: 'npm' | 'remote'; // Installation type
  version?: string;
  installedAt: string;
}

/**
 * MCP Server information from registry (actual API structure)
 */
export interface RegistryServer {
  server: {
    $schema?: string;
    name: string;
    title?: string;
    description?: string;
    repository?: {
      url: string;
      source?: string;
    };
    version?: string;
    packages?: RegistryPackage[];
    remotes?: RegistryRemote[];
  };
  _meta?: {
    'io.modelcontextprotocol.registry/official'?: {
      status?: string;
      publishedAt?: string;
      updatedAt?: string;
      isLatest?: boolean;
    };
  };
}

/**
 * Remote configuration for streamable HTTP servers
 */
export interface RegistryRemote {
  type: string;
  url: string;
}

/**
 * Package information from registry
 */
export interface RegistryPackage {
  registryType: string;
  registryBaseUrl?: string;
  identifier: string;
  version?: string;
  transport?: {
    type: string;
  };
}

/**
 * Installation configuration for a specific client
 */
export interface InstallationConfig {
  command: string;
  args?: string[];
  type: 'npx' | 'npm' | 'docker' | 'custom';
}

/**
 * Additional server metadata
 */
export interface ServerMetadata {
  stars?: number;
  downloads?: number;
  lastUpdated?: string;
}

/**
 * Result of an installation operation
 */
export interface InstallResult {
  success: boolean;
  message: string;
  installedServer?: InstalledServerInfo;
}

/**
 * Result of an uninstallation operation
 */
export interface UninstallResult {
  success: boolean;
  message: string;
}

/**
 * Installed server details
 */
export interface InstalledServer {
  name: string;
  version?: string;
  command: string;
  installedAt: Date;
}

/**
 * Client adapter interface
 */
export interface IClientAdapter {
  readonly name: string;
  readonly displayName: string;

  detect(): Promise<boolean>;
  install(server: RegistryServer, version?: string): Promise<InstallResult>;
  uninstall(serverName: string): Promise<UninstallResult>;
  list(): Promise<InstalledServer[]>;
  getConfigPath(): string | null;
}

/**
 * Registry API search response
 */
export interface RegistrySearchResponse {
  servers: RegistryServer[];
  metadata?: {
    nextCursor?: string;
    count?: number;
  };
}

/**
 * Cache entry
 */
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

/**
 * Supported MCP clients
 */
export type SupportedClient =
  | 'claude-code'
  | 'claude-desktop'
  | 'cursor'
  | 'vscode'
  | 'cline'
  | 'gemini-cli';
