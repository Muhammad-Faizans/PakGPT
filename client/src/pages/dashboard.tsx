import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  MessageSquare,
  Image as ImageIcon,
  Code,
  Palette,
  Bug,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AI_MODELS, type Chat, type AIModelType } from "@shared/schema";
import { Link } from "wouter";

const MODEL_ICONS = {
  "text-chat": MessageSquare,
  "image-generation": ImageIcon,
  "code-helper": Code,
  "graphic-design": Palette,
  "code-solver": Bug,
} as const;

interface DashboardProps {
  onNewChat: () => void;
}

export default function Dashboard({ onNewChat }: DashboardProps) {
  const { data: chats = [], isLoading } = useQuery<Chat[]>({
    queryKey: ["/api/chats"],
  });

  const recentChats = chats.slice(0, 6);
  const totalChats = chats.length;

  const chatsByModel = chats.reduce((acc, chat) => {
    acc[chat.modelType] = (acc[chat.modelType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto p-6 md:p-12 space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-semibold leading-tight">
            Welcome to AI Chat Platform
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Choose from multiple specialized AI models to help with your tasks
          </p>
        </div>

        {/* Quick Start Cards */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Quick Start</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(AI_MODELS).map(([modelType, model]) => {
              const Icon = MODEL_ICONS[modelType as AIModelType];
              return (
                <Card
                  key={modelType}
                  className="hover:shadow-lg transition-shadow cursor-pointer hover-elevate"
                  onClick={onNewChat}
                  data-testid={`card-model-${modelType}`}
                >
                  <CardHeader>
                    <div
                      className="h-12 w-12 rounded-lg flex items-center justify-center mb-4"
                      style={{ backgroundColor: model.color + "20" }}
                    >
                      <Icon className="h-6 w-6" style={{ color: model.color }} />
                    </div>
                    <CardTitle className="text-lg">{model.name}</CardTitle>
                    <CardDescription>{model.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      variant="outline"
                      className="w-full"
                      data-testid={`button-start-${modelType}`}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Start Chat
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Recent Chats */}
        {recentChats.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Recent Chats</h2>
              {chats.length > 6 && (
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentChats.map((chat) => {
                const modelConfig = AI_MODELS[chat.modelType as AIModelType];
                const Icon = MODEL_ICONS[chat.modelType as AIModelType];
                return (
                  <Link key={chat.id} href={`/chat/${chat.id}`}>
                    <Card
                      className="hover:shadow-lg transition-shadow cursor-pointer hover-elevate"
                      data-testid={`card-recent-chat-${chat.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div
                            className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: modelConfig.color + "20" }}
                          >
                            <Icon
                              className="h-5 w-5"
                              style={{ color: modelConfig.color }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium mb-1 truncate">
                              {chat.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {modelConfig.name}
                            </p>
                            <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                              <span>
                                {formatDistanceToNow(new Date(chat.updatedAt), {
                                  addSuffix: true,
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Usage Summary */}
        {totalChats > 0 && (
          <div>
            <h2 className="text-2xl font-semibold mb-6">Usage Summary</h2>
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{totalChats}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Total Chats
                    </div>
                  </div>
                  {Object.entries(chatsByModel).map(([modelType, count]) => {
                    const model = AI_MODELS[modelType as AIModelType];
                    if (!model) return null;
                    return (
                      <div key={modelType} className="text-center">
                        <div className="text-2xl font-bold">{count}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {model.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Empty State */}
        {isLoading === false && totalChats === 0 && (
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No chats yet</h3>
            <p className="text-muted-foreground mb-6">
              Start a conversation by creating your first chat
            </p>
            <Button onClick={onNewChat} data-testid="button-create-first-chat">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Chat
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
