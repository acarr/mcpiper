# Configuration Management Specification Delta

## ADDED Requirements

### Requirement: Configuration File Structure
The system SHALL maintain user configuration in a JSON file at `~/.mcpiper/config.json`.

#### Scenario: First run initialization
- WHEN mcpiper runs for the first time
- THEN the system creates `~/.mcpiper/` directory
- AND creates default `config.json` with sensible defaults
- AND creates `cache/` subdirectory
- AND creates `backups/` subdirectory

#### Scenario: Configuration schema
- WHEN reading or writing configuration
- THEN the system validates against the defined schema
- AND includes these fields:
  - `defaultClient`: string (e.g., "claude-code", "claude-desktop")
  - `registryUrl`: string (default: "https://registry.modelcontextprotocol.io")
  - `cacheEnabled`: boolean (default: true)
  - `cacheTTL`: number in seconds (default: 3600)
  - `clients`: object with client-specific settings
  - `installedServers`: object tracking installed servers

#### Acceptance Criteria:
- [ ] Config directory created at `~/.mcpiper/`
- [ ] Default config.json created on first run
- [ ] Schema validation prevents invalid configs
- [ ] Human-readable JSON formatting (2-space indent)
- [ ] Comments not required (JSON standard)

### Requirement: Default Client Configuration
The system SHALL allow users to set and retrieve a default MCP client.

#### Scenario: Set default client
- WHEN user runs `mcpiper config set default-client claude-code`
- THEN the system validates "claude-code" is a known client
- AND updates config.json with `"defaultClient": "claude-code"`
- AND confirms the change to the user

#### Scenario: Get default client
- WHEN user runs `mcpiper config get default-client`
- THEN the system reads from config.json
- AND displays the current value
- OR displays "not set" if undefined

#### Scenario: Use default client for installation
- WHEN user runs `mcpiper add chrome-devtools`
- AND defaultClient is set to "claude-code"
- THEN the system installs for Claude Code without prompting

#### Acceptance Criteria:
- [ ] Valid client names are validated before setting
- [ ] Invalid client names show error with available options
- [ ] Default client is used when no `--client` flag provided
- [ ] Empty/undefined defaults trigger client detection or prompt

### Requirement: Installed Servers Tracking
The system SHALL track all installed MCP servers in the configuration.

#### Scenario: Record server installation
- WHEN a server is successfully installed
- THEN the system adds an entry to `installedServers`
- WITH fields: server name, client, installation command, timestamp, version

#### Scenario: Query installed servers
- WHEN user runs `mcpiper list`
- THEN the system reads `installedServers` from config
- AND displays formatted list of all entries

#### Scenario: Remove server record
- WHEN user removes a server
- THEN the entry is deleted from `installedServers`
- AND config is updated

#### Acceptance Criteria:
- [ ] Each installed server has unique identifier
- [ ] Multiple clients for same server supported
- [ ] Installation timestamp recorded in ISO 8601 format
- [ ] Server version tracked if available
- [ ] Installation command stored for reference

### Requirement: Registry Configuration
The system SHALL allow customization of registry API settings.

#### Scenario: Set custom registry URL
- WHEN user runs `mcpiper config set registry-url https://custom-registry.example.com`
- THEN the system updates `registryUrl` in config
- AND all future API calls use the custom URL

#### Scenario: Reset to default registry
- WHEN user runs `mcpiper config set registry-url https://registry.modelcontextprotocol.io`
- THEN the system resets to official registry

#### Acceptance Criteria:
- [ ] Custom registry URLs are validated (https required)
- [ ] Default registry can be restored
- [ ] Registry URL change affects all API calls
- [ ] Invalid URLs rejected with error message

### Requirement: Cache Configuration
The system SHALL allow users to configure caching behavior.

#### Scenario: Disable caching
- WHEN user runs `mcpiper config set cache-enabled false`
- THEN all future commands bypass cache
- AND fetch fresh data from registry

#### Scenario: Adjust cache TTL
- WHEN user runs `mcpiper config set cache-ttl 7200`
- THEN cache entries expire after 7200 seconds (2 hours)

#### Scenario: Clear cache
- WHEN user runs `mcpiper cache clear`
- THEN all cached data is deleted
- AND confirmation message shown

#### Acceptance Criteria:
- [ ] Cache can be toggled on/off
- [ ] Cache TTL configurable in seconds
- [ ] Minimum TTL is 60 seconds
- [ ] Cache clear command removes all cache files
- [ ] Cache statistics available via `mcpiper cache info`

### Requirement: Client-Specific Settings
The system SHALL support client-specific configuration overrides.

#### Scenario: Configure client-specific paths
- WHEN user runs `mcpiper config set clients.claude-desktop.config-path /custom/path/config.json`
- THEN the Claude Desktop adapter uses the custom path
- INSTEAD of auto-detected path

#### Scenario: Client-specific preferences
- WHEN installing for a client with specific settings
- THEN the adapter reads from `config.clients.<client-name>`
- AND applies any custom settings or overrides

#### Acceptance Criteria:
- [ ] Nested config paths supported (e.g., `clients.claude-code.setting`)
- [ ] Custom config paths override auto-detection
- [ ] Each client can have independent settings
- [ ] Invalid paths show clear error messages

### Requirement: Configuration Commands
The system SHALL provide complete CLI commands for configuration management.

#### Scenario: List all configuration
- WHEN user runs `mcpiper config list`
- THEN all configuration values are displayed
- IN a readable format with keys and values

#### Scenario: Get specific configuration
- WHEN user runs `mcpiper config get <key>`
- THEN the specific value is displayed
- OR "not set" if undefined

#### Scenario: Set configuration value
- WHEN user runs `mcpiper config set <key> <value>`
- THEN the value is validated
- AND config.json is updated
- AND confirmation is shown

#### Scenario: Unset configuration value
- WHEN user runs `mcpiper config unset <key>`
- THEN the key is removed from config
- OR reset to default if it's a required field

#### Acceptance Criteria:
- [ ] `mcpiper config list` shows all settings
- [ ] `mcpiper config get <key>` retrieves single value
- [ ] `mcpiper config set <key> <value>` updates setting
- [ ] `mcpiper config unset <key>` removes setting
- [ ] Nested keys supported with dot notation
- [ ] Changes persist immediately to disk

### Requirement: Configuration Migration
The system SHALL handle configuration version upgrades gracefully.

#### Scenario: Upgrade from older config version
- WHEN an older config.json format is detected
- THEN the system migrates to current schema
- AND backs up the old config
- AND notifies user of migration

#### Scenario: Preserve user settings during migration
- WHEN migrating configuration
- THEN all user-set values are preserved
- AND only schema structure is updated
- AND new default values added for new fields

#### Acceptance Criteria:
- [ ] Config version number stored in file
- [ ] Migration functions for each schema version
- [ ] Automatic backup before migration
- [ ] User notification of migration
- [ ] Failed migrations revert to backup
- [ ] Migration logs stored in `~/.mcpiper/logs/`

### Requirement: Configuration Validation
The system SHALL validate all configuration values before persisting.

#### Scenario: Validate configuration on write
- WHEN any config value is changed
- THEN the system validates the new value
- AND rejects invalid values with clear error message
- AND preserves existing valid configuration

#### Scenario: Validate configuration on read
- WHEN config.json is read at startup
- THEN the system validates the entire schema
- AND repairs minor issues automatically
- OR displays error and uses defaults for corrupted sections

#### Acceptance Criteria:
- [ ] JSON schema validation implemented
- [ ] Type checking for all config values
- [ ] Range validation for numeric values
- [ ] URL format validation for registry-url
- [ ] Client name validation against known clients
- [ ] Corrupted config falls back to defaults with warning
