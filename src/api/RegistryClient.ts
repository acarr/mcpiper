/**
 * MCP Registry API client
 * Interfaces with https://registry.modelcontextprotocol.io
 */
import axios, { AxiosInstance, AxiosError } from 'axios';
import { RegistryServer, RegistrySearchResponse } from '../types';
import { CacheManager } from '../cache';

export class RegistryClient {
  private client: AxiosInstance;
  private cache: CacheManager;
  private baseUrl: string;
  private cacheEnabled: boolean;
  private cacheTTL: number;

  constructor(
    baseUrl: string,
    cacheDir: string,
    cacheEnabled: boolean = true,
    cacheTTL: number = 3600
  ) {
    this.baseUrl = baseUrl;
    this.cacheEnabled = cacheEnabled;
    this.cacheTTL = cacheTTL;
    this.cache = new CacheManager(cacheDir);

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'mcpiper',
      },
    });
  }

  /**
   * Search for MCP servers in the registry
   */
  async search(
    query: string,
    limit: number = 10,
    offset: number = 0,
    noCache: boolean = false
  ): Promise<RegistrySearchResponse> {
    const cacheKey = `search_${query}_${limit}_${offset}`;

    // Try cache first
    if (this.cacheEnabled && !noCache) {
      const cached = await this.cache.get<RegistrySearchResponse>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    try {
      const response = await this.client.get<RegistrySearchResponse>(
        '/v0/servers',
        {
          params: {
            search: query,
            limit,
            offset,
          },
        }
      );

      const data = response.data;

      // Cache the result
      if (this.cacheEnabled && !noCache) {
        await this.cache.set(cacheKey, data, this.cacheTTL);
      }

      return data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * List all MCP servers in the registry
   */
  async list(
    limit: number = 10,
    offset: number = 0,
    noCache: boolean = false
  ): Promise<RegistrySearchResponse> {
    const cacheKey = `list_${limit}_${offset}`;

    // Try cache first
    if (this.cacheEnabled && !noCache) {
      const cached = await this.cache.get<RegistrySearchResponse>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    try {
      const response = await this.client.get<RegistrySearchResponse>(
        '/v0/servers',
        {
          params: {
            limit,
            offset,
          },
        }
      );

      const data = response.data;

      // Cache the result
      if (this.cacheEnabled && !noCache) {
        await this.cache.set(cacheKey, data, this.cacheTTL);
      }

      return data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get detailed information about a specific server
   */
  async getServer(
    serverId: string,
    noCache: boolean = false
  ): Promise<RegistryServer | null> {
    const cacheKey = `server_${serverId}`;

    // Try cache first
    if (this.cacheEnabled && !noCache) {
      const cached = await this.cache.get<RegistryServer>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    try {
      const response = await this.client.get<RegistryServer>(
        `/v0/servers/${serverId}`
      );

      const data = response.data;

      // Cache the result
      if (this.cacheEnabled && !noCache) {
        await this.cache.set(cacheKey, data, this.cacheTTL);
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      this.handleError(error);
    }
  }

  /**
   * Search for a server by name (fuzzy match)
   */
  async findServer(name: string): Promise<RegistryServer | null> {
    const results = await this.search(name, 50);

    if (results.servers.length === 0) {
      return null;
    }

    // Try exact match first (match against server name or package identifier)
    const exactMatch = results.servers.find((s) => {
      const serverName = s.server.name.toLowerCase();
      const packageId = s.server.packages?.[0]?.identifier?.toLowerCase();
      const searchName = name.toLowerCase();

      return serverName.includes(searchName) ||
             packageId === searchName ||
             serverName === searchName;
    });

    if (exactMatch) {
      return exactMatch;
    }

    // Return first result if no exact match
    return results.servers[0];
  }

  /**
   * Clear the cache
   */
  async clearCache(): Promise<void> {
    await this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<{ size: number; files: number }> {
    return await this.cache.getStats();
  }

  /**
   * Handle API errors
   */
  private handleError(error: unknown): never {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      if (axiosError.code === 'ECONNABORTED') {
        throw new Error(
          'Request timed out. Please check your internet connection.'
        );
      }

      if (axiosError.code === 'ENOTFOUND' || axiosError.code === 'EAI_AGAIN') {
        throw new Error(
          'Cannot reach the MCP registry. Please check your internet connection.'
        );
      }

      if (axiosError.response) {
        const status = axiosError.response.status;
        if (status === 404) {
          throw new Error('Server not found in registry');
        } else if (status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        } else if (status >= 500) {
          throw new Error(
            'MCP registry is temporarily unavailable. Please try again later.'
          );
        }
      }

      throw new Error(
        `Registry API error: ${axiosError.message}`
      );
    }

    throw new Error(
      `Unknown error: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
