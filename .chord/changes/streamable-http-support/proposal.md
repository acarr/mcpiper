# Streamable HTTP MCP Server Support

**Created**: 2025-11-29
**Status**: Proposal
**Proposed by**: User

## Problem Statement

Currently, mcpiper only supports MCP servers distributed as npm packages via the `packages` field in the registry. However, the MCP specification also supports streamable HTTP servers via the `remotes` field (e.g., Figma MCP server at `https://mcp.figma.com/mcp`).

When users try to install servers like the official Figma MCP server, they receive an error because the tool cannot handle servers with only `remotes` configuration and no npm packages. This limits the utility of mcpiper and prevents users from easily installing a significant category of MCP servers.

## Proposed Solution

Extend mcpiper to detect and install MCP servers that use streamable HTTP remotes. The solution will:

1. Detect when a registry server has `remotes` configuration (specifically `streamable-http` type)
2. For supported clients (Claude Desktop, Cursor), generate appropriate configuration that references the remote URL
3. Update the installation flow to handle both npm packages and remote URLs
4. Provide clear messaging about which installation method is being used

## Scope

### In Scope
- Detection of `remotes` field in registry server data
- Installation of streamable HTTP servers for Claude Desktop
- Installation of streamable HTTP servers for Cursor
- Updated error messages to explain remote server capabilities
- Type definitions for remote server configuration
- Uninstallation of remote servers
- Listing of installed remote servers

### Out of Scope
- Support for remote servers in Claude Code CLI (requires investigation of CLI capabilities)
- Support for other remote types beyond `streamable-http`
- Validation or testing of remote URLs
- Caching of remote server responses
- Authentication/authorization for remote servers
- Fallback mechanisms if remote servers are unavailable

## Success Criteria

- [ ] Users can successfully install the Figma MCP server (`mcpiper add figma`)
- [ ] Installed remote servers appear correctly in Claude Desktop config
- [ ] Installed remote servers appear correctly in Cursor config
- [ ] Users can uninstall remote servers
- [ ] `mcpiper list` correctly shows installed remote servers
- [ ] Error messages clearly distinguish between npm and remote installation methods
- [ ] Both npm package and remote server types can coexist in the same client

## Technical Approach

1. **Type System Updates**: Add `RegistryRemote` interface to type definitions (already done)

2. **Base Adapter Enhancement**: Extend `BaseAdapter` with a new method `generateRemoteCommand()` that extracts remote URL configuration

3. **Client Adapter Updates**: Modify `ClaudeDesktopAdapter` and `CursorAdapter` to:
   - Try npm package installation first
   - Fall back to remote installation if no npm package exists
   - Generate appropriate config format for remote servers

4. **Configuration Format**: For remote servers, the config will reference the remote URL directly instead of a command/args structure. This may require client-specific handling.

5. **Installation Priority**:
   - If both `packages` and `remotes` exist, prefer npm packages
   - If only `remotes` exist, use remote configuration
   - If neither exist, show appropriate error

## Risks & Considerations

- **Configuration Format Uncertainty**: The exact configuration format for remote servers in Claude Desktop/Cursor may differ from npm-based servers. May require testing or documentation review.
  - *Mitigation*: Review Claude Desktop and Cursor documentation, test with Figma server

- **Claude Code CLI Support**: Unknown whether the `claude mcp add` command supports remote servers
  - *Mitigation*: Initial implementation focuses on config-file based clients (Desktop, Cursor). Claude Code support can be added later after investigation.

- **Breaking Changes**: Modifying the config structure or adapter interfaces could affect existing functionality
  - *Mitigation*: Maintain backward compatibility, use defensive programming, add comprehensive tests

- **Remote Server Availability**: Users may add remote servers that later become unavailable
  - *Mitigation*: Document that remote servers require internet connectivity, consider future health check feature

## Open Questions

- What is the exact configuration format for streamable HTTP servers in Claude Desktop and Cursor config files?
- Does Claude Code CLI support adding remote servers via `claude mcp add`?
