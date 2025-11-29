/**
 * Adapter for Claude Code CLI
 * Uses: claude mcp add <name> <command>
 */
import { spawn } from 'child_process';
import { BaseAdapter } from './BaseAdapter';
import { RegistryServer, InstallResult, UninstallResult, InstalledServer } from '../types';

export class ClaudeCodeAdapter extends BaseAdapter {
  readonly name = 'claude-code';
  readonly displayName = 'Claude Code';

  /**
   * Detect if Claude Code CLI is installed
   */
  async detect(): Promise<boolean> {
    return new Promise((resolve) => {
      const child = spawn('which', ['claude']);

      child.on('close', (code) => {
        resolve(code === 0);
      });

      child.on('error', () => {
        resolve(false);
      });
    });
  }

  /**
   * Install an MCP server using claude mcp add command
   */
  async install(server: RegistryServer, version?: string): Promise<InstallResult> {
    const installCmd = this.generateInstallCommand(server, version);

    if (!installCmd) {
      return {
        success: false,
        message: 'Could not generate installation command for this server',
      };
    }

    // Build the full command for Claude Code using modern format
    // claude mcp add --transport stdio <server-name> -- <command> <args...>
    const packageId = server.server.packages?.[0]?.identifier || server.server.name;

    return new Promise((resolve) => {
      const child = spawn('claude', [
        'mcp',
        'add',
        '--transport',
        'stdio',
        packageId,
        '--',
        installCmd.command,
        ...installCmd.args
      ]);

      let stdout = '';
      let stderr = '';

      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        if (code === 0) {
          const commandStr = `${installCmd.command} ${installCmd.args.join(' ')}`;
          resolve({
            success: true,
            message: `Successfully installed ${server.server.name} for Claude Code`,
            installedServer: {
              name: packageId,
              client: 'claude-code',
              version: version || server.server.version,
              command: commandStr,
              installedAt: new Date().toISOString(),
            },
          });
        } else {
          resolve({
            success: false,
            message: `Failed to install ${server.server.name}: ${stderr || stdout}`,
          });
        }
      });

      child.on('error', (err) => {
        resolve({
          success: false,
          message: `Failed to execute claude command: ${err.message}`,
        });
      });
    });
  }

  /**
   * Uninstall an MCP server using claude mcp remove command
   */
  async uninstall(serverName: string): Promise<UninstallResult> {
    return new Promise((resolve) => {
      const child = spawn('claude', ['mcp', 'remove', serverName]);

      let stderr = '';

      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        if (code === 0) {
          resolve({
            success: true,
            message: `Successfully removed ${serverName} from Claude Code`,
          });
        } else {
          resolve({
            success: false,
            message: `Failed to remove ${serverName}: ${stderr}`,
          });
        }
      });

      child.on('error', (err) => {
        resolve({
          success: false,
          message: `Failed to execute claude command: ${err.message}`,
        });
      });
    });
  }

  /**
   * List installed MCP servers from Claude Code
   */
  async list(): Promise<InstalledServer[]> {
    return new Promise((resolve) => {
      const child = spawn('claude', ['mcp', 'list']);

      let stdout = '';

      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      child.on('close', (code) => {
        if (code === 0) {
          // Parse the output (format depends on claude CLI output)
          // For now, return empty array as we don't have the exact format
          resolve([]);
        } else {
          resolve([]);
        }
      });

      child.on('error', () => {
        resolve([]);
      });
    });
  }

  /**
   * Get Claude Code config path (not applicable for CLI-based client)
   */
  getConfigPath(): string | null {
    return null;
  }
}
