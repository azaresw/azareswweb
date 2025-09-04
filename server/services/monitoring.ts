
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
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      const response = await fetch(url, {
        method: 'HEAD',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const isOnline = response.ok;
      await storage.updateBotStatus(botId, isOnline ? 'online' : 'offline');
      
    } catch (error) {
      await storage.updateBotStatus(botId, 'offline');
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
