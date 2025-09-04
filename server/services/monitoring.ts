
import { storage } from "../storage";

export class MonitoringService {
  private intervals = new Map<string, NodeJS.Timeout>();

  async startMonitoring() {
    const bots = await storage.getAllBots();
    
    for (const bot of bots) {
      if (bot.monitoringUrl) {
        this.monitorBot(bot.id, bot.monitoringUrl);
      }
    }
  }

  private monitorBot(botId: string, url: string) {
    // Clear existing interval if any
    if (this.intervals.has(botId)) {
      clearInterval(this.intervals.get(botId)!);
    }

    // Monitor every 30 seconds
    const interval = setInterval(async () => {
      await this.pingBot(botId, url);
    }, 30000);

    this.intervals.set(botId, interval);
  }

  private async pingBot(botId: string, url: string) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      // Try HEAD request first
      let response;
      try {
        response = await fetch(url, {
          method: 'HEAD',
          signal: controller.signal,
        });
      } catch (headError) {
        // If HEAD fails, try GET request (some servers don't support HEAD)
        response = await fetch(url, {
          method: 'GET',
          signal: controller.signal,
        });
      }

      clearTimeout(timeoutId);

      const isOnline = response.ok;
      console.log(`[Monitor] Bot ${botId}: ${url} -> ${response.status} (${isOnline ? 'online' : 'offline'})`);
      
      await storage.updateBotStatus(botId, isOnline ? 'online' : 'offline');
      
      // Update uptime tracking
      const bot = await storage.getBot(botId);
      if (bot) {
        const currentUptime = bot.uptime || 0;
        const newUptime = isOnline ? Math.min(100, currentUptime + 0.5) : Math.max(0, currentUptime - 2);
        await storage.updateBotUptime(botId, newUptime);
      }
      
    } catch (error) {
      console.log(`[Monitor] Bot ${botId}: ${url} -> ERROR (${error.message})`);
      await storage.updateBotStatus(botId, 'offline');
      
      // Update uptime tracking for offline
      const bot = await storage.getBot(botId);
      if (bot) {
        const currentUptime = bot.uptime || 0;
        const newUptime = Math.max(0, currentUptime - 2);
        await storage.updateBotUptime(botId, newUptime);
      }
    }
  }

  async updateBotMonitoring(botId: string, monitoringUrl?: string) {
    // Clear existing monitoring
    if (this.intervals.has(botId)) {
      clearInterval(this.intervals.get(botId)!);
      this.intervals.delete(botId);
    }

    // Start new monitoring if URL provided
    if (monitoringUrl) {
      this.monitorBot(botId, monitoringUrl);
    }
  }

  stopAllMonitoring() {
    for (const interval of this.intervals.values()) {
      clearInterval(interval);
    }
    this.intervals.clear();
  }
}

export const monitoringService = new MonitoringService();
