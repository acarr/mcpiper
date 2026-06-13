# Data Model Specification Delta

## ADDED Requirements

### Requirement: Remote Server Type Support
The system SHALL support both npm-based and remote-based MCP server installations.

#### Scenario: Registry Server with Remote Configuration
- WHEN a registry server contains a `remotes` field with type `streamable-http`
- THEN the system SHALL recognize this as a valid installation method
- AND the system SHALL extract the remote URL for configuration

#### Acceptance Criteria:
- [ ] `RegistryRemote` interface is defined in types
- [ ] `RegistryServer` interface includes optional `remotes` field
- [ ] Type guards or validation functions can distinguish between npm and remote servers
- [ ] Remote server configuration is properly typed

### Requirement: Installation Method Distinction
The system SHALL distinguish between npm package and remote URL installation methods in stored configuration.

#### Scenario: Mixed Server Types in Client Configuration
- WHEN a client has both npm-based and remote-based servers installed
- THEN both types SHALL coexist in the configuration
- AND each SHALL be identifiable by its installation method

#### Acceptance Criteria:
- [ ] Client config interfaces support remote server configuration
- [ ] InstalledServerInfo can represent both installation types
- [ ] Installation metadata includes server type (npm/remote)

### Requirement: Remote Server Metadata
The system SHALL store sufficient metadata to manage remote-based servers.

#### Scenario: Listing Installed Remote Servers
- WHEN listing installed servers
- THEN remote servers SHALL display their remote URL
- AND remote servers SHALL be distinguishable from npm-based servers

#### Acceptance Criteria:
- [ ] Remote URL is stored in installed server metadata
- [ ] Remote type is stored in installed server metadata
- [ ] Display format clearly indicates remote installation method
