/**
 * Add command - install an MCP server
 */
import inquirer from 'inquirer';
import { configManager } from '../../config';
import { RegistryClient } from '../../api';
import { adapterRegistry } from '../../adapters';
import { createSpinner, logSuccess, logError, logWarning } from '../../utils/helpers';

interface AddOptions {
  claudeCode?: boolean;
  claudeDesktop?: boolean;
  cursor?: boolean;
  vscode?: boolean;
}

export async function addCommand(
  serverName: string,
  options: AddOptions
): Promise<void> {
  try {
    // Initialize config
    await configManager.initialize();
    const config = await configManager.getConfig();

    // Create registry client
    const registry = new RegistryClient(
      config.registryUrl,
      configManager.getCacheDir(),
      config.cacheEnabled,
      config.cacheTTL
    );

    // Search for the server
    const spinner = createSpinner(`Searching for ${serverName}...`).start();
    const server = await registry.findServer(serverName);

    if (!server) {
      spinner.fail(`Server "${serverName}" not found in registry`);
      logWarning('Try searching with: mcpiper search <query>');
      process.exit(1);
    }

    spinner.succeed(`Found ${server.server.name}`);

    // Determine target client
    let targetClient: string | undefined;

    if (options.claudeCode) {
      targetClient = 'claude-code';
    } else if (options.claudeDesktop) {
      targetClient = 'claude-desktop';
    } else if (options.cursor) {
      targetClient = 'cursor';
    } else if (options.vscode) {
      targetClient = 'vscode';
    } else if (config.defaultClient) {
      targetClient = config.defaultClient;
    } else {
      // Auto-detect or prompt
      const detected = await adapterRegistry.detectAll();

      if (detected.length === 0) {
        logError('No MCP clients detected on your system');
        logWarning('Please install Claude Code, Claude Desktop, or Cursor first');
        process.exit(1);
      }

      if (detected.length === 1) {
        targetClient = detected[0].name;
        logSuccess(`Auto-detected ${detected[0].displayName}`);
      } else {
        // Multiple clients detected, prompt user
        const { selected } = await inquirer.prompt([
          {
            type: 'list',
            name: 'selected',
            message: 'Which client would you like to install for?',
            choices: detected.map((adapter) => ({
              name: adapter.displayName,
              value: adapter.name,
            })),
          },
        ]);
        targetClient = selected;
      }
    }

    // Ensure targetClient is defined
    if (!targetClient) {
      logError('Could not determine target client');
      process.exit(1);
    }

    // Get the adapter
    const adapter = adapterRegistry.get(targetClient);

    if (!adapter) {
      logError(`Unknown client: ${targetClient}`);
      process.exit(1);
    }

    // Check if adapter is available
    const isAvailable = await adapter.detect();
    if (!isAvailable) {
      logError(`${adapter.displayName} is not installed on your system`);
      process.exit(1);
    }

    // Install the server
    const packageId = server.server.packages?.[0]?.identifier || server.server.name;
    const installSpinner = createSpinner(
      `Installing ${server.server.name} for ${adapter.displayName}...`
    ).start();

    const result = await adapter.install(server);

    if (result.success) {
      installSpinner.succeed(result.message);

      // Track installation in config
      if (result.installedServer) {
        const serverId = `${packageId}-${targetClient}`;
        await configManager.addInstalledServer(serverId, {
          name: packageId,
          client: targetClient,
          command: result.installedServer.command,
          version: result.installedServer.version,
          installedAt: new Date().toISOString(),
        });
      }

      logSuccess('Installation complete!');
    } else {
      installSpinner.fail(result.message);
      process.exit(1);
    }
  } catch (error) {
    logError(
      `Installation failed: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}
