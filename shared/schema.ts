import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// AI Model Types
export type AIModelType = "text-chat" | "image-generation" | "code-helper" | "graphic-design" | "code-solver";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Chats table
export const chats = pgTable("chats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  modelType: text("model_type").notNull(), // text-chat, image-generation, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Messages table
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chatId: varchar("chat_id").notNull().references(() => chats.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // "user" or "assistant"
  content: text("content").notNull(),
  metadata: jsonb("metadata"), // For storing image URLs, code snippets, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
});

export const insertChatSchema = createInsertSchema(chats).pick({
  name: true,
  modelType: true,
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  chatId: true,
  role: true,
  content: true,
  metadata: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertChat = z.infer<typeof insertChatSchema>;
export type Chat = typeof chats.$inferSelect;

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Extended types with relations
export type ChatWithMessages = Chat & {
  messages: Message[];
};

// Model configuration
export const AI_MODELS = {
  "text-chat": {
    id: "text-chat",
    name: "Chat Assistant",
    description: "General purpose AI chat for questions, ideas, and conversations",
    icon: "MessageSquare",
    color: "hsl(221 83% 53%)",
  },
  "image-generation": {
    id: "image-generation",
    name: "Image Generator",
    description: "Create stunning images from text descriptions",
    icon: "Image",
    color: "hsl(262 83% 58%)",
  },
  "code-helper": {
    id: "code-helper",
    name: "Code Assistant",
    description: "Get help with coding, debugging, and software development",
    icon: "Code",
    color: "hsl(199 89% 48%)",
  },
  "graphic-design": {
    id: "graphic-design",
    name: "Graphic Designer",
    description: "Design-focused image generation with creative suggestions",
    icon: "Palette",
    color: "hsl(291 64% 42%)",
  },
  "code-solver": {
    id: "code-solver",
    name: "Code Error Solver",
    description: "Analyze and fix code errors with detailed explanations",
    icon: "Bug",
    color: "hsl(142 76% 36%)",
  },
} as const;
