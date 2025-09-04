import { type User, type InsertUser, type DiscordBot, type InsertBot, type SiteContent, type InsertContent, type DiscordUser, type InsertDiscordUser, type Settings, type InsertSettings } from "@shared/schema";
import { randomUUID } from "crypto";
import { Pool } from 'pg'; // Assuming you have 'pg' installed

// Configure your PostgreSQL connection
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'discord_bot_manager',
  password: process.env.DB_PASSWORD || 'password',
  port: parseInt(process.env.DB_PORT || '5432', 10),
});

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

export class PostgreSQLStorage implements IStorage {

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    return result.rows[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const newUser: User = { ...insertUser, id };
    await pool.query(
      'INSERT INTO users (id, username, email, password_hash, discord_id) VALUES ($1, $2, $3, $4, $5)',
      [newUser.id, newUser.username, newUser.email, newUser.password_hash, newUser.discord_id]
    );
    return newUser;
  }

  // Discord Bots
  async getAllBots(): Promise<DiscordBot[]> {
    const result = await pool.query('SELECT * FROM discord_bots WHERE is_active = TRUE');
    return result.rows;
  }

  async getBot(id: string): Promise<DiscordBot | undefined> {
    const result = await pool.query('SELECT * FROM discord_bots WHERE id = $1', [id]);
    return result.rows[0];
  }

  async createBot(insertBot: InsertBot): Promise<DiscordBot> {
    const id = randomUUID();
    const newBot: DiscordBot = {
      ...insertBot,
      id,
      createdAt: new Date(),
      status: 'offline',
      lastPing: new Date(),
      uptime: 0,
      isActive: true, // Default to active
    };
    await pool.query(
      'INSERT INTO discord_bots (id, name, description, token, prefix, status, created_at, last_ping, uptime, is_active) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)',
      [newBot.id, newBot.name, newBot.description, newBot.token, newBot.prefix, newBot.status, newBot.createdAt, newBot.lastPing, newBot.uptime, newBot.isActive]
    );
    return newBot;
  }

  async updateBot(id: string, updateData: Partial<InsertBot>): Promise<DiscordBot | undefined> {
    const bot = await this.getBot(id);
    if (!bot) {
      return undefined;
    }

    const updatedBot: DiscordBot = { ...bot, ...updateData };

    await pool.query(
      'UPDATE discord_bots SET name = $1, description = $2, token = $3, prefix = $4, status = $5, last_ping = $6, uptime = $7, is_active = $8 WHERE id = $9',
      [updatedBot.name, updatedBot.description, updatedBot.token, updatedBot.prefix, updatedBot.status, updatedBot.lastPing, updatedBot.uptime, updatedBot.isActive, id]
    );
    return updatedBot;
  }

  async deleteBot(id: string): Promise<boolean> {
    const result = await pool.query('UPDATE discord_bots SET is_active = FALSE WHERE id = $1', [id]);
    return result.rowCount > 0;
  }

  async updateBotStatus(id: string, status: 'online' | 'offline'): Promise<void> {
    const bot = await this.getBot(id);
    if (!bot) return;

    const now = new Date();
    let uptime = bot.uptime || 0;

    if (bot.lastPing) {
      const timeDiff = now.getTime() - bot.lastPing.getTime();
      const hoursElapsed = timeDiff / (1000 * 60 * 60);

      if (bot.status === 'online') {
        uptime += hoursElapsed;
      } else {
        // If it was offline, the uptime doesn't increase, but the total duration of being online
        // might be affected by this new interval. This calculation needs careful consideration
        // based on how uptime is precisely defined (e.g., percentage of last X hours vs. total).
        // For simplicity here, we'll just update lastPing and status.
      }
    }

    await pool.query(
      'UPDATE discord_bots SET status = $1, last_ping = $2, uptime = $3 WHERE id = $4',
      [status, now, Math.max(0, uptime), id]
    );
  }


  // Site Content
  async getContent(section: string): Promise<SiteContent | undefined> {
    const result = await pool.query('SELECT * FROM site_content WHERE section = $1', [section]);
    return result.rows[0];
  }

  async getAllContent(): Promise<SiteContent[]> {
    const result = await pool.query('SELECT * FROM site_content');
    return result.rows;
  }

  async updateContent(section: string, contentText: string): Promise<SiteContent> {
    const existingContent = await this.getContent(section);

    if (existingContent) {
      await pool.query(
        'UPDATE site_content SET content = $1, updated_at = $2 WHERE id = $3',
        [contentText, new Date(), existingContent.id]
      );
      return { ...existingContent, content: contentText, updatedAt: new Date() };
    } else {
      const id = randomUUID();
      const newContent: SiteContent = {
        id,
        section,
        content: contentText,
        updatedAt: new Date(),
      };
      await pool.query(
        'INSERT INTO site_content (id, section, content, updated_at) VALUES ($1, $2, $3, $4)',
        [id, section, contentText, new Date()]
      );
      return newContent;
    }
  }

  // Discord User
  async getDiscordUser(): Promise<DiscordUser | undefined> {
    const result = await pool.query('SELECT * FROM discord_users LIMIT 1'); // Assuming only one discord user record
    return result.rows[0];
  }

  async updateDiscordUser(user: InsertDiscordUser): Promise<DiscordUser> {
    const existingUser = await this.getDiscordUser();

    if (existingUser) {
      await pool.query(
        'UPDATE discord_users SET id = $1, username = $2, discriminator = $3, avatar = $4, last_updated = $5 WHERE id = $6',
        [user.id, user.username, user.discriminator, user.avatar, new Date(), existingUser.id]
      );
      return { ...user, lastUpdated: new Date() };
    } else {
      const discordUser: DiscordUser = {
        ...user,
        lastUpdated: new Date(),
      };
      await pool.query(
        'INSERT INTO discord_users (id, username, discriminator, avatar, last_updated) VALUES ($1, $2, $3, $4, $5)',
        [user.id, user.username, user.discriminator, user.avatar, new Date()]
      );
      return discordUser;
    }
  }

  // Settings
  async getSetting(key: string): Promise<Settings | undefined> {
    const result = await pool.query('SELECT * FROM settings WHERE key = $1', [key]);
    return result.rows[0];
  }

  async setSetting(key: string, value: string): Promise<Settings> {
    const existingSetting = await this.getSetting(key);

    if (existingSetting) {
      await pool.query(
        'UPDATE settings SET value = $1, updated_at = $2 WHERE id = $3',
        [value, new Date(), existingSetting.id]
      );
      return { ...existingSetting, value, updatedAt: new Date() };
    } else {
      const id = randomUUID();
      const newSetting: Settings = {
        id,
        key,
        value,
        updatedAt: new Date(),
      };
      await pool.query(
        'INSERT INTO settings (id, key, value, updated_at) VALUES ($1, $2, $3, $4)',
        [id, key, value, new Date()]
      );
      return newSetting;
    }
  }

  async getAllSettings(): Promise<Settings[]> {
    const result = await pool.query('SELECT * FROM settings');
    return result.rows;
  }
}

export const storage = new PostgreSQLStorage();