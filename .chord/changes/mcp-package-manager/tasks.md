# Implementation Tasks

## Execution Order

Tasks are organized by component and execution order. This project is a standalone Node.js CLI tool without database or frontend, so tasks focus on CLI architecture, API integration, and client adapters.

## 1. Project Setup and Core Architecture ✓
- [x] 1.1 Initialize Node.js project with TypeScript configuration
- [x] 1.2 Set up package.json with bin entry for `mcpiper` command
- [x] 1.3 Configure build process (TypeScript compilation, bundling)
- [x] 1.4 Set up testing framework (Jest or Vitest)
- [x] 1.5 Create project directory structure (src/cli, src/adapters, src/api, src/config)
- [x] 1.6 Configure linting (ESLint) and formatting (Prettier)
- [ ] 1.7 Set up CI/CD pipeline basics (if applicable)

## 2. Configuration Management Module ✓
- [x] 2.1 Implement configuration schema/types
- [x] 2.2 Create ConfigManager class for reading/writing config.json
- [x] 2.3 Implement config directory initialization (~/.mcpiper/)
- [x] 2.4 Add config validation and schema enforcement
- [x] 2.5 Implement backup/restore functionality for config files
- [x] 2.6 Create migration system for config version upgrades
- [x] 2.7 Add config get/set/list/unset methods
- [x] 2.8 Write unit tests for configuration module

## 3. MCP Registry API Client ✓
- [x] 3.1 Create API client types/interfaces for registry responses
- [x] 3.2 Implement HTTP client with axios or node-fetch
- [x] 3.3 Create search functionality (GET /v0/servers?search=)
- [x] 3.4 Create list functionality (GET /v0/servers?limit=)
- [x] 3.5 Implement server metadata parsing and normalization
- [x] 3.6 Add error handling for network failures and API errors
- [x] 3.7 Implement retry logic with exponential backoff
- [x] 3.8 Create caching layer for API responses
- [x] 3.9 Add cache invalidation and TTL management
- [ ] 3.10 Write unit tests for API client
- [ ] 3.11 Write integration tests with mock registry

## 4. Client Adapter System ✓
- [x] 4.1 Define base ClientAdapter interface/abstract class
- [x] 4.2 Implement adapter registry for auto-discovery
- [x] 4.3 Create Claude Code adapter (uses `claude mcp add` command)
- [x] 4.4 Create Claude Desktop adapter (modifies config JSON file)
- [x] 4.5 Create Cursor adapter (modifies settings)
- [ ] 4.6 Create VS Code adapter (modifies settings.json)
- [ ] 4.7 Create generic config file adapter for other clients
- [x] 4.8 Implement client auto-detection system
- [x] 4.9 Add safe config file update logic (backup, atomic writes)
- [x] 4.10 Implement installation command generation from registry data
- [x] 4.11 Add platform-specific path resolution (macOS, Linux, Windows)
- [ ] 4.12 Write unit tests for each adapter
- [ ] 4.13 Write integration tests for adapter system

## 5. CLI Command Implementation ✓
- [x] 5.1 Set up Commander.js for CLI framework
- [x] 5.2 Implement `mcpiper --help` and `mcpiper --version`
- [x] 5.3 Implement `mcpiper add <server> [options]` command
- [x] 5.4 Implement `mcpiper search <query> [options]` command
- [x] 5.5 Implement `mcpiper list [options]` command
- [x] 5.6 Implement `mcpiper remove <server> [options]` command
- [x] 5.7 Implement `mcpiper info <server>` command
- [x] 5.8 Implement `mcpiper config` subcommands (set, get, list, unset)
- [x] 5.9 Implement `mcpiper cache` subcommands (clear, info)
- [x] 5.10 Add client flags (--claude-code, --claude-desktop, --cursor, etc.)
- [x] 5.11 Implement interactive client selection when multiple detected
- [x] 5.12 Add color-coded output (chalk or similar library)
- [x] 5.13 Implement proper exit codes for success/failure
- [x] 5.14 Add progress indicators for long-running operations
- [ ] 5.15 Write unit tests for CLI commands
- [ ] 5.16 Write end-to-end CLI tests

## 6. Error Handling and UX Polish ✓
- [x] 6.1 Create centralized error handling system
- [x] 6.2 Implement user-friendly error messages for common failures
- [ ] 6.3 Add "did you mean?" suggestions for typos
- [x] 6.4 Implement helpful error messages when clients not installed
- [x] 6.5 Add validation for command arguments and flags
- [ ] 6.6 Create logging system for debugging (optional --verbose flag)
- [x] 6.7 Add confirmation prompts for destructive operations
- [x] 6.8 Implement --yes/-y flag to skip confirmations
- [x] 6.9 Add spinner/loading indicators for network operations
- [x] 6.10 Write comprehensive help text for all commands

## 7. Documentation and Publishing ✓
- [x] 7.1 Write comprehensive README.md with installation and usage
- [x] 7.2 Create examples for common workflows
- [x] 7.3 Add CONTRIBUTING.md if open source
- [x] 7.4 Write CHANGELOG.md
- [x] 7.5 Create LICENSE file (MIT recommended)
- [x] 7.6 Set up semantic versioning
- [ ] 7.7 Test npm package installation locally
- [ ] 7.8 Publish to npm registry as `mcpiper`
- [ ] 7.9 Create GitHub repository and push code
- [ ] 7.10 Add badges to README (npm version, build status, etc.)

## 8. Testing and Quality Assurance
- [ ] 8.1 Achieve >80% code coverage with unit tests
- [ ] 8.2 Test on macOS, Linux, and Windows
- [ ] 8.3 Test with actual MCP clients (Claude Code, Claude Desktop)
- [ ] 8.4 Test edge cases (missing config, network failures, corrupted files)
- [ ] 8.5 Performance testing for large registry searches
- [ ] 8.6 Security audit for file operations and user input
- [ ] 8.7 Test global npm installation (`npm i -g mcpiper`)
- [ ] 8.8 Verify uninstallation cleanly removes global command

## Notes

- This is a standalone Node.js CLI project, so no database, API backend, or frontend agents are needed
- Tasks can be executed in parallel within sections where dependencies allow
- Focus on developer experience - this tool is for developers managing MCP servers
- npm ecosystem best practices should be followed throughout
- Cross-platform compatibility is critical (macOS, Linux, Windows)
- The tool should feel familiar to users of npm, yarn, or other package managers
