# CLI Specification Delta

## ADDED Requirements

### Requirement: CLI Command Structure
The system SHALL provide a command-line interface with npm-like commands for managing MCP servers.

#### Scenario: User installs the tool globally
- WHEN user runs `npm install -g mcpiper`
- THEN the `mcpiper` command becomes available globally in their terminal

#### Scenario: User views help documentation
- WHEN user runs `mcpiper --help` or `mcpiper -h`
- THEN the system displays available commands, options, and usage examples

#### Acceptance Criteria:
- [ ] Package is installable via npm with `-g` flag
- [ ] Binary name `mcpiper` is registered and executable
- [ ] Help text displays for `--help` and `-h` flags
- [ ] Version displays for `--version` and `-v` flags
- [ ] All commands provide their own `--help` documentation

### Requirement: Add Command
The system SHALL allow users to install MCP servers with a simple add command.

#### Scenario: User adds an MCP server with default client
- WHEN user runs `mcpiper add chrome-devtools`
- AND user has configured a default client
- THEN the system searches the registry for "chrome-devtools"
- AND installs it for the configured default client
- AND confirms successful installation

#### Scenario: User adds an MCP server with specific client
- WHEN user runs `mcpiper add chrome-devtools --claude-code`
- THEN the system installs chrome-devtools for Claude Code
- AND ignores the default client setting

#### Scenario: User adds an MCP server with specific version
- WHEN user runs `mcpiper add chrome-devtools@1.2.3`
- THEN the system installs version 1.2.3 specifically

#### Acceptance Criteria:
- [ ] `mcpiper add <server>` command works with registry search
- [ ] Client flags are supported (--claude-code, --claude-desktop, --cursor, etc.)
- [ ] Version specification via @version syntax works
- [ ] Default client from config is used when no flag provided
- [ ] Clear success/error messages displayed
- [ ] Handles server not found errors gracefully

### Requirement: Search Command
The system SHALL allow users to search for MCP servers in the registry.

#### Scenario: User searches for servers
- WHEN user runs `mcpiper search chrome`
- THEN the system queries the MCP registry API
- AND displays matching servers with names and descriptions
- AND limits results to 10 by default

#### Scenario: User searches with pagination
- WHEN user runs `mcpiper search filesystem --limit 20`
- THEN the system displays up to 20 results

#### Acceptance Criteria:
- [ ] `mcpiper search <query>` command queries registry API
- [ ] Results display server name, description, and source
- [ ] `--limit` flag controls number of results
- [ ] No results message displayed when query matches nothing
- [ ] API errors are handled gracefully

### Requirement: List Command
The system SHALL allow users to view installed MCP servers.

#### Scenario: User lists installed servers
- WHEN user runs `mcpiper list`
- THEN the system displays all installed MCP servers
- AND shows which client each is installed for
- AND displays installation commands/configurations

#### Scenario: User lists with client filter
- WHEN user runs `mcpiper list --claude-code`
- THEN the system displays only servers installed for Claude Code

#### Acceptance Criteria:
- [ ] `mcpiper list` displays all installed servers
- [ ] Each server shows name, client, and installation method
- [ ] `--client <name>` flag filters by specific client
- [ ] Empty state message shown when no servers installed
- [ ] Handles missing/corrupted config files gracefully

### Requirement: Remove Command
The system SHALL allow users to uninstall MCP servers.

#### Scenario: User removes an installed server
- WHEN user runs `mcpiper remove chrome-devtools`
- THEN the system identifies where chrome-devtools is installed
- AND removes it from the appropriate client configuration
- AND confirms successful removal

#### Scenario: User removes server from specific client
- WHEN user runs `mcpiper remove chrome-devtools --claude-code`
- THEN the system removes only from Claude Code
- AND leaves installations for other clients intact

#### Acceptance Criteria:
- [ ] `mcpiper remove <server>` command works
- [ ] Client-specific removal via flags works
- [ ] Confirmation prompt shown before removal
- [ ] `--yes` or `-y` flag skips confirmation
- [ ] Error shown when server is not installed
- [ ] Handles config file updates safely

### Requirement: Info Command
The system SHALL provide detailed information about MCP servers.

#### Scenario: User views server information
- WHEN user runs `mcpiper info chrome-devtools`
- THEN the system retrieves data from the registry
- AND displays server name, description, author, version, source, and installation options

#### Acceptance Criteria:
- [ ] `mcpiper info <server>` retrieves registry data
- [ ] Displays comprehensive server metadata
- [ ] Shows available installation methods
- [ ] Handles server not found errors
- [ ] Displays README/documentation links if available

### Requirement: Config Command
The system SHALL allow users to manage mcpiper configuration.

#### Scenario: User sets default client
- WHEN user runs `mcpiper config set default-client claude-code`
- THEN the system updates the configuration file
- AND confirms the change

#### Scenario: User views current configuration
- WHEN user runs `mcpiper config list`
- THEN the system displays all configuration values

#### Scenario: User gets specific config value
- WHEN user runs `mcpiper config get default-client`
- THEN the system displays the current default client setting

#### Acceptance Criteria:
- [ ] `mcpiper config set <key> <value>` updates configuration
- [ ] `mcpiper config get <key>` retrieves configuration value
- [ ] `mcpiper config list` shows all settings
- [ ] Configuration persists in `~/.mcpiper/config.json`
- [ ] Invalid config keys show helpful error messages
- [ ] Valid client names are validated

### Requirement: Error Handling and User Experience
The system SHALL provide clear, actionable error messages and excellent user experience.

#### Scenario: Command fails due to missing dependency
- WHEN a command fails because a client is not installed
- THEN the system displays a helpful error message
- AND suggests installation steps for that client

#### Scenario: User runs command without required arguments
- WHEN user runs `mcpiper add` without a server name
- THEN the system displays usage information
- AND shows example commands

#### Acceptance Criteria:
- [ ] All errors display user-friendly messages
- [ ] Network errors are caught and explained
- [ ] File system permission errors are handled
- [ ] Suggestions provided for common mistakes
- [ ] Exit codes are appropriate (0 for success, non-zero for errors)
- [ ] Color-coded output for success (green), errors (red), warnings (yellow)
