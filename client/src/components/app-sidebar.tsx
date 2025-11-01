import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  MessageSquare,
  Image as ImageIcon,
  Code,
  Palette,
  Bug,
  Plus,
  Search,
  User,
  Settings,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AI_MODELS, type Chat, type AIModelType } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

const MODEL_ICONS = {
  "text-chat": MessageSquare,
  "image-generation": ImageIcon,
  "code-helper": Code,
  "graphic-design": Palette,
  "code-solver": Bug,
} as const;

interface AppSidebarProps {
  onNewChat: () => void;
  currentUser?: { username: string; email: string };
}

export function AppSidebar({ onNewChat, currentUser }: AppSidebarProps) {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedModels, setExpandedModels] = useState<Set<AIModelType>>(
    new Set(Object.keys(AI_MODELS) as AIModelType[])
  );

  const { data: chats = [] } = useQuery<Chat[]>({
    queryKey: ["/api/chats"],
  });

  const toggleModel = (modelType: AIModelType) => {
    const newExpanded = new Set(expandedModels);
    if (newExpanded.has(modelType)) {
      newExpanded.delete(modelType);
    } else {
      newExpanded.add(modelType);
    }
    setExpandedModels(newExpanded);
  };

  const filteredChats = chats.filter((chat) =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const chatsByModel = filteredChats.reduce((acc, chat) => {
    const modelType = chat.modelType as AIModelType;
    if (!acc[modelType]) {
      acc[modelType] = [];
    }
    acc[modelType].push(chat);
    return acc;
  }, {} as Record<AIModelType, Chat[]>);

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center justify-between mb-4">
          <Link href="/">
            <a className="text-lg font-semibold">AI Chat</a>
          </Link>
        </div>
        <Button
          onClick={onNewChat}
          className="w-full"
          data-testid="button-new-chat"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Chat
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <div className="px-4 pb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10"
                data-testid="input-search-chats"
              />
            </div>
          </div>

          {Object.entries(AI_MODELS).map(([modelType, modelConfig]) => {
            const Icon = MODEL_ICONS[modelType as AIModelType];
            const modelChats = chatsByModel[modelType as AIModelType] || [];
            const isExpanded = expandedModels.has(modelType as AIModelType);

            return (
              <Collapsible
                key={modelType}
                open={isExpanded}
                onOpenChange={() => toggleModel(modelType as AIModelType)}
              >
                <SidebarGroupLabel asChild>
                  <CollapsibleTrigger className="flex w-full items-center justify-between py-3 px-4 hover-elevate">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" style={{ color: modelConfig.color }} />
                      <span className="text-sm font-medium">{modelConfig.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {modelChats.length}
                      </span>
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                </SidebarGroupLabel>

                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {modelChats.length === 0 ? (
                        <div className="px-4 py-2 text-xs text-muted-foreground">
                          No chats yet
                        </div>
                      ) : (
                        modelChats.map((chat) => {
                          const isActive = location === `/chat/${chat.id}`;
                          return (
                            <SidebarMenuItem key={chat.id}>
                              <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                data-testid={`chat-item-${chat.id}`}
                              >
                                <Link href={`/chat/${chat.id}`}>
                                  <a className="flex flex-col items-start gap-1 w-full">
                                    <span className="truncate w-full">
                                      {chat.name}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDistanceToNow(new Date(chat.updatedAt), {
                                        addSuffix: true,
                                      })}
                                    </span>
                                  </a>
                                </Link>
                              </SidebarMenuButton>
                            </SidebarMenuItem>
                          );
                        })
                      )}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback>
              {currentUser?.username?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {currentUser?.username || "User"}
            </p>
          </div>
          <Link href="/profile">
            <Button variant="ghost" size="icon" data-testid="button-profile">
              <Settings className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
