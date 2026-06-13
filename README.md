# mcpiper

> An npm-like package manager for MCP (Model Context Protocol) servers

mcpiper makes it easy to discover, install, and manage MCP servers across different clients like Claude Code, Claude Desktop, Cursor, and more.

## Features

- 🔍 **Search** - Find MCP servers in the official registry
- 📦 **Install** - Add servers with simple commands (supports both npm packages and remote servers)
- 🌐 **Remote Servers** - Automatically installs streamable HTTP servers (like Figma MCP)
- 🗑️ **Uninstall** - Remove servers easily
- 📋 **List** - View all installed servers
- ℹ️ **Info** - Get detailed server information
- 🎯 **Multi-client** - Support for Claude Code, Claude Desktop, Cursor, VS Code, and more
- ⚡ **Fast** - Built-in caching for quick responses
- 🔧 **Configurable** - Customize default client, cache settings, and more

## Installation

```bash
npm install -g mcpiper
```

## Quick Start

### Search for MCP servers

```bash
mcpiper search chrome
```

### Install an MCP server

```bash
# Install using default client
mcpiper add chrome-devtools

# Install for specific client
mcpiper add chrome-devtools --claude-code
mcpiper add filesystem --claude-desktop
```

### List installed servers

```bash
mcpiper list

# Filter by client
mcpiper list --client claude-code
```

### Get server information

```bash
mcpiper info chrome-devtools
```

### Remove a server

```bash
mcpiper remove chrome-devtools

# Skip confirmation
mcpiper remove chrome-devtools --yes
```

## Configuration

### Set default client

```bash
mcpiper config set default-client claude-code
```

### View all configuration

```bash
mcpiper config list
```

### Available configuration options

- `defaultClient` - Default MCP client to use
- `registryUrl` - MCP registry API URL (default: https://registry.modelcontextprotocol.io)
- `cacheEnabled` - Enable/disable caching (default: true)
- `cacheTTL` - Cache time-to-live in seconds (default: 3600)

## Cache Management

### Clear cache

```bash
mcpiper cache clear
```

### View cache statistics

```bash
mcpiper cache info
```

## Supported Clients

mcpiper automatically detects installed MCP clients:

- **Claude Code** - Anthropic's CLI tool
- **Claude Desktop** - Claude desktop application
- **Cursor** - AI-powered code editor
- **VS Code** - Visual Studio Code (via extensions)

### Want to add support for another tool?

**mcpiper is extensible!** You can easily add an adapter for any MCP client by creating a new adapter class. The adapter system is designed to make it simple to add support for new tools.

To add support for a new client:
1. Create a new adapter class that extends `BaseAdapter`
2. Implement the required methods (`detect`, `install`, `uninstall`, `list`, `getConfigPath`)
3. Register your adapter in the `AdapterRegistry`

See the [Contributing Guide](CONTRIBUTING.md#adding-new-client-adapters) for detailed instructions on adding new client adapters.

## How It Works

mcpiper uses the official [MCP Registry](https://registry.modelcontextprotocol.io) to discover servers and installs them based on your client:

- **Claude Code**: Executes `claude mcp add` commands
- **Claude Desktop**: Modifies `claude_desktop_config.json`
- **Cursor**: Updates Cursor settings
- **VS Code**: Modifies VS Code settings

### Server Types

mcpiper supports two types of MCP servers:

1. **npm Package Servers**: Traditional local MCP servers installed via npx
2. **Remote Servers**: Streamable HTTP servers (like Figma MCP) that connect over the internet
   - Automatically configured using the `mcp-remote` proxy for compatibility
   - No local installation required - connects directly to remote endpoints

All installations are tracked in `~/.mcpiper/config.json` for easy management.

## Commands

### `mcpiper add <server> [options]`

Install an MCP server.

**Options:**
- `--claude-code` - Install for Claude Code
- `--claude-desktop` - Install for Claude Desktop
- `--cursor` - Install for Cursor
- `--vscode` - Install for VS Code

### `mcpiper search <query> [options]`

Search for MCP servers in the registry.

**Options:**
- `-l, --limit <number>` - Limit number of results (default: 10)
- `--no-cache` - Bypass cache and fetch fresh data

### `mcpiper list [options]`

List installed MCP servers.

**Options:**
- `-c, --client <name>` - Filter by client

### `mcpiper remove <server> [options]`

Uninstall an MCP server.

**Options:**
- `-y, --yes` - Skip confirmation prompt
- `--claude-code` - Remove from Claude Code
- `--claude-desktop` - Remove from Claude Desktop
- `--cursor` - Remove from Cursor

### `mcpiper info <server>`

Show detailed information about an MCP server.

### `mcpiper config <command>`

Manage configuration.

**Commands:**
- `get <key>` - Get a configuration value
- `set <key> <value>` - Set a configuration value
- `list` - List all configuration values
- `unset <key>` - Unset a configuration value

### `mcpiper cache <command>`

Manage cache.

**Commands:**
- `clear` - Clear the cache
- `info` - Show cache statistics

## Examples

```bash
# Search for filesystem-related servers
mcpiper search filesystem

# Install the Chrome DevTools server for Claude Code
mcpiper add chrome-devtools --claude-code

# Install a remote server (Figma MCP)
mcpiper add figma --claude-desktop

# Set Claude Code as your default client
mcpiper config set default-client claude-code

# Install a server (will use default client)
mcpiper add sqlite

# List all installed servers
mcpiper list

# Get information about a server
mcpiper info sqlite

# Remove a server
mcpiper remove sqlite --yes

# Clear the cache
mcpiper cache clear
```

## Configuration Files

mcpiper stores its configuration and cache in `~/.mcpiper/`:

```
~/.mcpiper/
├── config.json       # Main configuration
├── cache/            # Cached registry responses
└── backups/          # Config backups
```

## Requirements

- Node.js 18 or higher
- At least one MCP client installed (Claude Code, Claude Desktop, Cursor, etc.)

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

For detailed information on:
- Setting up your development environment
- Code style and testing requirements
- Adding new client adapters
- Pull request process

See our [Contributing Guide](CONTRIBUTING.md).

## Links

- [MCP Registry](https://registry.modelcontextprotocol.io)
- [Model Context Protocol](https://modelcontextprotocol.io)
- [GitHub Repository](https://github.com/yourusername/mcpiper)
- [Issue Tracker](https://github.com/yourusername/mcpiper/issues)
