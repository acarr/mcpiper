/**
 * Adapter for Claude Desktop
 * Modifies: ~/Library/Application Support/Claude/claude_desktop_config.json (macOS)
 *           %APPDATA%/Claude/claude_desktop_config.json (Windows)
 *           ~/.config/Claude/claude_desktop_config.json (Linux)
 */
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { BaseAdapter } from './BaseAdapter';
import { RegistryServer, InstallResult, UninstallResult, InstalledServer } from '../types';

interface ClaudeDesktopConfig {
  mcpServers?: {
    [key: string]: {
      command?: string;
      args?: string[];
      env?: Record<string, string>;
      url?: string;  // For remote servers (future direct support)
    };
  };
  [key: string]: any;
}

export class ClaudeDesktopAdapter extends BaseAdapter {
  readonly name = 'claude-desktop';
  readonly displayName = 'Claude Desktop';

  /**
   * Get the config path based on OS
   */
  getConfigPath(): string | null {
    const platform = os.platform();

    if (platform === 'darwin') {
      return path.join(
        os.homedir(),
        'Library/Application Support/Claude/claude_desktop_config.json'
      );
    } else if (platform === 'win32') {
      const appData = process.env.APPDATA;
      if (!appData) return null;
      return path.join(appData, 'Claude/claude_desktop_config.json');
    } else {
      // Linux
      return path.join(os.homedir(), '.config/Claude/claude_desktop_config.json');
    }
  }

  /**
   * Detect if Claude Desktop is installed
   */
  async detect(): Promise<boolean> {
    const configPath = this.getConfigPath();
    if (!configPath) return false;

    try {
      await fs.access(configPath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Read the Claude Desktop config file
   */
  private async readConfig(): Promise<ClaudeDesktopConfig> {
    const configPath = this.getConfigPath();
    if (!configPath) {
      throw new Error('Could not determine Claude Desktop config path');
    }

    try {
      const data = await fs.readFile(configPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      // If file doesn't exist, return empty config
      if ((error as any).code === 'ENOENT') {
        return { mcpServers: {} };
      }
      throw error;
    }
  }

  /**
   * Write the Claude Desktop config file
   */
  private async writeConfig(config: ClaudeDesktopConfig): Promise<void> {
    const configPath = this.getConfigPath();
    if (!configPath) {
      throw new Error('Could not determine Claude Desktop config path');
    }

    // Ensure directory exists
    const configDir = path.dirname(configPath);
    await fs.mkdir(configDir, { recursive: true });

    // Create backup
    try {
      await fs.access(configPath);
      const backupPath = `${configPath}.backup`;
      await fs.copyFile(configPath, backupPath);
    } catch {
      // No existing file to backup
    }

    // Atomic write
    const tempPath = `${configPath}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(config, null, 2), 'utf-8');
    await fs.rename(tempPath, configPath);
  }

  /**
   * Install an MCP server by modifying config file
   */
  async install(server: RegistryServer, version?: string): Promise<InstallResult> {
    try {
      // Try npm package installation first
      const installCmd = this.generateInstallCommand(server, version);

      if (installCmd) {
        // Use npm package installation
        return this.installNpmPackage(installCmd, server, version);
      }

      // Fall back to remote installation
      const remoteConfig = this.generateRemoteConfig(server);

      if (remoteConfig) {
        // Use remote installation via mcp-remote proxy
        return this.installRemoteServer(remoteConfig, server);
      }

      // No installation method available
      const packageTypes = server.server.packages?.map(pkg => pkg.registryType).join(', ') || 'none';
      const remotes = server.server.remotes?.map(r => `${r.type} (${r.url})`).join(', ') || 'none';
      const repoUrl = server.server.repository?.url;

      let message = `Could not generate installation command for "${server.server.name}".\n`;
      message += `  Package types: ${packageTypes}\n`;
      message += `  Remote types: ${remotes}\n`;
      message += `\n  Only npm packages and streamable-http remotes are currently supported for automatic installation.`;

      if (repoUrl) {
        message += `\n  For manual installation instructions, see: ${repoUrl}`;
      }

      return {
        success: false,
        message,
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to install ${server.server.name}: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * Install npm package-based MCP server
   */
  private async installNpmPackage(
    installCmd: { command: string; args: string[] },
    server: RegistryServer,
    version?: string
  ): Promise<InstallResult> {
    try {

      const config = await this.readConfig();

      if (!config.mcpServers) {
        config.mcpServers = {};
      }

      // Add the server (use package identifier as key)
      const packageId = server.server.packages?.[0]?.identifier || server.server.name;
      config.mcpServers[packageId] = {
        command: installCmd.command,
        args: installCmd.args,
      };

      await this.writeConfig(config);

      return {
        success: true,
        message: `Successfully installed ${server.server.name} for Claude Desktop`,
        installedServer: {
          name: packageId,
          client: 'claude-desktop',
          version: version || server.server.version,
          command: `${installCmd.command} ${installCmd.args.join(' ')}`,
          installedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to install ${server.server.name}: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * Install remote streamable HTTP MCP server via mcp-remote proxy
   */
  private async installRemoteServer(
    remoteConfig: { command: string; args: string[]; url: string },
    server: RegistryServer
  ): Promise<InstallResult> {
    try {
      const config = await this.readConfig();

      if (!config.mcpServers) {
        config.mcpServers = {};
      }

      // Use server name as key for remote servers
      const serverId = server.server.name;
      config.mcpServers[serverId] = {
        command: remoteConfig.command,
        args: remoteConfig.args,
      };

      await this.writeConfig(config);

      return {
        success: true,
        message: `Successfully installed ${server.server.name} for Claude Desktop (via mcp-remote proxy)`,
        installedServer: {
          name: serverId,
          client: 'claude-desktop',
          type: 'remote',
          url: remoteConfig.url,
          version: server.server.version,
          command: `${remoteConfig.command} ${remoteConfig.args.join(' ')}`,
          installedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to install remote server ${server.server.name}: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * Uninstall an MCP server by removing from config file
   */
  async uninstall(serverName: string): Promise<UninstallResult> {
    try {
      const config = await this.readConfig();

      if (!config.mcpServers || !config.mcpServers[serverName]) {
        return {
          success: false,
          message: `Server ${serverName} is not installed`,
        };
      }

      delete config.mcpServers[serverName];

      await this.writeConfig(config);

      return {
        success: true,
        message: `Successfully removed ${serverName} from Claude Desktop`,
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to remove ${serverName}: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * List installed MCP servers from config file
   */
  async list(): Promise<InstalledServer[]> {
    try {
      const config = await this.readConfig();

      if (!config.mcpServers) {
        return [];
      }

      return Object.entries(config.mcpServers).map(([name, serverConfig]) => ({
        name,
        command: `${serverConfig.command} ${serverConfig.args?.join(' ') || ''}`,
        installedAt: new Date(), // We don't track installation time in the config
      }));
    } catch {
      return [];
    }
  }
}
