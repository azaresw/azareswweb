import { type User, type InsertUser, type DiscordBot, type InsertBot, type SiteContent, type InsertContent, type DiscordUser, type InsertDiscordUser, type Settings, type InsertSettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Discord Bots
  getAllBots(): Promise<DiscordBot[]>;
  getBot(id: string): Promise<DiscordBot | undefined>;
  createBot(bot: InsertBot): Promise<DiscordBot>;
  updateBot(id: string, bot: Partial<InsertBot>): Promise<DiscordBot | undefined>;
  deleteBot(id: string): Promise<boolean>;
  updateBotStatus(id: string, status: 'online' | 'offline'): Promise<void>;

  // Site Content
  getContent(section: string): Promise<SiteContent | undefined>;
  getAllContent(): Promise<SiteContent[]>;
  updateContent(section: string, content: string): Promise<SiteContent>;

  // Discord User
  getDiscordUser(): Promise<DiscordUser | undefined>;
  updateDiscordUser(user: InsertDiscordUser): Promise<DiscordUser>;

  // Settings
  getSetting(key: string): Promise<Settings | undefined>;
  setSetting(key: string, value: string): Promise<Settings>;
  getAllSettings(): Promise<Settings[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private bots: Map<string, DiscordBot>;
  private content: Map<string, SiteContent>;
  private discordUser: DiscordUser | undefined;
  private settings: Map<string, Settings>;

  constructor() {
    this.users = new Map();
    this.bots = new Map();
    this.content = new Map();
    this.settings = new Map();

    // Initialize with default content
    this.initializeDefaultContent();
    this.initializeDefaultBots();
    this.initializeDefaultSettings();
  }

  private initializeDefaultContent() {
    const defaultContent = [
      {
        id: randomUUID(),
        section: "about",
        content: "I'm a passionate Discord bot developer specializing in creating powerful, scalable, and user-friendly bots that enhance server communities. With expertise in modern JavaScript frameworks and Discord.js, I build innovative solutions that bring automation and fun to Discord servers worldwide.",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        section: "contact",
        content: "Ready to bring your Discord server to the next level? Let's discuss your custom bot requirements and create something amazing together.",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        section: "email",
        content: "contact@azaresw.dev",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        section: "github_username",
        content: "azaresw",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        section: "discord_username",
        content: "azaresw",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        section: "website_title",
        content: "AZARESW",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        section: "hero_subtitle",
        content: "Discord Bot Developer",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        section: "contact_availability",
        content: "Available worldwide",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        section: "contact_response_time",
        content: "Usually responds within 24 hours",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        section: "footer_text",
        content: "I'm always excited to work on innovative Discord bot projects and collaborate with passionate communities. Let's create something extraordinary together!",
        updatedAt: new Date(),
      }
    ];

    defaultContent.forEach(content => {
      this.content.set(content.section, content);
    });
  }

  private initializeDefaultBots() {
    // Initialize with empty bots array - will be populated when you create real bots
    // Bots will be added through the admin panel
  }

  private initializeDefaultSettings() {
    const defaultSettings = [
      {
        id: randomUUID(),
        key: "discord_bot_token",
        value: "",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        key: "discord_user_id",
        value: "937469219363250176",
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        key: "monitoring_urls",
        value: "",
        updatedAt: new Date(),
      }
    ];

    defaultSettings.forEach(setting => {
      this.settings.set(setting.key, setting);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllBots(): Promise<DiscordBot[]> {
    return Array.from(this.bots.values()).filter(bot => bot.isActive);
  }

  async getBot(id: string): Promise<DiscordBot | undefined> {
    return this.bots.get(id);
  }

  async createBot(insertBot: InsertBot): Promise<DiscordBot> {
    const id = randomUUID();
    const bot: DiscordBot = {
      ...insertBot,
      id,
      createdAt: new Date(),
      status: 'offline',
      lastPing: new Date(),
      uptime: 0,
    };
    this.bots.set(id, bot);
    return bot;
  }

  async updateBot(id: string, updateData: Partial<InsertBot>): Promise<DiscordBot | undefined> {
    const existingBot = this.bots.get(id);
    if (!existingBot) {
      return undefined;
    }

    const updatedBot: DiscordBot = {
      ...existingBot,
      ...updateData,
    };
    this.bots.set(id, updatedBot);
    return updatedBot;
  }

  async deleteBot(id: string): Promise<boolean> {
    const bot = this.bots.get(id);
    if (!bot) {
      return false;
    }

    const updatedBot: DiscordBot = {
      ...bot,
      isActive: false,
    };
    this.bots.set(id, updatedBot);
    return true;
  }

  async updateBotStatus(id: string, status: 'online' | 'offline'): Promise<void> {
    const bot = this.bots.get(id);
    if (!bot) return;

    const now = new Date();

    // Calculate uptime
    let uptime = bot.uptime || 0;
    if (bot.lastPing) {
      const timeDiff = now.getTime() - bot.lastPing.getTime();
      const hoursElapsed = timeDiff / (1000 * 60 * 60);

      if (bot.status === 'online') {
        uptime = ((uptime * 100) + hoursElapsed) / (100 + hoursElapsed) * 100;
      } else {
        uptime = (uptime * 100) / (100 + hoursElapsed) * 100;
      }
    }

    const updatedBot: DiscordBot = {
      ...bot,
      status,
      uptime: Math.max(0, Math.min(100, uptime)),
      lastPing: now,
    };
    this.bots.set(id, updatedBot);
  }

  async getContent(section: string): Promise<SiteContent | undefined> {
    return this.content.get(section);
  }

  async getAllContent(): Promise<SiteContent[]> {
    return Array.from(this.content.values());
  }

  async updateContent(section: string, contentText: string): Promise<SiteContent> {
    const existing = this.content.get(section);
    const content: SiteContent = {
      id: existing?.id || randomUUID(),
      section,
      content: contentText,
      updatedAt: new Date(),
    };
    this.content.set(section, content);
    return content;
  }

  async getDiscordUser(): Promise<DiscordUser | undefined> {
    return this.discordUser;
  }

  async updateDiscordUser(user: InsertDiscordUser): Promise<DiscordUser> {
    const discordUser: DiscordUser = {
      ...user,
      lastUpdated: new Date(),
    };
    this.discordUser = discordUser;
    return discordUser;
  }

  async getSetting(key: string): Promise<Settings | undefined> {
    return this.settings.get(key);
  }

  async setSetting(key: string, value: string): Promise<Settings> {
    const existing = this.settings.get(key);
    const setting: Settings = {
      id: existing?.id || randomUUID(),
      key,
      value,
      updatedAt: new Date(),
    };
    this.settings.set(key, setting);
    return setting;
  }

  async getAllSettings(): Promise<Settings[]> {
    return Array.from(this.settings.values());
  }
}

export const storage = new MemStorage();