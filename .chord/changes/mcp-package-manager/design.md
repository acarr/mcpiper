# Technical Design - mcpiper

## Architecture

### Overview
mcpiper is a command-line package manager for MCP (Model Context Protocol) servers, built as a Node.js TypeScript application. The architecture follows a modular design with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                    CLI Interface                        │
│                  (Commander.js)                         │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴───────────┐
        │                        │
┌───────▼─────────┐    ┌────────▼────────┐
│  Command        │    │  Configuration  │
│  Handlers       │    │  Manager        │
└───────┬─────────┘    └────────┬────────┘
        │                       │
        │              ┌────────▼────────┐
        │              │  ~/.mcpiper/    │
        │              │  config.json    │
        │              └─────────────────┘
        │
┌───────┴──────────────────────┐
│                              │
│  ┌────────────┐   ┌─────────▼────────┐
│  │  Registry  │   │  Client Adapter  │
│  │  API       │   │  System          │
│  │  Client    │   └─────────┬────────┘
│  └─────┬──────┘             │
│        │          ┌─────────┴─────────┐
│  ┌─────▼──────┐   │                   │
│  │  Cache     │   │  ┌──────────────┐ │
│  │  Layer     │   │  │ ClaudeCode   │ │
│  └────────────┘   │  │ Adapter      │ │
│                   │  └──────────────┘ │
│                   │  ┌──────────────┐ │
│                   │  │ ClaudeDesktop│ │
│                   │  │ Adapter      │ │
│                   │  └──────────────┘ │
│                   │  ┌──────────────┐ │
│                   │  │ Cursor       │ │
│                   │  │ Adapter      │ │
│                   │  └──────────────┘ │
│                   │       ...          │
│                   └───────────────────┘
└──────────────────────────────────────┘
```

### Core Modules

#### 1. CLI Interface (`src/cli/`)
- Built with Commander.js for robust argument parsing
- Entry point: `src/cli/index.ts` (bin executable)
- Command handlers in `src/cli/commands/`
- Provides user-facing interface with intuitive commands

#### 2. Configuration Manager (`src/config/`)
- Manages `~/.mcpiper/config.json`
- Schema validation using Zod or similar
- Thread-safe read/write operations
- Migration system for version upgrades
- Backup/restore capabilities

#### 3. Registry API Client (`src/api/`)
- Interfaces with MCP Registry API
- HTTP client wrapper (axios)
- Response parsing and normalization
- Error handling and retry logic
- Offline mode support

#### 4. Client Adapter System (`src/adapters/`)
- Plugin architecture for MCP client support
- Base adapter interface: `IClientAdapter`
- Concrete adapters for each client
- Auto-detection mechanisms
- Safe config file manipulation

#### 5. Cache Layer (`src/cache/`)
- File-based caching in `~/.mcpiper/cache/`
- LRU eviction policy
- Configurable TTL
- Cache invalidation strategies

## Data Model

### Configuration Schema

```typescript
interface McpiperConfig {
  version: string;                    // Config schema version
  defaultClient?: string;             // Default MCP client
  registryUrl: string;                // Registry API URL
  cacheEnabled: boolean;              // Enable/disable caching
  cacheTTL: number;                   // Cache TTL in seconds
  clients: {                          // Client-specific settings
    [clientName: string]: {
      configPath?: string;            // Custom config path
      enabled: boolean;               // Enable this client
    };
  };
  installedServers: {                 // Tracking installed servers
    [serverId: string]: {
      name: string;                   // Server name
      client: string;                 // Target client
      command: string;                // Installation command
      version?: string;               // Installed version
      installedAt: string;            // ISO 8601 timestamp
    };
  };
}
```

### Registry API Response

```typescript
interface RegistryServer {
  id: string;                         // Unique identifier
  name: string;                       // Display name
  description: string;                // Short description
  author?: string;                    // Author/maintainer
  version?: string;                   // Latest version
  sourceUrl: string;                  // GitHub/source URL
  installation: {
    [clientName: string]: {
      command: string;                // Installation command
      args?: string[];                // Command arguments
      type: 'npx' | 'npm' | 'docker' | 'custom';
    };
  };
  metadata?: {                        // Additional metadata
    stars?: number;
    downloads?: number;
    lastUpdated?: string;
  };
}
```

### Client Adapter Interface

```typescript
interface IClientAdapter {
  readonly name: string;              // Client name (e.g., "claude-code")
  readonly displayName: string;       // Human-readable name

  detect(): Promise<boolean>;         // Detect if client is installed

  install(
    server: RegistryServer,
    version?: string
  ): Promise<InstallResult>;          // Install MCP server

  uninstall(
    serverName: string
  ): Promise<UninstallResult>;        // Uninstall MCP server

  list(): Promise<InstalledServer[]>; // List installed servers

  getConfigPath(): string | null;     // Get client config path
}

interface InstallResult {
  success: boolean;
  message: string;
  installedServer?: InstalledServer;
}

interface UninstallResult {
  success: boolean;
  message: string;
}

interface InstalledServer {
  name: string;
  version?: string;
  command: string;
  installedAt: Date;
}
```

## API Contracts

### MCP Registry API (v0)

**Base URL**: `https://registry.modelcontextprotocol.io/v0`

#### Search Servers
```
GET /servers?search={query}&limit={limit}&offset={offset}

Response:
{
  "servers": [
    {
      "id": "chrome-devtools",
      "name": "Chrome DevTools MCP",
      "description": "MCP server for Chrome DevTools",
      ...
    }
  ],
  "total": 150,
  "limit": 10,
  "offset": 0
}
```

#### List Servers
```
GET /servers?limit={limit}&offset={offset}

Response:
{
  "servers": [...],
  "total": 150,
  "limit": 10,
  "offset": 0
}
```

#### Get Server Details
```
GET /servers/{serverId}

Response:
{
  "id": "chrome-devtools",
  "name": "Chrome DevTools MCP",
  "description": "...",
  "installation": {...},
  ...
}
```

### Client-Specific Installation

#### Claude Code
- **Method**: Execute CLI command
- **Command**: `claude mcp add {serverName} {installCommand}`
- **Example**: `claude mcp add chrome-devtools npx -y chrome-devtools-mcp@latest`
- **Detection**: Check if `claude` command exists in PATH

#### Claude Desktop
- **Method**: Modify JSON config file
- **Config Path**:
  - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
  - Windows: `%APPDATA%/Claude/claude_desktop_config.json`
  - Linux: `~/.config/Claude/claude_desktop_config.json`
- **Format**:
```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@latest"]
    }
  }
}
```
- **Detection**: Check if config file exists

#### Cursor
- **Method**: Modify settings file
- **Config Path**: Platform-specific Cursor settings location
- **Format**: Similar to Claude Desktop
- **Detection**: Check for Cursor application installation

## Security Considerations

### File System Security
1. **Atomic Writes**: Use temp file + rename pattern to prevent corruption
2. **Backups**: Create timestamped backups before any config modification
3. **Permissions**: Verify file permissions before reading/writing
4. **Path Validation**: Sanitize and validate all file paths
5. **JSON Validation**: Validate JSON before writing to prevent malformed configs

### Command Execution Security
1. **Input Sanitization**: Validate all user inputs before command execution
2. **Command Whitelisting**: Only execute known safe commands
3. **No Shell Injection**: Use child_process.spawn with array args, not shell strings
4. **Validate Registry Data**: Don't blindly trust installation commands from registry

### Network Security
1. **HTTPS Only**: Enforce HTTPS for registry API calls
2. **Certificate Validation**: Don't disable SSL verification
3. **Timeout Protection**: Set reasonable timeouts to prevent hanging
4. **Rate Limiting**: Respect API rate limits

### Configuration Security
1. **No Secrets in Config**: Never store credentials or API keys
2. **Config Validation**: Validate all config values on read/write
3. **Schema Enforcement**: Use strict typing and validation
4. **Secure Defaults**: Default to most secure settings

## Performance Considerations

### Caching Strategy
1. **Cache Search Results**: 1-hour TTL for registry searches
2. **LRU Eviction**: Maximum 100 cached entries
3. **Cache Warming**: Pre-fetch popular servers on first run
4. **Offline Support**: Fall back to cache when network unavailable

### Optimization Techniques
1. **Lazy Loading**: Load adapters only when needed
2. **Parallel Detection**: Run client detection in parallel
3. **Async I/O**: Use async/await for all I/O operations
4. **Minimal Dependencies**: Keep dependency tree small for fast installs
5. **Bundling**: Consider bundling with esbuild for faster startup

### Scalability
- Designed for single-user desktop use
- No concurrency concerns (one user, one process)
- Config file size expected to remain < 1MB
- Cache directory limited to prevent unbounded growth

## Alternative Approaches Considered

### Approach 1: Shell Script Instead of Node.js
- **Pros**: No runtime dependencies, faster startup
- **Cons**: Cross-platform compatibility nightmare, limited error handling, harder to maintain
- **Decision**: Rejected - TypeScript provides better developer experience and maintainability

### Approach 2: Python CLI
- **Pros**: Good CLI libraries, familiar to many developers
- **Cons**: Python not always installed on all systems, slower than Node.js for this use case
- **Decision**: Rejected - Node.js aligns better with npm ecosystem and MCP server tooling

### Approach 3: Centralized Server Database
- **Pros**: More control over server data, better search
- **Cons**: Maintenance burden, single point of failure, redundant with official registry
- **Decision**: Rejected - Use official registry as single source of truth

### Approach 4: Client-Specific Tools
- **Pros**: Simpler implementation per client
- **Cons**: Fragmented user experience, duplication
- **Decision**: Rejected - Unified tool provides better UX

### Approach 5: GUI Application
- **Pros**: More accessible to non-technical users
- **Cons**: Heavier implementation, not aligned with developer workflow
- **Decision**: Rejected for v1 - CLI first, GUI possible for future

## Technology Stack

### Core
- **Runtime**: Node.js 18+ (LTS)
- **Language**: TypeScript 5+
- **CLI Framework**: Commander.js
- **HTTP Client**: axios
- **Validation**: Zod

### Development
- **Build**: tsc (TypeScript compiler)
- **Testing**: Jest or Vitest
- **Linting**: ESLint
- **Formatting**: Prettier

### Dependencies (Minimal)
- commander (CLI parsing)
- axios (HTTP client)
- zod (validation)
- chalk (colored output)
- ora (spinners)
- inquirer (interactive prompts)

### Packaging
- Published to npm registry
- Semantic versioning
- Global installation support
