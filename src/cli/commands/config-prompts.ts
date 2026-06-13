/**
 * Interactive prompts for configuration
 */
import inquirer from 'inquirer';
import chalk from 'chalk';
import { ValidConfigKey } from '../../config/schema';
import { adapterRegistry } from '../../adapters/AdapterRegistry';

/**
 * Metadata for each configuration key
 */
interface ConfigKeyMetadata {
  key: ValidConfigKey;
  description: string;
  type: 'string' | 'boolean' | 'number' | 'enum';
  validation?: (value: any) => boolean | string;
}

const CONFIG_METADATA: Record<ValidConfigKey, ConfigKeyMetadata> = {
  defaultClient: {
    key: 'defaultClient',
    description: 'Default MCP client for installations (when not specified with --client flag)',
    type: 'enum',
  },
  registryUrl: {
    key: 'registryUrl',
    description: 'MCP registry URL for searching and downloading servers',
    type: 'string',
    validation: (value: string) => {
      try {
        new URL(value);
        return true;
      } catch {
        return 'Must be a valid URL (e.g., https://example.com)';
      }
    },
  },
  cacheEnabled: {
    key: 'cacheEnabled',
    description: 'Enable caching of registry responses to improve performance',
    type: 'boolean',
  },
  cacheTTL: {
    key: 'cacheTTL',
    description: 'Cache time-to-live in seconds (how long cached data remains valid)',
    type: 'number',
    validation: (value: number) => {
      if (value < 60) {
        return 'Must be at least 60 seconds';
      }
      if (value > 86400) {
        return 'Should be less than 24 hours (86400 seconds)';
      }
      return true;
    },
  },
};

/**
 * Prompt for default client selection
 */
async function promptDefaultClient(): Promise<string> {
  // Get all adapters from registry
  const allAdapters = adapterRegistry.getAll();

  // Create choices with displayName
  const choices = allAdapters.map((adapter) => ({
    name: adapter.displayName,
    value: adapter.name,
  }));

  const { selected } = await inquirer.prompt([
    {
      type: 'list',
      name: 'selected',
      message: 'Select default MCP client:',
      choices,
    },
  ]);

  return selected;
}

/**
 * Prompt for boolean value
 */
async function promptBoolean(
  key: ValidConfigKey,
  currentValue?: boolean
): Promise<boolean> {
  const metadata = CONFIG_METADATA[key];

  const { value } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'value',
      message: metadata.description,
      default: currentValue ?? false,
    },
  ]);

  return value;
}

/**
 * Prompt for number value
 */
async function promptNumber(
  key: ValidConfigKey,
  currentValue?: number
): Promise<number> {
  const metadata = CONFIG_METADATA[key];

  const { value } = await inquirer.prompt([
    {
      type: 'input',
      name: 'value',
      message: `${metadata.description}\n  Enter value (in seconds):`,
      default: currentValue?.toString(),
      validate: (input: string) => {
        const num = Number(input);
        if (isNaN(num)) {
          return 'Please enter a valid number';
        }
        if (metadata.validation) {
          return metadata.validation(num);
        }
        return true;
      },
      filter: (input: string) => Number(input),
    },
  ]);

  return value;
}

/**
 * Prompt for string value (with URL validation)
 */
async function promptString(
  key: ValidConfigKey,
  currentValue?: string
): Promise<string> {
  const metadata = CONFIG_METADATA[key];

  const { value } = await inquirer.prompt([
    {
      type: 'input',
      name: 'value',
      message: `${metadata.description}\n  Enter value:`,
      default: currentValue,
      validate: (input: string) => {
        if (!input || input.trim() === '') {
          return 'Value cannot be empty';
        }
        if (metadata.validation) {
          return metadata.validation(input);
        }
        return true;
      },
    },
  ]);

  return value;
}

/**
 * Main prompt router - shows current value and prompts for new value based on key type
 */
export async function promptForConfigValue(
  key: ValidConfigKey,
  currentValue?: any
): Promise<any> {
  // Show current value if exists
  if (currentValue !== undefined) {
    console.log(chalk.dim(`Current value: ${currentValue}`));
  }

  switch (key) {
    case 'defaultClient':
      return promptDefaultClient();
    case 'cacheEnabled':
      return promptBoolean(key, currentValue);
    case 'cacheTTL':
      return promptNumber(key, currentValue);
    case 'registryUrl':
      return promptString(key, currentValue);
    default:
      throw new Error(`Unknown config key: ${key}`);
  }
}

/**
 * Get user-friendly description for a config key
 */
export function getConfigDescription(key: ValidConfigKey): string {
  return CONFIG_METADATA[key]?.description || '';
}
