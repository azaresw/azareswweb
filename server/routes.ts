import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { discordService } from "./services/discord";
import { monitoringService } from "./services/monitoring";
import bcrypt from "bcrypt";
import { insertBotSchema, insertContentSchema, insertSettingsSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Discord user data
  app.get("/api/discord/user", async (req, res) => {
    try {
      // Try to get from storage first
      let storedUser = await storage.getDiscordUser();
      
      // If not in storage or data is old (older than 1 hour), fetch from Discord
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      if (!storedUser || storedUser.lastUpdated < oneHourAgo) {
        // Get Discord user ID and token from environment variables (secure)
        const userId = process.env.DISCORD_USER_ID;
        const botToken = process.env.DISCORD_BOT_TOKEN;
        
        if (userId && botToken) {
          const discordUser = await discordService.getUser(userId, botToken);
          
          if (discordUser) {
            const userData = {
              id: discordUser.id,
              username: discordUser.username,
              displayName: discordUser.global_name || discordUser.username,
              avatar: discordService.getAvatarUrl(discordUser),
              status: 'online',
            };
            
            storedUser = await storage.updateDiscordUser(userData);
          }
        }
      }
      
      res.json(storedUser);
    } catch (error) {
      console.error('Error fetching Discord user:', error);
      res.status(500).json({ error: 'Failed to fetch Discord user data' });
    }
  });

  // Bot management
  app.get("/api/bots", async (req, res) => {
    try {
      const bots = await storage.getAllBots();
      res.json(bots);
    } catch (error) {
      console.error('Error fetching bots:', error);
      res.status(500).json({ error: 'Failed to fetch bots - check MongoDB connection' });
    }
  });

  app.post("/api/bots", async (req, res) => {
    try {
      const validatedData = insertBotSchema.parse(req.body);
      const bot = await storage.createBot(validatedData);
      
      // Start monitoring if URL provided
      if (bot && validatedData.monitoringUrl) {
        await monitoringService.updateBotMonitoring(bot.id, validatedData.monitoringUrl);
      }
      
      res.status(201).json(bot);
    } catch (error) {
      console.error('Error creating bot:', error);
      if (error.message && error.message.includes('buffering timed out')) {
        res.status(500).json({ error: 'Database connection timeout - check MongoDB connection' });
      } else {
        res.status(400).json({ error: 'Failed to create bot' });
      }
    }
  });

  app.put("/api/bots/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertBotSchema.partial().parse(req.body);
      const bot = await storage.updateBot(id, validatedData);
      
      if (!bot) {
        return res.status(404).json({ error: 'Bot not found' });
      }

      // Update monitoring if URL changed
      if ('monitoringUrl' in validatedData) {
        await monitoringService.updateBotMonitoring(id, validatedData.monitoringUrl);
      }
      
      res.json(bot);
    } catch (error) {
      res.status(400).json({ error: 'Invalid bot data' });
    }
  });

  app.delete("/api/bots/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteBot(id);
      
      if (!success) {
        return res.status(404).json({ error: 'Bot not found' });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete bot' });
    }
  });

  // Content management
  app.get("/api/content", async (req, res) => {
    try {
      const content = await storage.getAllContent();
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch content' });
    }
  });

  app.get("/api/content/:section", async (req, res) => {
    try {
      const { section } = req.params;
      const content = await storage.getContent(section);
      
      if (!content) {
        return res.status(404).json({ error: 'Content not found' });
      }
      
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch content' });
    }
  });

  app.put("/api/content/:section", async (req, res) => {
    try {
      const { section } = req.params;
      const { content } = req.body;
      
      if (!content || typeof content !== 'string') {
        return res.status(400).json({ error: 'Content is required' });
      }
      
      const updatedContent = await storage.updateContent(section, content);
      res.json(updatedContent);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update content' });
    }
  });

  // Admin authentication
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { password } = req.body;
      
      // In production, this should be a properly hashed password stored securely
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
      
      if (password === adminPassword) {
        // In production, return a JWT token
        res.json({ success: true, token: 'admin-token' });
      } else {
        res.status(401).json({ error: 'Invalid password' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Authentication error' });
    }
  });

  // Settings management (for non-sensitive settings only)
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSettings();
      // Filter out sensitive settings that are now managed via environment variables
      const publicSettings = settings.filter(s => !['discord_bot_token', 'discord_user_id'].includes(s.key));
      res.json(publicSettings);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch settings' });
    }
  });

  app.put("/api/settings/:key", async (req, res) => {
    try {
      const { key } = req.params;
      const { value } = req.body;
      
      // Prevent updating sensitive settings via API
      if (['discord_bot_token', 'discord_user_id'].includes(key)) {
        return res.status(403).json({ error: 'This setting is managed via environment variables for security' });
      }
      
      if (!value || typeof value !== 'string') {
        return res.status(400).json({ error: 'Value is required' });
      }
      
      const setting = await storage.setSetting(key, value);
      res.json(setting);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update setting' });
    }
  });

  // Bot statistics (real data from actual bots)
  app.get("/api/stats", async (req, res) => {
    try {
      const bots = await storage.getAllBots();
      const totalServers = bots.reduce((sum, bot) => sum + bot.serverCount, 0);
      
      const monitoredBots = bots.filter(bot => bot.monitoringUrl);
      const averageUptime = monitoredBots.length > 0 
        ? monitoredBots.reduce((sum, bot) => sum + (bot.uptime || 0), 0) / monitoredBots.length
        : 0;

      const stats = {
        totalServers,
        totalUsers: totalServers * 100, // Conservative estimate of users per server
        commandsToday: 0, // Will be populated when real bot APIs are connected
        uptime: "0%", // Individual bot uptime (not used in overview)
        averageUptime: `${averageUptime.toFixed(1)}%`,
        responseTime: "0ms", // Will be populated when real monitoring is connected
        apiCalls: 0, // Will be populated when real bot APIs are connected
        errorRate: "0%", // Will be populated when real monitoring is connected
        activeBots: bots.filter(bot => bot.status === 'online').length,
        totalBots: bots.length,
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
