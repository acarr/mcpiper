# Adapter API Specification Delta

## ADDED Requirements

### Requirement: Remote Installation Support
The adapter layer SHALL support installation of remote-based MCP servers.

#### Scenario: Installing Remote Server for Claude Desktop
- WHEN a user runs `mcpiper add figma` for a server with only remote configuration
- THEN the ClaudeDesktopAdapter SHALL generate appropriate config with remote URL
- AND the config SHALL be written to claude_desktop_config.json
- AND the installation SHALL complete successfully

#### Acceptance Criteria:
- [ ] ClaudeDesktopAdapter.install() handles servers with remotes field
- [ ] Configuration includes remote URL reference
- [ ] Installation success message indicates remote installation
- [ ] Config file is valid JSON and compatible with Claude Desktop

### Requirement: Remote Installation Support for Cursor
The adapter layer SHALL support installation of remote-based MCP servers for Cursor.

#### Scenario: Installing Remote Server for Cursor
- WHEN a user runs `mcpiper add figma --client cursor` for a remote server
- THEN the CursorAdapter SHALL generate appropriate config with remote URL
- AND the config SHALL be written to Cursor settings.json
- AND the installation SHALL complete successfully

#### Acceptance Criteria:
- [ ] CursorAdapter.install() handles servers with remotes field
- [ ] Configuration includes remote URL reference
- [ ] Installation success message indicates remote installation
- [ ] Config file is valid JSON and compatible with Cursor

### Requirement: Installation Priority Logic
The adapter layer SHALL prioritize npm packages over remote URLs when both are available.

#### Scenario: Server with Both Package and Remote
- WHEN a server has both packages and remotes fields
- THEN the adapter SHALL attempt npm package installation first
- AND SHALL only fall back to remote installation if npm package installation fails

#### Acceptance Criteria:
- [ ] Installation logic checks packages field first
- [ ] Remote installation is used as fallback
- [ ] Error messages clearly indicate which method was attempted

### Requirement: Remote Server Uninstallation
The adapter layer SHALL support uninstalling remote-based MCP servers.

#### Scenario: Removing Remote Server
- WHEN a user runs `mcpiper remove figma` for an installed remote server
- THEN the adapter SHALL remove the server from the client configuration
- AND the uninstallation SHALL complete successfully

#### Acceptance Criteria:
- [ ] Uninstall operation removes remote server config
- [ ] Success message confirms removal
- [ ] Config file remains valid after removal

### Requirement: Remote Server Listing
The adapter layer SHALL list installed remote servers alongside npm-based servers.

#### Scenario: Listing Mixed Server Types
- WHEN a user runs `mcpiper list`
- THEN both npm-based and remote servers SHALL appear in the output
- AND remote servers SHALL be clearly identified as such

#### Acceptance Criteria:
- [ ] list() method returns both server types
- [ ] Remote servers show their remote URL
- [ ] Display format distinguishes between installation methods

## MODIFIED Requirements

### Requirement: Error Messaging for Unsupported Servers
The system SHALL provide detailed error messages when installation is not possible.

**Change Summary**: Enhanced error messages to include remote configuration information and provide actionable guidance.

#### Scenario: Comprehensive Installation Failure Information
- WHEN installation fails due to missing npm package
- THEN the error message SHALL include package types found
- AND SHALL include remote types found
- AND SHALL include repository URL if available
- AND SHALL provide guidance for manual installation

#### Acceptance Criteria:
- [ ] Error messages show package types (or 'none')
- [ ] Error messages show remote types (or 'none')
- [ ] Error messages include repository URL when available
- [ ] Messages guide users toward manual installation for unsupported types
