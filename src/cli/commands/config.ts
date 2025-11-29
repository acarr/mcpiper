/**
 * Config command - manage configuration
 */
import chalk from 'chalk';
import { configManager, VALID_CONFIG_KEYS } from '../../config';
import { logSuccess, logError, formatKeyValue } from '../../utils/helpers';

export async function configGetCommand(key: string): Promise<void> {
  try {
    await configManager.initialize();

    // Convert hyphenated keys to camelCase
    const camelKey = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase());

    const value = await configManager.get(camelKey);

    if (value === undefined) {
      console.log(chalk.dim('(not set)'));
    } else {
      console.log(value);
    }
  } catch (error) {
    logError(
      `Failed to get config: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}

export async function configSetCommand(key: string, value: string): Promise<void> {
  try {
    await configManager.initialize();

    // Convert hyphenated keys to camelCase
    const camelKey = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase());

    // Parse value (handle booleans and numbers)
    let parsedValue: any = value;

    if (value === 'true') {
      parsedValue = true;
    } else if (value === 'false') {
      parsedValue = false;
    } else if (!isNaN(Number(value)) && value !== '') {
      parsedValue = Number(value);
    }

    await configManager.set(camelKey, parsedValue);

    logSuccess(`Set ${key} = ${parsedValue}`);
  } catch (error) {
    logError(
      `Failed to set config: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}

export async function configListCommand(): Promise<void> {
  try {
    await configManager.initialize();
    const config = await configManager.getAll();

    console.log(`\n${chalk.bold('Configuration:')}\n`);

    console.log(formatKeyValue('Version', config.version));
    console.log(
      formatKeyValue('Default Client', config.defaultClient || chalk.dim('(not set)'))
    );
    console.log(formatKeyValue('Registry URL', config.registryUrl));
    console.log(formatKeyValue('Cache Enabled', String(config.cacheEnabled)));
    console.log(formatKeyValue('Cache TTL', `${config.cacheTTL} seconds`));

    console.log(`\n${chalk.bold('Valid configuration keys:')}`);
    VALID_CONFIG_KEYS.forEach((key) => {
      console.log(`  - ${key}`);
    });

    console.log();
  } catch (error) {
    logError(
      `Failed to list config: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}

export async function configUnsetCommand(key: string): Promise<void> {
  try {
    await configManager.initialize();

    // Convert hyphenated keys to camelCase
    const camelKey = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase());

    await configManager.unset(camelKey);

    logSuccess(`Unset ${key}`);
  } catch (error) {
    logError(
      `Failed to unset config: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}
