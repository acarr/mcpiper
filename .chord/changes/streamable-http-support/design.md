# Technical Design: Streamable HTTP Server Support

## Architecture

The feature extends the existing adapter architecture to support two parallel installation methods:

```
Registry Server
    ├─ packages[] (npm)     → existing flow
    └─ remotes[] (HTTP)     → new flow
         └─ streamable-http → supported
         └─ other types     → unsupported (future)
```

**Installation Flow**:
1. User runs `mcpiper add <server-name>`
2. RegistryClient fetches server metadata
3. Adapter checks for installation methods:
   - If `packages` exists → use npm installation (existing)
   - Else if `remotes` exists → use remote installation (new)
   - Else → show enhanced error message
4. Generate appropriate client configuration
5. Write to client config file
6. Return success/failure result

## Data Model

### Registry Server Structure (from API)

```typescript
interface RegistryServer {
  server: {
    name: string;
    version?: string;
    packages?: RegistryPackage[];  // Existing
    remotes?: RegistryRemote[];    // New
    repository?: {
      url: string;
      source?: string;
    };
  };
}

interface RegistryRemote {
  type: string;           // "streamable-http"
  url: string;           // "https://mcp.figma.com/mcp"
}
```

### Client Configuration Formats

**Claude Desktop** (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "npm-server": {
      "command": "npx",
      "args": ["some-package@1.0.0"]
    },
    "remote-server": {
      "url": "https://mcp.figma.com/mcp",
      "transport": "streamable-http"
    }
  }
}
```

**Note**: The exact format for remote servers needs to be verified through research (Task 1.1).

**Cursor** (`settings.json`):

```json
{
  "mcpServers": {
    "npm-server": {
      "command": "npx",
      "args": ["some-package@1.0.0"]
    },
    "remote-server": {
      "url": "https://mcp.figma.com/mcp",
      "transport": "streamable-http"
    }
  }
}
```

**Note**: The exact format for remote servers needs to be verified through research (Task 1.2).

### Installed Server Metadata

```typescript
interface InstalledServerInfo {
  name: string;
  client: string;
  command?: string;        // For npm-based servers
  url?: string;           // For remote servers
  type: 'npm' | 'remote'; // New field
  version?: string;
  installedAt: string;
}
```

## API Contracts

### BaseAdapter Extensions

```typescript
abstract class BaseAdapter {
  // Existing
  protected generateInstallCommand(
    server: RegistryServer,
    version?: string
  ): { command: string; args: string[] } | null;

  // New
  protected generateRemoteConfig(
    server: RegistryServer
  ): { url: string; transport: string } | null {
    const remote = server.server.remotes?.find(
      r => r.type === 'streamable-http'
    );

    if (!remote) return null;

    return {
      url: remote.url,
      transport: 'streamable-http'
    };
  }
}
```

### Adapter Install Logic (Pseudocode)

```typescript
async install(server: RegistryServer, version?: string): Promise<InstallResult> {
  // Try npm package first
  const npmCmd = this.generateInstallCommand(server, version);
  if (npmCmd) {
    return this.installNpmPackage(npmCmd, server);
  }

  // Fall back to remote
  const remoteConfig = this.generateRemoteConfig(server);
  if (remoteConfig) {
    return this.installRemoteServer(remoteConfig, server);
  }

  // No installation method available
  return this.buildEnhancedErrorMessage(server);
}
```

## Security Considerations

1. **URL Validation**: Remote URLs should be validated as HTTPS (require secure connections)
2. **No Arbitrary Code Execution**: Remote servers don't execute local code, reducing attack surface
3. **Configuration Injection**: Sanitize server names to prevent JSON injection in config files
4. **Repository Trust**: Remote URLs come from the official MCP registry, providing some trust

**Implementation**:
- Validate remote URLs use HTTPS protocol
- Escape server names when writing to JSON config
- Consider adding URL allowlist/denylist in future

## Performance Considerations

1. **No Additional Network Calls**: Remote URL is stored in config; no validation during installation
2. **Config File Size**: Remote server configs are smaller than npm command configs
3. **Startup Time**: Remote server connection handled by client (Claude Desktop/Cursor), not mcpiper

**No performance optimizations needed** - remote server installation is simpler than npm.

## Alternative Approaches Considered

### Approach 1: Proxy Through NPX Wrapper
Create an npm package that proxies to remote servers.

- **Pros**: Unified installation method, works with existing code
- **Cons**: Requires maintaining wrapper packages, adds unnecessary complexity, defeats purpose of remote servers
- **Decision**: Rejected - adds complexity without benefit

### Approach 2: Require Manual Installation
Show error with manual installation instructions only.

- **Pros**: Simple, no code changes needed
- **Cons**: Poor user experience, doesn't fulfill feature request
- **Decision**: Rejected - defeats purpose of the tool

### Approach 3: Automatic Detection and Configuration (Chosen)
Detect remote servers and generate appropriate config.

- **Pros**: Seamless user experience, leverages existing adapter architecture, clear separation of concerns
- **Cons**: Requires understanding client-specific config formats
- **Decision**: Chosen - best balance of UX and maintainability

### Approach 4: Universal Remote Support Across All Clients
Support remote servers for all clients including Claude Code.

- **Pros**: Feature parity across all clients
- **Cons**: Claude Code CLI may not support remote servers, requires extensive research
- **Decision**: Deferred - start with Claude Desktop/Cursor, add Claude Code later if supported

## Implementation Phases

### Phase 1: Core Support (This Feature)
- Claude Desktop remote server support
- Cursor remote server support
- Enhanced error messaging
- Type system updates

### Phase 2: Future Enhancements (Out of Scope)
- Claude Code remote server support (if available)
- Remote server health checks
- Authentication for remote servers
- Support for other remote types (WebSocket, SSE, etc.)
- Remote server caching/offline mode

## Research Findings (To Be Completed)

### Claude Desktop Remote Configuration
**Status**: Needs research (Task 1.1)

**Expected Format**: TBD

**Test Case**: Manual Figma MCP server installation

### Cursor Remote Configuration
**Status**: Needs research (Task 1.2)

**Expected Format**: TBD

**Test Case**: Manual Figma MCP server installation

### Claude Code CLI Remote Support
**Status**: Needs investigation (Task 1.5)

**Test Command**: `claude mcp add --help` or review Claude Code documentation
