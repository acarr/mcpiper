# MCP Package Manager (mcpiper)

**Created**: 2025-11-28
**Status**: Proposal
**Proposed by**: User

## Problem Statement

Installing and managing MCP (Model Context Protocol) servers currently requires:
- Manually searching GitHub repositories for MCP servers
- Navigating to specific MCP server documentation
- Finding the correct client configuration section (Claude Code, Claude Desktop, Cursor, etc.)
- Copying long configuration strings
- Pasting them into terminal or config files

This workflow is time-consuming, error-prone, and difficult to remember, especially for frequently-used MCP servers. Users need a streamlined, npm-like package manager that handles MCP server installation with simple commands.

## Proposed Solution

Build **mcpiper** - a Node.js-based CLI tool that provides npm-like commands for installing, searching, and managing MCP servers. The tool will:

1. **Search the MCP Registry**: Use the official registry API (https://registry.modelcontextprotocol.io) to discover MCP servers
2. **Multi-client support**: Install MCP servers for different clients (Claude Code, Claude Desktop, Cursor, VS Code, etc.) with automatic configuration
3. **Simple commands**: Provide intuitive commands like `mcpiper add <server>`, `mcpiper search <query>`, `mcpiper list`
4. **Global configuration**: Allow users to set a default client preference (e.g., always install for Claude Code)
5. **Client flags**: Support client-specific installation via flags (e.g., `--claude-code`, `--cursor`)

## Scope

### In Scope
- CLI tool installable via `npm install -g mcpiper`
- MCP Registry API integration for server search and discovery
- Installation support for major MCP clients:
  - Claude Code (via `claude mcp add` command)
  - Claude Desktop (config file modification)
  - Cursor (config file modification)
  - VS Code/Copilot (config file modification)
  - Cline, Gemini CLI, and other popular clients
- Core commands:
  - `mcpiper add <server> [--client <name>]` - Install an MCP server
  - `mcpiper search <query>` - Search for MCP servers
  - `mcpiper list` - List installed MCP servers
  - `mcpiper remove <server>` - Uninstall an MCP server
  - `mcpiper config set default-client <name>` - Set default client
  - `mcpiper info <server>` - Show detailed server information
- Configuration management (global settings, client preferences)
- Automatic detection of installed clients
- Version management (@latest, specific versions)

### Out of Scope
- Creating or publishing MCP servers (only installation/management)
- MCP server development tools
- GUI/web interface (CLI only)
- Server health monitoring or status checking
- Private/custom registry support (v1 only uses official registry)

## Success Criteria

- [ ] Package published to npm as `mcpiper`
- [ ] Users can install with `npm install -g mcpiper`
- [ ] Users can search MCP registry: `mcpiper search chrome`
- [ ] Users can install MCP servers with simple command: `mcpiper add chrome-devtools`
- [ ] Default client can be configured: `mcpiper config set default-client claude-code`
- [ ] Client-specific installation works: `mcpiper add chrome-devtools --claude-code`
- [ ] Installed servers can be listed: `mcpiper list`
- [ ] Servers can be removed: `mcpiper remove chrome-devtools`
- [ ] Detailed server info accessible: `mcpiper info chrome-devtools`
- [ ] Works on macOS, Linux, and Windows
- [ ] Comprehensive error handling and user-friendly messages
- [ ] Help documentation accessible via `mcpiper --help`

## Technical Approach

### Architecture
- **Node.js CLI**: Built with TypeScript for type safety
- **CLI Framework**: Use `commander.js` for command parsing
- **HTTP Client**: `axios` or `node-fetch` for registry API calls
- **Configuration**: Store user preferences in `~/.mcpiper/config.json`
- **Client Detection**: Automatic detection of installed MCP clients via filesystem checks

### MCP Registry Integration
- Base API: `https://registry.modelcontextprotocol.io/v0`
- Search endpoint: `GET /v0/servers?search=<query>`
- List endpoint: `GET /v0/servers?limit=<n>`
- Parse server metadata to determine installation commands

### Client Configuration Strategies
1. **Claude Code**: Execute `claude mcp add <server> <command>` via child process
2. **Config File Clients**: Read/modify JSON configuration files:
   - Claude Desktop: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Cursor: `.cursor/mcp.json` or similar
   - VS Code: Extension settings

### Installation Flow
1. User runs: `mcpiper add chrome-devtools`
2. Search registry for "chrome-devtools"
3. Retrieve installation metadata
4. Determine target client (from config or flag)
5. Execute appropriate installation command or modify config
6. Confirm success to user

## Risks & Considerations

- **Client Config Locations**: Different clients store configs in different locations and formats. Need comprehensive client adapter system.
  - *Mitigation*: Start with 2-3 major clients (Claude Code, Claude Desktop) and expand based on usage patterns.

- **Breaking Changes**: MCP Registry API is currently v0.1 and may change.
  - *Mitigation*: Version-lock API calls, monitor registry changelog, implement graceful degradation.

- **Installation Command Variations**: MCP servers have different installation formats (npx, npm, docker, etc.).
  - *Mitigation*: Parse registry metadata to detect installation type, support common patterns first.

- **Cross-platform Compatibility**: Config file paths differ between macOS, Linux, Windows.
  - *Mitigation*: Use Node.js `os` module for platform detection, maintain platform-specific path mappings.

- **Name Collision**: "mcpiper" name availability on npm.
  - *Mitigation*: Research shows name appears available; have backup names ready (mcp-cli, mcp-manager).

## Open Questions

None - the requirements are clear and implementation path is straightforward. If technical challenges arise during implementation, they can be addressed in the design phase.
