import {
  type User,
  type InsertUser,
  type Chat,
  type InsertChat,
  type Message,
  type InsertMessage,
  type ChatWithMessages,
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  verifyPassword(userId: string, password: string): Promise<boolean>;

  // Chat operations
  createChat(userId: string, chat: InsertChat): Promise<Chat>;
  getUserChats(userId: string): Promise<Chat[]>;
  getChat(chatId: string): Promise<Chat | undefined>;
  getChatWithMessages(chatId: string): Promise<ChatWithMessages | undefined>;
  updateChat(chatId: string, data: Partial<Chat>): Promise<Chat | undefined>;
  deleteChat(chatId: string): Promise<boolean>;

  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getChatMessages(chatId: string): Promise<Message[]>;
  deleteMessage(messageId: string): Promise<boolean>;

  // Search
  searchUserChats(userId: string, query: string): Promise<Chat[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User & { password: string }>;
  private chats: Map<string, Chat>;
  private messages: Map<string, Message>;

  constructor() {
    this.users = new Map();
    this.chats = new Map();
    this.messages = new Map();
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const user = Array.from(this.users.values()).find(
      (u) => u.username === username
    );
    if (!user) return undefined;
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const user = Array.from(this.users.values()).find((u) => u.email === email);
    if (!user) return undefined;
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user = {
      id,
      username: insertUser.username,
      email: insertUser.email,
      password: hashedPassword,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword as User;
  }

  async verifyPassword(userId: string, password: string): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user) return false;
    return bcrypt.compare(password, user.password);
  }

  // Chat operations
  async createChat(userId: string, insertChat: InsertChat): Promise<Chat> {
    const id = randomUUID();
    const now = new Date();
    const chat: Chat = {
      id,
      userId,
      name: insertChat.name,
      modelType: insertChat.modelType,
      createdAt: now,
      updatedAt: now,
    };
    this.chats.set(id, chat);
    return chat;
  }

  async getUserChats(userId: string): Promise<Chat[]> {
    return Array.from(this.chats.values())
      .filter((chat) => chat.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async getChat(chatId: string): Promise<Chat | undefined> {
    return this.chats.get(chatId);
  }

  async getChatWithMessages(
    chatId: string
  ): Promise<ChatWithMessages | undefined> {
    const chat = this.chats.get(chatId);
    if (!chat) return undefined;

    const messages = await this.getChatMessages(chatId);
    return { ...chat, messages };
  }

  async updateChat(
    chatId: string,
    data: Partial<Chat>
  ): Promise<Chat | undefined> {
    const chat = this.chats.get(chatId);
    if (!chat) return undefined;

    const updatedChat = {
      ...chat,
      ...data,
      updatedAt: new Date(),
    };
    this.chats.set(chatId, updatedChat);
    return updatedChat;
  }

  async deleteChat(chatId: string): Promise<boolean> {
    // Delete all messages first
    const messages = Array.from(this.messages.values()).filter(
      (msg) => msg.chatId === chatId
    );
    messages.forEach((msg) => this.messages.delete(msg.id));

    return this.chats.delete(chatId);
  }

  // Message operations
  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      id,
      chatId: insertMessage.chatId,
      role: insertMessage.role,
      content: insertMessage.content,
      metadata: insertMessage.metadata || null,
      createdAt: new Date(),
    };
    this.messages.set(id, message);

    // Update chat's updatedAt timestamp
    const chat = this.chats.get(insertMessage.chatId);
    if (chat) {
      this.chats.set(chat.id, { ...chat, updatedAt: new Date() });
    }

    return message;
  }

  async getChatMessages(chatId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((msg) => msg.chatId === chatId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async deleteMessage(messageId: string): Promise<boolean> {
    return this.messages.delete(messageId);
  }

  // Search
  async searchUserChats(userId: string, query: string): Promise<Chat[]> {
    const userChats = await this.getUserChats(userId);
    const lowerQuery = query.toLowerCase();

    return userChats.filter(
      (chat) =>
        chat.name.toLowerCase().includes(lowerQuery) ||
        chat.modelType.toLowerCase().includes(lowerQuery)
    );
  }
}

export const storage = new MemStorage();
