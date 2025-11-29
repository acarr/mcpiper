/**
 * Utility helper functions
 */
import chalk from 'chalk';
import ora, { Ora } from 'ora';

/**
 * Create a spinner with text
 */
export function createSpinner(text: string): Ora {
  return ora(text);
}

/**
 * Log success message
 */
export function logSuccess(message: string): void {
  console.log(chalk.green('✓'), message);
}

/**
 * Log error message
 */
export function logError(message: string): void {
  console.error(chalk.red('✗'), message);
}

/**
 * Log warning message
 */
export function logWarning(message: string): void {
  console.warn(chalk.yellow('⚠'), message);
}

/**
 * Log info message
 */
export function logInfo(message: string): void {
  console.log(chalk.blue('ℹ'), message);
}

/**
 * Format server list for display
 */
export function formatServerList(servers: any[]): string {
  if (servers.length === 0) {
    return chalk.dim('No servers found');
  }

  return servers
    .map((server, index) => {
      // Handle actual API structure
      const serverData = server.server || server;
      const name = serverData.name || 'Unknown';
      const description = serverData.description || 'No description';
      const sourceUrl = serverData.repository?.url || 'N/A';
      const version = serverData.version || 'N/A';

      return `${chalk.bold(`${index + 1}.`)} ${chalk.cyan(name)}
   ${chalk.dim(description)}
   ${chalk.gray(`Version: ${version}`)}
   ${chalk.gray(`Source: ${sourceUrl}`)}`;
    })
    .join('\n\n');
}

/**
 * Format installed server list for display
 */
export function formatInstalledServers(servers: any[]): string {
  if (servers.length === 0) {
    return chalk.dim('No servers installed');
  }

  return servers
    .map((server) => {
      return `${chalk.cyan(server.name)} ${chalk.dim(`(${server.client})`)}
   ${chalk.gray(`Command: ${server.command}`)}
   ${chalk.gray(`Installed: ${new Date(server.installedAt).toLocaleString()}`)}`;
    })
    .join('\n\n');
}

/**
 * Truncate text to specified length
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Create a key-value display
 */
export function formatKeyValue(key: string, value: string): string {
  return `${chalk.bold(key)}: ${value}`;
}
