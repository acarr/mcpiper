/**
 * Cache command - manage cache
 */
import { configManager } from '../../config';
import { RegistryClient } from '../../api';
import { logSuccess, logError, formatKeyValue } from '../../utils/helpers';

export async function cacheClearCommand(): Promise<void> {
  try {
    await configManager.initialize();
    const config = await configManager.getConfig();

    const registry = new RegistryClient(
      config.registryUrl,
      configManager.getCacheDir(),
      config.cacheEnabled,
      config.cacheTTL
    );

    await registry.clearCache();

    logSuccess('Cache cleared');
  } catch (error) {
    logError(
      `Failed to clear cache: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}

export async function cacheInfoCommand(): Promise<void> {
  try {
    await configManager.initialize();
    const config = await configManager.getConfig();

    const registry = new RegistryClient(
      config.registryUrl,
      configManager.getCacheDir(),
      config.cacheEnabled,
      config.cacheTTL
    );

    const stats = await registry.getCacheStats();

    console.log('\nCache Statistics:\n');
    console.log(formatKeyValue('Files', String(stats.files)));
    console.log(
      formatKeyValue('Size', `${(stats.size / 1024).toFixed(2)} KB`)
    );
    console.log(formatKeyValue('Location', configManager.getCacheDir()));
    console.log();
  } catch (error) {
    logError(
      `Failed to get cache info: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}
