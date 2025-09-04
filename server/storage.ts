import { type User, type InsertUser, type DiscordBot, type InsertBot, type SiteContent, type InsertContent, type DiscordUser, type InsertDiscordUser, type Settings, type InsertSettings } from "@shared/schema";
import mongoose from 'mongoose';

// MongoDB connection
const connectDB = async () => {
  try {
    if (mongoose.connection.readyState === 0) {
      const mongoUri = process.env.MONGODB_URI;
      console.log('Attempting to connect to MongoDB...');
      console.log('MongoDB URI exists:', !!mongoUri);

      if (!mongoUri) {
        console.error('MONGODB_URI environment variable is not set!');
        return;
      }

      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
        connectTimeoutMS: 10000, // How long connection attempt takes
      });
      console.log('MongoDB connected successfully');
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.log('Make sure your MONGODB_URI is correct and the database is accessible');
  }
};

// Initialize connection
connectDB();

// Mongoose Schemas
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: String,
  password_hash: String,
  discord_id: String,
});

const discordBotSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  icon: String,
  status: { type: String, default: "offline" },
  serverCount: { type: Number, default: 0 },
  category: { type: String, required: true },
  inviteUrl: String,
  websiteUrl: String,
  monitoringUrl: String,
  uptime: { type: Number, default: 0 },
  lastPing: Date,
  createdAt: { type: Date, default: Date.now },
});

const siteContentSchema = new mongoose.Schema({
  section: { type: String, required: true, unique: true },
  content: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
});

const discordUserSchema = new mongoose.Schema({
  id: { type: String, required: true },
  username: { type: String, required: true },
  displayName: String,
  avatar: String,
  status: { type: String, default: "online" },
  lastUpdated: { type: Date, default: Date.now },
});

const settingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
});

// Models
const UserModel = mongoose.model('User', userSchema);
const DiscordBotModel = mongoose.model('DiscordBot', discordBotSchema);
const SiteContentModel = mongoose.model('SiteContent', siteContentSchema);
const DiscordUserModel = mongoose.model('DiscordUser', discordUserSchema);
const SettingsModel = mongoose.model('Settings', settingsSchema);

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
  updateBotUptime(id: string, uptime: number): Promise<void>;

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

export class MongoStorage implements IStorage {

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const user = await UserModel.findById(id);
    return user ? { ...user.toObject(), id: user._id.toString() } : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const user = await UserModel.findOne({ username });
    return user ? { ...user.toObject(), id: user._id.toString() } : undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const newUser = new UserModel(insertUser);
    const savedUser = await newUser.save();
    return { ...savedUser.toObject(), id: savedUser._id.toString() };
  }

  // Discord Bots
  async getAllBots(): Promise<DiscordBot[]> {
    const bots = await DiscordBotModel.find();
    return bots.map(bot => ({ ...bot.toObject(), id: bot._id.toString() }));
  }

  async getBot(id: string): Promise<DiscordBot | undefined> {
    const bot = await DiscordBotModel.findById(id);
    return bot ? { ...bot.toObject(), id: bot._id.toString() } : undefined;
  }

  async createBot(insertBot: InsertBot): Promise<DiscordBot> {
    const newBot = new DiscordBotModel({
      ...insertBot,
      status: 'offline',
      lastPing: new Date(),
      uptime: 0,
    });
    const savedBot = await newBot.save();
    return { ...savedBot.toObject(), id: savedBot._id.toString() };
  }

  async updateBot(id: string, updateData: Partial<InsertBot>): Promise<DiscordBot | undefined> {
    const updatedBot = await DiscordBotModel.findByIdAndUpdate(id, updateData, { new: true });
    return updatedBot ? { ...updatedBot.toObject(), id: updatedBot._id.toString() } : undefined;
  }

  async deleteBot(id: string): Promise<boolean> {
    const result = await DiscordBotModel.findByIdAndDelete(id);
    return !!result;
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
      }
    }

    await DiscordBotModel.findByIdAndUpdate(id, {
      status,
      lastPing: now,
      uptime: Math.max(0, uptime)
    });
  }

  async updateBotUptime(id: string, uptime: number): Promise<void> {
    await connectDB();
    await DiscordBotModel.findByIdAndUpdate(id, { uptime });
  }


  // Site Content
  async getContent(section: string): Promise<SiteContent | undefined> {
    const content = await SiteContentModel.findOne({ section });
    return content ? { ...content.toObject(), id: content._id.toString() } : undefined;
  }

  async getAllContent(): Promise<SiteContent[]> {
    const content = await SiteContentModel.find();
    return content.map(c => ({ ...c.toObject(), id: c._id.toString() }));
  }

  async updateContent(section: string, contentText: string): Promise<SiteContent> {
    const updatedContent = await SiteContentModel.findOneAndUpdate(
      { section },
      { content: contentText, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    return { ...updatedContent.toObject(), id: updatedContent._id.toString() };
  }

  // Discord User
  async getDiscordUser(): Promise<DiscordUser | undefined> {
    const user = await DiscordUserModel.findOne();
    return user ? { ...user.toObject() } : undefined;
  }

  async updateDiscordUser(user: InsertDiscordUser): Promise<DiscordUser> {
    const updatedUser = await DiscordUserModel.findOneAndUpdate(
      {},
      { ...user, lastUpdated: new Date() },
      { new: true, upsert: true }
    );
    return { ...updatedUser.toObject() };
  }

  // Settings
  async getSetting(key: string): Promise<Settings | undefined> {
    const setting = await SettingsModel.findOne({ key });
    return setting ? { ...setting.toObject(), id: setting._id.toString() } : undefined;
  }

  async setSetting(key: string, value: string): Promise<Settings> {
    const setting = await SettingsModel.findOneAndUpdate(
      { key },
      { value, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    return { ...setting.toObject(), id: setting._id.toString() };
  }

  async getAllSettings(): Promise<Settings[]> {
    const settings = await SettingsModel.find();
    return settings.map(s => ({ ...s.toObject(), id: s._id.toString() }));
  }
}

export const storage = new MongoStorage();