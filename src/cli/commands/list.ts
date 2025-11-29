/**
 * List command - list installed MCP servers
 */
import { configManager } from '../../config';
import { logError, formatInstalledServers } from '../../utils/helpers';

interface ListOptions {
  client?: string;
}

export async function listCommand(options: ListOptions): Promise<void> {
  try {
    await configManager.initialize();

    let installedServers = await configManager.getInstalledServers();

    // Filter by client if specified
    if (options.client) {
      installedServers = Object.fromEntries(
        Object.entries(installedServers).filter(
          ([, server]) => server.client === options.client
        )
      );
    }

    const servers = Object.values(installedServers);

    if (servers.length === 0) {
      if (options.client) {
        console.log(`No servers installed for ${options.client}`);
      } else {
        console.log('No servers installed');
      }
      process.exit(0);
    }

    console.log(`\nInstalled servers (${servers.length}):\n`);
    console.log(formatInstalledServers(servers));
  } catch (error) {
    logError(
      `Failed to list servers: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}
