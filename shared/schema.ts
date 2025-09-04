import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const discordBots = pgTable("discord_bots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  status: text("status").notNull().default("online"), // online, offline, beta
  serverCount: integer("server_count").notNull().default(0),
  category: text("category").notNull(), // moderation, music, gaming, utility, etc.
  inviteUrl: text("invite_url"),
  websiteUrl: text("website_url"),
  createdAt: timestamp("created_at").defaultNow(),
  isActive: boolean("is_active").notNull().default(true),
});

export const siteContent = pgTable("site_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  section: text("section").notNull().unique(), // about, contact, etc.
  content: text("content").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const discordUser = pgTable("discord_user", {
  id: varchar("id").primaryKey(),
  username: text("username").notNull(),
  displayName: text("display_name"),
  avatar: text("avatar"),
  status: text("status").default("online"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBotSchema = createInsertSchema(discordBots).omit({
  id: true,
  createdAt: true,
});

export const insertContentSchema = createInsertSchema(siteContent).omit({
  id: true,
  updatedAt: true,
});

export const insertDiscordUserSchema = createInsertSchema(discordUser).omit({
  lastUpdated: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type DiscordBot = typeof discordBots.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;
export type SiteContent = typeof siteContent.$inferSelect;
export type InsertContent = z.infer<typeof insertContentSchema>;
export type DiscordUser = typeof discordUser.$inferSelect;
export type InsertDiscordUser = z.infer<typeof insertDiscordUserSchema>;
export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
