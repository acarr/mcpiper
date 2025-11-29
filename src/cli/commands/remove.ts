/**
 * Remove command - uninstall an MCP server
 */
import inquirer from 'inquirer';
import { configManager } from '../../config';
import { adapterRegistry } from '../../adapters';
import { createSpinner, logSuccess, logError } from '../../utils/helpers';

interface RemoveOptions {
  yes?: boolean;
  claudeCode?: boolean;
  claudeDesktop?: boolean;
  cursor?: boolean;
}

export async function removeCommand(
  serverName: string,
  options: RemoveOptions
): Promise<void> {
  try {
    await configManager.initialize();

    const installedServers = await configManager.getInstalledServers();

    // Find matching installed servers
    const matches = Object.entries(installedServers).filter(
      ([, server]) => server.name === serverName
    );

    if (matches.length === 0) {
      logError(`Server "${serverName}" is not installed`);
      process.exit(1);
    }

    // Determine which installation to remove
    let targetClient: string | undefined;

    if (options.claudeCode) {
      targetClient = 'claude-code';
    } else if (options.claudeDesktop) {
      targetClient = 'claude-desktop';
    } else if (options.cursor) {
      targetClient = 'cursor';
    } else if (matches.length === 1) {
      targetClient = matches[0][1].client;
    } else {
      // Multiple installations, prompt user
      const { selected } = await inquirer.prompt([
        {
          type: 'list',
          name: 'selected',
          message: `"${serverName}" is installed for multiple clients. Which one to remove?`,
          choices: matches.map(([id, server]) => ({
            name: server.client,
            value: server.client,
          })),
        },
      ]);
      targetClient = selected;
    }

    // Find the specific installation
    const installation = matches.find(([, server]) => server.client === targetClient);

    if (!installation) {
      logError(`Server "${serverName}" is not installed for ${targetClient}`);
      process.exit(1);
    }

    const [serverId, serverInfo] = installation;

    // Confirm removal
    if (!options.yes) {
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: `Remove ${serverName} from ${serverInfo.client}?`,
          default: false,
        },
      ]);

      if (!confirm) {
        console.log('Cancelled');
        process.exit(0);
      }
    }

    // Get adapter and remove
    const adapter = adapterRegistry.get(serverInfo.client);

    if (!adapter) {
      logError(`Unknown client: ${serverInfo.client}`);
      process.exit(1);
    }

    const spinner = createSpinner(
      `Removing ${serverName} from ${adapter.displayName}...`
    ).start();

    const result = await adapter.uninstall(serverName);

    if (result.success) {
      spinner.succeed(result.message);

      // Remove from config
      await configManager.removeInstalledServer(serverId);

      logSuccess('Removal complete!');
    } else {
      spinner.fail(result.message);
      process.exit(1);
    }
  } catch (error) {
    logError(
      `Removal failed: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}
