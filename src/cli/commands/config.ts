/**
 * Config command - manage configuration
 */
import chalk from 'chalk';
import { configManager, VALID_CONFIG_KEYS, ValidConfigKey } from '../../config';
import { logSuccess, logError, formatKeyValue } from '../../utils/helpers';
import { promptForConfigValue, getConfigDescription } from './config-prompts';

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

export async function configSetCommand(key: string, value?: string): Promise<void> {
  try {
    await configManager.initialize();

    // Convert hyphenated keys to camelCase
    const camelKey = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase());

    // Validate key is valid
    if (!VALID_CONFIG_KEYS.includes(camelKey as ValidConfigKey)) {
      logError(`Invalid configuration key: ${key}`);
      console.log(`\nValid keys: ${VALID_CONFIG_KEYS.join(', ')}`);
      process.exit(1);
    }

    let finalValue: any;

    // If value not provided, use interactive prompt
    if (value === undefined) {
      const currentValue = await configManager.get(camelKey);
      finalValue = await promptForConfigValue(camelKey as ValidConfigKey, currentValue);
    } else {
      // Non-interactive mode - parse value as before
      finalValue = value;

      if (value === 'true') {
        finalValue = true;
      } else if (value === 'false') {
        finalValue = false;
      } else if (!isNaN(Number(value)) && value !== '') {
        finalValue = Number(value);
      }
    }

    await configManager.set(camelKey, finalValue);

    logSuccess(`Set ${key} = ${finalValue}`);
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
    console.log();

    console.log(
      formatKeyValue('Default Client', config.defaultClient || chalk.dim('(not set)'))
    );
    console.log(chalk.dim(`  ${getConfigDescription('defaultClient')}`));
    console.log();

    console.log(formatKeyValue('Registry URL', config.registryUrl));
    console.log(chalk.dim(`  ${getConfigDescription('registryUrl')}`));
    console.log();

    console.log(formatKeyValue('Cache Enabled', String(config.cacheEnabled)));
    console.log(chalk.dim(`  ${getConfigDescription('cacheEnabled')}`));
    console.log();

    console.log(formatKeyValue('Cache TTL', `${config.cacheTTL} seconds`));
    console.log(chalk.dim(`  ${getConfigDescription('cacheTTL')}`));
    console.log();

    console.log(chalk.bold('Available configuration commands:'));
    console.log(`  ${chalk.cyan('mcpiper config set <key>')}         - Set value interactively`);
    console.log(`  ${chalk.cyan('mcpiper config set <key> <value>')} - Set value directly`);
    console.log(`  ${chalk.cyan('mcpiper config get <key>')}         - Get current value`);
    console.log(`  ${chalk.cyan('mcpiper config unset <key>')}       - Reset to default`);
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
