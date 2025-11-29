/**
 * Info command - show detailed server information
 */
import chalk from 'chalk';
import { configManager } from '../../config';
import { RegistryClient } from '../../api';
import { createSpinner, logError, formatKeyValue } from '../../utils/helpers';

export async function infoCommand(serverName: string): Promise<void> {
  try {
    await configManager.initialize();
    const config = await configManager.getConfig();

    const registry = new RegistryClient(
      config.registryUrl,
      configManager.getCacheDir(),
      config.cacheEnabled,
      config.cacheTTL
    );

    const spinner = createSpinner(`Fetching information for ${serverName}...`).start();

    const server = await registry.findServer(serverName);

    if (!server) {
      spinner.fail(`Server "${serverName}" not found in registry`);
      process.exit(1);
    }

    spinner.stop();

    const serverData = server.server;

    console.log(`\n${chalk.bold.cyan(serverData.name)}\n`);

    console.log(formatKeyValue('Name', serverData.name));
    console.log(formatKeyValue('Description', serverData.description || 'N/A'));
    console.log(formatKeyValue('Version', serverData.version || 'N/A'));
    console.log(formatKeyValue('Source', serverData.repository?.url || 'N/A'));

    if (serverData.packages && serverData.packages.length > 0) {
      console.log(`\n${chalk.bold('Packages:')}`);
      serverData.packages.forEach((pkg, index) => {
        console.log(`\n  ${chalk.bold(`Package ${index + 1}:`)}`);
        console.log(`    ${formatKeyValue('Type', pkg.registryType)}`);
        console.log(`    ${formatKeyValue('Identifier', pkg.identifier)}`);
        if (pkg.version) {
          console.log(`    ${formatKeyValue('Version', pkg.version)}`);
        }
        if (pkg.transport) {
          console.log(`    ${formatKeyValue('Transport', pkg.transport.type)}`);
        }
      });
    }

    if (server._meta?.['io.modelcontextprotocol.registry/official']) {
      const meta = server._meta['io.modelcontextprotocol.registry/official'];
      console.log(`\n${chalk.bold('Registry Info:')}`);
      if (meta.status) {
        console.log(formatKeyValue('Status', meta.status));
      }
      if (meta.publishedAt) {
        console.log(formatKeyValue('Published', new Date(meta.publishedAt).toLocaleDateString()));
      }
      if (meta.updatedAt) {
        console.log(formatKeyValue('Updated', new Date(meta.updatedAt).toLocaleDateString()));
      }
    }

    console.log();
  } catch (error) {
    logError(
      `Failed to fetch info: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}
