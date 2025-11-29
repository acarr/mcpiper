/**
 * Adapter for Cursor
 * Similar to Claude Desktop, modifies config file
 */
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { BaseAdapter } from './BaseAdapter';
import { RegistryServer, InstallResult, UninstallResult, InstalledServer } from '../types';

interface CursorConfig {
  mcpServers?: {
    [key: string]: {
      command: string;
      args?: string[];
    };
  };
  [key: string]: any;
}

export class CursorAdapter extends BaseAdapter {
  readonly name = 'cursor';
  readonly displayName = 'Cursor';

  /**
   * Get the config path based on OS
   */
  getConfigPath(): string | null {
    const platform = os.platform();

    if (platform === 'darwin') {
      return path.join(
        os.homedir(),
        'Library/Application Support/Cursor/User/settings.json'
      );
    } else if (platform === 'win32') {
      const appData = process.env.APPDATA;
      if (!appData) return null;
      return path.join(appData, 'Cursor/User/settings.json');
    } else {
      // Linux
      return path.join(os.homedir(), '.config/Cursor/User/settings.json');
    }
  }

  /**
   * Detect if Cursor is installed
   */
  async detect(): Promise<boolean> {
    const configPath = this.getConfigPath();
    if (!configPath) return false;

    try {
      const configDir = path.dirname(configPath);
      await fs.access(configDir);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Install an MCP server
   */
  async install(server: RegistryServer, version?: string): Promise<InstallResult> {
    const configPath = this.getConfigPath();
    if (!configPath) {
      return {
        success: false,
        message: 'Could not determine Cursor config path',
      };
    }

    try {
      const installCmd = this.generateInstallCommand(server, version);
      if (!installCmd) {
        return {
          success: false,
          message: 'Could not generate installation command',
        };
      }

      let config: CursorConfig = {};
      try {
        const data = await fs.readFile(configPath, 'utf-8');
        config = JSON.parse(data);
      } catch {
        // File doesn't exist or empty, use empty config
      }

      if (!config.mcpServers) {
        config.mcpServers = {};
      }

      const packageId = server.server.packages?.[0]?.identifier || server.server.name;
      config.mcpServers[packageId] = {
        command: installCmd.command,
        args: installCmd.args,
      };

      await fs.mkdir(path.dirname(configPath), { recursive: true });
      await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');

      return {
        success: true,
        message: `Successfully installed ${server.server.name} for Cursor`,
        installedServer: {
          name: packageId,
          client: 'cursor',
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
   * Uninstall an MCP server
   */
  async uninstall(serverName: string): Promise<UninstallResult> {
    const configPath = this.getConfigPath();
    if (!configPath) {
      return {
        success: false,
        message: 'Could not determine Cursor config path',
      };
    }

    try {
      const data = await fs.readFile(configPath, 'utf-8');
      const config: CursorConfig = JSON.parse(data);

      if (!config.mcpServers || !config.mcpServers[serverName]) {
        return {
          success: false,
          message: `Server ${serverName} is not installed`,
        };
      }

      delete config.mcpServers[serverName];

      await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');

      return {
        success: true,
        message: `Successfully removed ${serverName} from Cursor`,
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to remove: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * List installed MCP servers
   */
  async list(): Promise<InstalledServer[]> {
    const configPath = this.getConfigPath();
    if (!configPath) return [];

    try {
      const data = await fs.readFile(configPath, 'utf-8');
      const config: CursorConfig = JSON.parse(data);

      if (!config.mcpServers) return [];

      return Object.entries(config.mcpServers).map(([name, serverConfig]) => ({
        name,
        command: `${serverConfig.command} ${serverConfig.args?.join(' ') || ''}`,
        installedAt: new Date(),
      }));
    } catch {
      return [];
    }
  }
}
