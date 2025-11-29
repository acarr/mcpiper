/**
 * Cache manager for API responses
 * Implements file-based caching with LRU eviction
 */
import * as fs from 'fs/promises';
import * as path from 'path';
import { CacheEntry } from '../types';

export class CacheManager {
  private cacheDir: string;
  private maxEntries: number;

  constructor(cacheDir: string, maxEntries: number = 100) {
    this.cacheDir = cacheDir;
    this.maxEntries = maxEntries;
  }

  /**
   * Get a cached value if it exists and hasn't expired
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const cachePath = this.getCachePath(key);
      const data = await fs.readFile(cachePath, 'utf-8');
      const entry: CacheEntry<T> = JSON.parse(data);

      // Check if expired
      const now = Date.now();
      if (now - entry.timestamp > entry.ttl * 1000) {
        await this.delete(key);
        return null;
      }

      // Update access time for LRU
      await fs.utimes(cachePath, new Date(), new Date());

      return entry.data;
    } catch {
      return null;
    }
  }

  /**
   * Set a cached value with TTL
   */
  async set<T>(key: string, value: T, ttl: number): Promise<void> {
    const entry: CacheEntry<T> = {
      data: value,
      timestamp: Date.now(),
      ttl,
    };

    const cachePath = this.getCachePath(key);
    await fs.writeFile(cachePath, JSON.stringify(entry), 'utf-8');

    // Enforce max entries
    await this.enforceMaxEntries();
  }

  /**
   * Delete a cached entry
   */
  async delete(key: string): Promise<void> {
    try {
      const cachePath = this.getCachePath(key);
      await fs.unlink(cachePath);
    } catch {
      // Ignore if doesn't exist
    }
  }

  /**
   * Clear all cache entries
   */
  async clear(): Promise<void> {
    try {
      const files = await fs.readdir(this.cacheDir);
      await Promise.all(
        files
          .filter((f) => f.endsWith('.json'))
          .map((f) => fs.unlink(path.join(this.cacheDir, f)))
      );
    } catch {
      // Ignore errors
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{ size: number; files: number }> {
    try {
      const files = await fs.readdir(this.cacheDir);
      const cacheFiles = files.filter((f) => f.endsWith('.json'));

      let totalSize = 0;
      for (const file of cacheFiles) {
        const stats = await fs.stat(path.join(this.cacheDir, file));
        totalSize += stats.size;
      }

      return {
        size: totalSize,
        files: cacheFiles.length,
      };
    } catch {
      return { size: 0, files: 0 };
    }
  }

  /**
   * Enforce maximum number of cache entries using LRU
   */
  private async enforceMaxEntries(): Promise<void> {
    try {
      const files = await fs.readdir(this.cacheDir);
      const cacheFiles = files.filter((f) => f.endsWith('.json'));

      if (cacheFiles.length <= this.maxEntries) {
        return;
      }

      // Get file stats with access times
      const fileStats = await Promise.all(
        cacheFiles.map(async (file) => {
          const filePath = path.join(this.cacheDir, file);
          const stats = await fs.stat(filePath);
          return {
            path: filePath,
            atime: stats.atime.getTime(),
          };
        })
      );

      // Sort by access time (oldest first)
      fileStats.sort((a, b) => a.atime - b.atime);

      // Delete oldest entries
      const toDelete = fileStats.slice(
        0,
        fileStats.length - this.maxEntries
      );
      await Promise.all(toDelete.map((f) => fs.unlink(f.path)));
    } catch {
      // Ignore errors during cleanup
    }
  }

  /**
   * Get cache file path for a key
   */
  private getCachePath(key: string): string {
    // Create a safe filename from the key
    const safeKey = key.replace(/[^a-z0-9]/gi, '_');
    return path.join(this.cacheDir, `${safeKey}.json`);
  }
}
