import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { insertUserSchema, insertChatSchema, insertMessageSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import {
  generateTextResponse,
  generateImage,
  analyzeCode,
  solveCodeError,
  generateDesignSuggestion,
} from "./lib/gemini";

// Extend Express Request type to include session user
declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

// Rate limiting map (simple in-memory implementation)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 100; // requests per window
const RATE_WINDOW = 60 * 1000; // 1 minute

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const limit = rateLimitMap.get(identifier);

  if (!limit || now > limit.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + RATE_WINDOW });
    return true;
  }

  if (limit.count >= RATE_LIMIT) {
    return false;
  }

  limit.count++;
  return true;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "ai-chat-secret-key-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      },
    })
  );

  // Authentication middleware
  const requireAuth = (req: Request, res: Response, next: Function) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Rate limiting middleware
  const rateLimitMiddleware = (req: Request, res: Response, next: Function) => {
    const identifier = req.session.userId || req.ip || "anonymous";
    if (!checkRateLimit(identifier)) {
      return res.status(429).json({ message: "Too many requests. Please try again later." });
    }
    next();
  };

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);

      // Check if username or email already exists
      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(validatedData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const user = await storage.createUser(validatedData);
      req.session.userId = user.id;

      res.json(user);
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await storage.verifyPassword(user.id, password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      res.json(user);
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        req.session.userId = undefined;
        return res.status(401).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Chat routes
  app.post("/api/chats", requireAuth, rateLimitMiddleware, async (req, res) => {
    try {
      const validatedData = insertChatSchema.parse(req.body);
      const chat = await storage.createChat(req.session.userId!, validatedData);
      res.json(chat);
    } catch (error: any) {
      console.error("Create chat error:", error);
      res.status(400).json({ message: error.message || "Failed to create chat" });
    }
  });

  app.get("/api/chats", requireAuth, async (req, res) => {
    try {
      const chats = await storage.getUserChats(req.session.userId!);
      res.json(chats);
    } catch (error) {
      res.status(500).json({ message: "Failed to get chats" });
    }
  });

  app.get("/api/chats/:id", requireAuth, async (req, res) => {
    try {
      const chat = await storage.getChatWithMessages(req.params.id);
      if (!chat) {
        return res.status(404).json({ message: "Chat not found" });
      }

      // Verify ownership
      if (chat.userId !== req.session.userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(chat);
    } catch (error) {
      res.status(500).json({ message: "Failed to get chat" });
    }
  });

  app.delete("/api/chats/:id", requireAuth, async (req, res) => {
    try {
      const chat = await storage.getChat(req.params.id);
      if (!chat) {
        return res.status(404).json({ message: "Chat not found" });
      }

      // Verify ownership
      if (chat.userId !== req.session.userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      await storage.deleteChat(req.params.id);
      res.json({ message: "Chat deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete chat" });
    }
  });

  // Message routes
  app.post("/api/chats/:id/messages", requireAuth, rateLimitMiddleware, async (req, res) => {
    try {
      const chat = await storage.getChat(req.params.id);
      if (!chat) {
        return res.status(404).json({ message: "Chat not found" });
      }

      // Verify ownership
      if (chat.userId !== req.session.userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { content } = req.body;
      if (!content || typeof content !== "string") {
        return res.status(400).json({ message: "Message content required" });
      }

      // Save user message
      const userMessage = await storage.createMessage({
        chatId: chat.id,
        role: "user",
        content: content.trim(),
      });

      // Generate AI response based on model type
      let aiResponse = "";
      let metadata: any = null;

      try {
        switch (chat.modelType) {
          case "text-chat":
            aiResponse = await generateTextResponse(content);
            break;

          case "image-generation":
            try {
              const imageUrl = await generateImage(content);
              aiResponse = "Here's the image I generated for you:";
              metadata = { imageUrl };
            } catch (error) {
              aiResponse = "I apologize, but I encountered an error generating the image. Please try again with a different prompt.";
            }
            break;

          case "code-helper":
            aiResponse = await analyzeCode(content, "help with this code");
            break;

          case "code-solver":
            // Try to extract code and error from the message
            const codeMatch = content.match(/```[\s\S]*?```/);
            const code = codeMatch ? codeMatch[0].replace(/```/g, "").trim() : content;
            aiResponse = await solveCodeError(code, "Please analyze and fix any errors");
            break;

          case "graphic-design":
            aiResponse = await generateDesignSuggestion(content);
            break;

          default:
            aiResponse = await generateTextResponse(content);
        }
      } catch (error: any) {
        console.error("AI generation error:", error);
        aiResponse = "I apologize, but I encountered an error processing your request. Please try again.";
      }

      // Save AI response
      const assistantMessage = await storage.createMessage({
        chatId: chat.id,
        role: "assistant",
        content: aiResponse,
        metadata,
      });

      res.json({
        userMessage,
        assistantMessage,
      });
    } catch (error: any) {
      console.error("Send message error:", error);
      res.status(500).json({ message: error.message || "Failed to send message" });
    }
  });

  // Search route
  app.post("/api/search", requireAuth, async (req, res) => {
    try {
      const { query } = req.body;
      if (!query || typeof query !== "string") {
        return res.status(400).json({ message: "Search query required" });
      }

      const results = await storage.searchUserChats(req.session.userId!, query);
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Search failed" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
