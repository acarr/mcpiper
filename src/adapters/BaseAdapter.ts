/**
 * Base adapter class for MCP clients
 */
import { IClientAdapter, RegistryServer, InstallResult, UninstallResult, InstalledServer } from '../types';

export abstract class BaseAdapter implements IClientAdapter {
  abstract readonly name: string;
  abstract readonly displayName: string;

  abstract detect(): Promise<boolean>;
  abstract install(server: RegistryServer, version?: string): Promise<InstallResult>;
  abstract uninstall(serverName: string): Promise<UninstallResult>;
  abstract list(): Promise<InstalledServer[]>;
  abstract getConfigPath(): string | null;

  /**
   * Generate installation command from registry server data
   */
  protected generateInstallCommand(
    server: RegistryServer,
    version?: string
  ): { command: string; args: string[] } | null {
    // Get the first npm package from the server
    const npmPackage = server.server.packages?.find(
      (pkg) => pkg.registryType === 'npm'
    );

    if (!npmPackage) {
      return null;
    }

    // Use the package identifier and version
    const packageName = npmPackage.identifier;
    const versionStr = version || npmPackage.version || 'latest';

    return {
      command: 'npx',
      args: [`${packageName}@${versionStr}`],
    };
  }

  /**
   * Generate remote configuration from registry server data
   * Returns configuration for using mcp-remote proxy to connect to streamable HTTP servers
   */
  protected generateRemoteConfig(
    server: RegistryServer
  ): { command: string; args: string[]; url: string } | null {
    // Find streamable-http remote
    const remote = server.server.remotes?.find(
      (r) => r.type === 'streamable-http'
    );

    if (!remote) {
      return null;
    }

    // Claude Desktop currently requires mcp-remote proxy for streamable HTTP
    // This returns npx mcp-remote <url> configuration
    return {
      command: 'npx',
      args: ['-y', 'mcp-remote', remote.url],
      url: remote.url,
    };
  }

  /**
   * Parse command string into command and args
   */
  protected parseCommand(commandStr: string): { command: string; args: string[] } {
    const parts = commandStr.split(/\s+/);
    return {
      command: parts[0],
      args: parts.slice(1),
    };
  }
}
