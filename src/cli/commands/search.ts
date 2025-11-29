/**
 * Search command - search for MCP servers
 */
import { configManager } from '../../config';
import { RegistryClient } from '../../api';
import { createSpinner, logError, formatServerList } from '../../utils/helpers';

interface SearchOptions {
  limit?: number;
  noCache?: boolean;
}

export async function searchCommand(
  query: string,
  options: SearchOptions
): Promise<void> {
  try {
    await configManager.initialize();
    const config = await configManager.getConfig();

    const registry = new RegistryClient(
      config.registryUrl,
      configManager.getCacheDir(),
      config.cacheEnabled,
      config.cacheTTL
    );

    const spinner = createSpinner(`Searching for "${query}"...`).start();

    const results = await registry.search(
      query,
      options.limit || 10,
      0,
      options.noCache || false
    );

    spinner.stop();

    if (results.servers.length === 0) {
      console.log(`No servers found matching "${query}"`);
      process.exit(0);
    }

    const count = results.metadata?.count || results.servers.length;
    console.log(
      `\nFound ${count} server(s) (showing ${results.servers.length}):\n`
    );
    console.log(formatServerList(results.servers));
  } catch (error) {
    logError(
      `Search failed: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}
