#!/usr/bin/env node
/**
 * mcpiper CLI entry point
 */
import { Command } from 'commander';
import { addCommand } from './commands/add';
import { searchCommand } from './commands/search';
import { listCommand } from './commands/list';
import { removeCommand } from './commands/remove';
import { infoCommand } from './commands/info';
import {
  configGetCommand,
  configSetCommand,
  configListCommand,
  configUnsetCommand,
} from './commands/config';
import { cacheClearCommand, cacheInfoCommand } from './commands/cache';

const program = new Command();

program
  .name('mcpiper')
  .description('An npm-like package manager for MCP (Model Context Protocol) servers')
  .version('0.1.0');

// Add command
program
  .command('add <server>')
  .description('Install an MCP server')
  .option('--claude-code', 'Install for Claude Code')
  .option('--claude-desktop', 'Install for Claude Desktop')
  .option('--cursor', 'Install for Cursor')
  .option('--vscode', 'Install for VS Code')
  .action(addCommand);

// Search command
program
  .command('search <query>')
  .description('Search for MCP servers in the registry')
  .option('-l, --limit <number>', 'Limit number of results', '10')
  .option('--no-cache', 'Bypass cache and fetch fresh data')
  .action((query, options) => {
    searchCommand(query, {
      limit: parseInt(options.limit),
      noCache: !options.cache,
    });
  });

// List command
program
  .command('list')
  .description('List installed MCP servers')
  .option('-c, --client <name>', 'Filter by client')
  .action(listCommand);

// Remove command
program
  .command('remove <server>')
  .description('Uninstall an MCP server')
  .option('-y, --yes', 'Skip confirmation prompt')
  .option('--claude-code', 'Remove from Claude Code')
  .option('--claude-desktop', 'Remove from Claude Desktop')
  .option('--cursor', 'Remove from Cursor')
  .action(removeCommand);

// Info command
program
  .command('info <server>')
  .description('Show detailed information about an MCP server')
  .action(infoCommand);

// Config commands
const configCmd = program
  .command('config')
  .description('Manage configuration');

configCmd
  .command('get <key>')
  .description('Get a configuration value')
  .action(configGetCommand);

configCmd
  .command('set <key> [value]')
  .description('Set a configuration value (interactive if value omitted)')
  .action(configSetCommand);

configCmd
  .command('list')
  .description('List all configuration values')
  .action(configListCommand);

configCmd
  .command('unset <key>')
  .description('Unset a configuration value')
  .action(configUnsetCommand);

// Cache commands
const cacheCmd = program
  .command('cache')
  .description('Manage cache');

cacheCmd
  .command('clear')
  .description('Clear the cache')
  .action(cacheClearCommand);

cacheCmd
  .command('info')
  .description('Show cache statistics')
  .action(cacheInfoCommand);

// Parse arguments
program.parse(process.argv);

// Show help if no command specified
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
