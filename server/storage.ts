import { type User, type InsertUser, type DiscordBot, type InsertBot, type SiteContent, type InsertContent, type DiscordUser, type InsertDiscordUser } from "@shared/schema";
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

  // Site Content
  getContent(section: string): Promise<SiteContent | undefined>;
  getAllContent(): Promise<SiteContent[]>;
  updateContent(section: string, content: string): Promise<SiteContent>;

  // Discord User
  getDiscordUser(): Promise<DiscordUser | undefined>;
  updateDiscordUser(user: InsertDiscordUser): Promise<DiscordUser>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private bots: Map<string, DiscordBot>;
  private content: Map<string, SiteContent>;
  private discordUser: DiscordUser | undefined;

  constructor() {
    this.users = new Map();
    this.bots = new Map();
    this.content = new Map();
    
    // Initialize with default content
    this.initializeDefaultContent();
    this.initializeDefaultBots();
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
      }
    ];

    defaultContent.forEach(content => {
      this.content.set(content.section, content);
    });
  }

  private initializeDefaultBots() {
    const defaultBots = [
      {
        id: randomUUID(),
        name: "ModGuard Pro",
        description: "Advanced moderation bot with AI-powered content filtering, automatic warnings, and comprehensive logging system.",
        icon: "fas fa-shield-alt",
        status: "online",
        serverCount: 847,
        category: "moderation",
        inviteUrl: "https://discord.com/api/oauth2/authorize?client_id=123456789",
        websiteUrl: null,
        createdAt: new Date(),
        isActive: true,
      },
      {
        id: randomUUID(),
        name: "TuneSync",
        description: "High-quality music bot supporting multiple platforms with queue management, playlists, and audio effects.",
        icon: "fas fa-music",
        status: "online",
        serverCount: 1234,
        category: "music",
        inviteUrl: "https://discord.com/api/oauth2/authorize?client_id=123456790",
        websiteUrl: null,
        createdAt: new Date(),
        isActive: true,
      },
      {
        id: randomUUID(),
        name: "GameHub",
        description: "Gaming community bot with tournaments, leaderboards, game stats tracking, and LFG (Looking for Group) features.",
        icon: "fas fa-gamepad",
        status: "online",
        serverCount: 623,
        category: "gaming",
        inviteUrl: "https://discord.com/api/oauth2/authorize?client_id=123456791",
        websiteUrl: null,
        createdAt: new Date(),
        isActive: true,
      },
      {
        id: randomUUID(),
        name: "CryptoTracker",
        description: "Real-time cryptocurrency price tracking with portfolio management, alerts, and market analysis features.",
        icon: "fas fa-dollar-sign",
        status: "online",
        serverCount: 412,
        category: "utility",
        inviteUrl: "https://discord.com/api/oauth2/authorize?client_id=123456792",
        websiteUrl: null,
        createdAt: new Date(),
        isActive: true,
      },
      {
        id: randomUUID(),
        name: "EventPro",
        description: "Event management bot with scheduling, reminders, RSVP tracking, and automated announcements.",
        icon: "fas fa-calendar-alt",
        status: "online",
        serverCount: 956,
        category: "utility",
        inviteUrl: "https://discord.com/api/oauth2/authorize?client_id=123456793",
        websiteUrl: null,
        createdAt: new Date(),
        isActive: true,
      },
      {
        id: randomUUID(),
        name: "AI Assistant",
        description: "AI-powered assistant bot with natural language processing, image generation, and intelligent responses.",
        icon: "fas fa-brain",
        status: "beta",
        serverCount: 89,
        category: "ai",
        inviteUrl: "https://discord.com/api/oauth2/authorize?client_id=123456794",
        websiteUrl: null,
        createdAt: new Date(),
        isActive: true,
      },
    ];

    defaultBots.forEach(bot => {
      this.bots.set(bot.id, bot);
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
}

export const storage = new MemStorage();
