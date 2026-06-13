# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2025-11-29

### Added
- Support for streamable HTTP MCP servers (remote servers)
- Automatic installation of remote servers like Figma MCP using `mcp-remote` proxy
- Detection of `remotes` field in registry server data
- Type system support for distinguishing npm vs remote servers
- Enhanced error messages showing both package and remote installation options

### Changed
- Installation flow now tries npm packages first, then falls back to remote servers
- Updated `InstalledServerInfo` interface to include `type` and `url` fields
- Enhanced BaseAdapter with `generateRemoteConfig()` method
- Updated ClaudeDesktopAdapter and CursorAdapter to support remote server installation

### Fixed
- Figma MCP server and other streamable HTTP servers can now be installed automatically

## [0.1.0] - 2025-11-28

### Added
- Initial release of mcpiper
- Search for MCP servers in the official registry
- Install MCP servers for multiple clients
- Support for Claude Code, Claude Desktop, and Cursor
- List installed MCP servers
- Remove/uninstall MCP servers
- Show detailed server information
- Configuration management
- Cache management for registry responses
- Auto-detection of installed MCP clients
- Interactive prompts for client selection
- Color-coded terminal output
- Progress indicators for long-running operations

### Features
- `mcpiper add` - Install MCP servers
- `mcpiper search` - Search the registry
- `mcpiper list` - List installed servers
- `mcpiper remove` - Uninstall servers
- `mcpiper info` - Show server details
- `mcpiper config` - Manage configuration
- `mcpiper cache` - Manage cache

### Contributing

Want to add support for a new MCP client or contribute to mcpiper? Check out our [Contributing Guide](CONTRIBUTING.md) for detailed instructions on adding new client adapters and development setup.

[0.1.0]: https://github.com/yourusername/mcpiper/releases/tag/v0.1.0
