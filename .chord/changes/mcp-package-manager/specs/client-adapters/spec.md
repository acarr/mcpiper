# Client Adapters Specification Delta

## ADDED Requirements

### Requirement: Client Adapter Architecture
The system SHALL use a plugin-based adapter architecture for supporting different MCP clients.

#### Scenario: Install server for supported client
- WHEN a user requests installation for a specific client
- THEN the system loads the appropriate client adapter
- AND delegates installation to the adapter
- AND the adapter handles client-specific configuration

#### Acceptance Criteria:
- [ ] Base adapter interface is defined
- [ ] Each client has its own adapter implementation
- [ ] Adapters are auto-discovered and registered
- [ ] Unsupported clients show clear error messages
- [ ] New adapters can be added without modifying core code

### Requirement: Claude Code Adapter
The system SHALL support installing MCP servers for Claude Code via the `claude mcp` command.

#### Scenario: Install server for Claude Code
- WHEN user runs `mcpiper add chrome-devtools --claude-code`
- THEN the system executes `claude mcp add chrome-devtools npx chrome-devtools-mcp@latest`
- AND confirms the command succeeded
- AND stores installation record

#### Scenario: Detect Claude Code installation
- WHEN the adapter is initialized
- THEN it checks if `claude` CLI is available
- AND determines if Claude Code is installed

#### Acceptance Criteria:
- [ ] Adapter executes `claude mcp add <name> <command>` via child process
- [ ] Command output is captured and parsed
- [ ] Success/failure is determined from exit code
- [ ] Claude CLI availability is checked before execution
- [ ] Installation command is derived from registry metadata
- [ ] Remove operation uses `claude mcp remove <name>`

### Requirement: Claude Desktop Adapter
The system SHALL support installing MCP servers for Claude Desktop via config file modification.

#### Scenario: Install server for Claude Desktop
- WHEN user runs `mcpiper add chrome-devtools --claude-desktop`
- THEN the system locates the Claude Desktop config file
- AND reads the existing configuration
- AND adds the server to `mcpServers` section
- AND writes the updated configuration safely

#### Scenario: Detect Claude Desktop installation
- WHEN the adapter is initialized
- THEN it checks for config file at `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS)
- OR `%APPDATA%/Claude/claude_desktop_config.json` (Windows)
- OR `~/.config/Claude/claude_desktop_config.json` (Linux)

#### Acceptance Criteria:
- [ ] Config file location determined by OS platform
- [ ] JSON is parsed and validated before modification
- [ ] New server entry added to `mcpServers` object
- [ ] Existing servers are preserved
- [ ] File is written with proper formatting (2-space indent)
- [ ] Backup created before writing
- [ ] Remove operation deletes server from `mcpServers`

### Requirement: Cursor Adapter
The system SHALL support installing MCP servers for Cursor via settings modification.

#### Scenario: Install server for Cursor
- WHEN user runs `mcpiper add chrome-devtools --cursor`
- THEN the system locates Cursor's MCP settings
- AND updates the configuration appropriately

#### Scenario: Detect Cursor installation
- WHEN the adapter is initialized
- THEN it checks for Cursor installation directories
- AND validates Cursor is installed

#### Acceptance Criteria:
- [ ] Cursor config location determined correctly per platform
- [ ] MCP settings are updated in Cursor's config structure
- [ ] Changes follow Cursor's expected format
- [ ] Existing servers preserved during updates

### Requirement: VS Code/Copilot Adapter
The system SHALL support installing MCP servers for VS Code and Copilot.

#### Scenario: Install server for VS Code
- WHEN user runs `mcpiper add chrome-devtools --vscode`
- THEN the system updates VS Code settings or extension config
- AND follows VS Code's MCP integration pattern

#### Acceptance Criteria:
- [ ] VS Code settings location detected per platform
- [ ] Settings.json updated with MCP configuration
- [ ] Extension-specific settings handled if needed
- [ ] Multi-root workspace support considered

### Requirement: Generic Config File Adapter
The system SHALL provide a generic adapter for clients using JSON config files.

#### Scenario: Install server for config-based client
- WHEN installing for a client with config file pattern
- THEN the system uses the generic config adapter
- AND reads the config file
- AND updates `mcpServers` or equivalent section
- AND writes back safely

#### Acceptance Criteria:
- [ ] Supports standard MCP config file format
- [ ] Config path can be specified via client definition
- [ ] JSON structure is validated before writing
- [ ] Atomic file writes prevent corruption
- [ ] Backups created automatically

### Requirement: Client Auto-Detection
The system SHALL automatically detect which MCP clients are installed on the user's system.

#### Scenario: User requests installation without specifying client
- WHEN user runs `mcpiper add chrome-devtools`
- AND no default client is configured
- THEN the system detects all installed clients
- AND prompts user to choose one
- OR uses the only detected client automatically

#### Scenario: Multiple clients detected
- WHEN multiple clients are installed
- AND user hasn't set a default
- THEN the system shows an interactive selection menu
- AND allows user to choose target client

#### Acceptance Criteria:
- [ ] All adapter detection methods are called
- [ ] Detected clients are listed with names
- [ ] Interactive prompt shown when multiple clients found
- [ ] Single client auto-selected without prompt
- [ ] Detection results are cached per session

### Requirement: Installation Command Generation
The system SHALL generate appropriate installation commands based on registry metadata and client type.

#### Scenario: Generate npx-based command
- WHEN registry indicates server uses npx
- THEN command is `npx -y <package>@latest`
- AND version is included if specified

#### Scenario: Generate npm package command
- WHEN registry indicates global npm package
- THEN command includes npm install instruction
- AND package name and version

#### Acceptance Criteria:
- [ ] Supports npx-based servers (most common)
- [ ] Supports npm global package servers
- [ ] Supports Docker-based servers
- [ ] Supports custom command servers
- [ ] Version specification handled correctly
- [ ] Arguments parsed from registry metadata

### Requirement: Safe Configuration Updates
The system SHALL ensure all configuration file updates are safe and reversible.

#### Scenario: Update config file safely
- WHEN modifying any client config file
- THEN the system creates a backup first
- AND validates JSON structure after changes
- AND writes atomically to prevent corruption

#### Scenario: Rollback on failure
- WHEN config file update fails
- THEN the system restores from backup
- AND reports the error to user
- AND leaves system in previous working state

#### Acceptance Criteria:
- [ ] Backups stored in `~/.mcpiper/backups/` with timestamps
- [ ] Atomic writes using temp file + rename
- [ ] JSON validation before and after updates
- [ ] Automatic rollback on write failures
- [ ] Backup retention policy (keep last 10)
- [ ] `mcpiper restore` command for manual rollback
