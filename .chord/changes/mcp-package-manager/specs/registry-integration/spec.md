# Registry Integration Specification Delta

## ADDED Requirements

### Requirement: MCP Registry API Client
The system SHALL integrate with the official MCP Registry API to search and retrieve server information.

#### Scenario: Search for MCP servers
- WHEN the system needs to search for a server
- THEN it queries `GET https://registry.modelcontextprotocol.io/v0/servers?search=<query>`
- AND parses the JSON response
- AND returns normalized server data

#### Scenario: List all available servers
- WHEN the system needs to list servers
- THEN it queries `GET https://registry.modelcontextprotocol.io/v0/servers?limit=<n>`
- AND handles pagination if needed
- AND returns complete server list

#### Acceptance Criteria:
- [ ] API base URL is configurable (default: https://registry.modelcontextprotocol.io)
- [ ] Search queries include proper URL encoding
- [ ] Pagination is supported via limit/offset parameters
- [ ] Response data is validated and typed
- [ ] API version (v0) is specified in requests
- [ ] Future API versions can be supported via config

### Requirement: Server Metadata Parsing
The system SHALL parse and normalize server metadata from the registry API.

#### Scenario: Parse server installation information
- WHEN the registry returns server data
- THEN the system extracts name, description, author, version, and source
- AND parses installation commands for different clients
- AND normalizes data into a consistent internal format

#### Acceptance Criteria:
- [ ] All standard registry fields are parsed
- [ ] Installation commands are extracted per client type
- [ ] Missing fields are handled gracefully with defaults
- [ ] Data structure is typed and validated
- [ ] Version information is parsed correctly

### Requirement: API Error Handling
The system SHALL handle API errors gracefully with appropriate fallbacks.

#### Scenario: Registry is unreachable
- WHEN the API request fails due to network error
- THEN the system displays a clear error message
- AND suggests checking internet connection
- AND exits with appropriate error code

#### Scenario: Server not found in registry
- WHEN searching for a server that doesn't exist
- THEN the system returns an empty result set
- AND suggests alternative search terms
- AND displays similar server names if available

#### Scenario: API returns malformed data
- WHEN the API response is not valid JSON
- OR required fields are missing
- THEN the system logs the error
- AND shows user-friendly error message
- AND does not crash

#### Acceptance Criteria:
- [ ] Network timeout is configurable (default: 30s)
- [ ] HTTP error codes are handled appropriately
- [ ] Malformed JSON responses are caught
- [ ] Rate limiting is respected if implemented by API
- [ ] Retry logic for transient failures (3 retries with backoff)

### Requirement: Caching Strategy
The system SHALL cache registry responses to improve performance and reduce API calls.

#### Scenario: Cache search results
- WHEN the user searches for a server
- THEN the system caches the results for 1 hour
- AND subsequent identical searches use cached data
- AND cache can be bypassed with `--no-cache` flag

#### Scenario: Cache invalidation
- WHEN cached data is older than 1 hour
- OR user runs `mcpiper cache clear`
- THEN the system fetches fresh data from the API

#### Acceptance Criteria:
- [ ] Cache stored in `~/.mcpiper/cache/` directory
- [ ] Cache TTL is 1 hour for search results
- [ ] `--no-cache` flag bypasses cache
- [ ] `mcpiper cache clear` command implemented
- [ ] Cache size is limited (e.g., max 100 entries)
- [ ] LRU eviction when cache is full

### Requirement: Offline Mode Support
The system SHALL provide limited functionality when registry API is unavailable.

#### Scenario: List installed servers offline
- WHEN the registry API is unreachable
- AND user runs `mcpiper list`
- THEN the system shows installed servers from local config
- AND warns that registry is unreachable

#### Scenario: Add server offline with explicit command
- WHEN the registry API is unreachable
- AND user provides full installation command
- THEN the system allows manual installation
- AND does not validate against registry

#### Acceptance Criteria:
- [ ] `list` and `remove` commands work offline
- [ ] `add` command with full config works offline
- [ ] Clear warning shown when operating in offline mode
- [ ] Offline mode automatically detected
- [ ] `--offline` flag forces offline mode
