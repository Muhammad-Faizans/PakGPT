import { useState, useEffect, useRef } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Send,
  Copy,
  Download,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AI_MODELS, type Chat, type Message, type ChatWithMessages, type AIModelType } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus, vs } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useTheme } from "@/lib/theme-provider";

export default function ChatPage() {
  const params = useParams<{ id: string }>();
  const chatId = params.id;
  const { toast } = useToast();
  const { theme } = useTheme();
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: chat, isLoading } = useQuery<ChatWithMessages>({
    queryKey: ["/api/chats", chatId],
    enabled: !!chatId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", `/api/chats/${chatId}/messages`, {
        content,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chats", chatId] });
      setInput("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMessageMutation.isPending) return;

    const userMessage = input.trim();
    setInput("");
    
    // Add user message optimistically
    sendMessageMutation.mutate(userMessage);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat?.messages, streamingMessage]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Message copied to clipboard",
    });
  };

  const exportChat = () => {
    if (!chat) return;
    const dataStr = JSON.stringify(chat, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${chat.name}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Exported",
      description: "Chat exported successfully",
    });
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium">Chat not found</p>
          <p className="text-sm text-muted-foreground">
            The chat you're looking for doesn't exist
          </p>
        </div>
      </div>
    );
  }

  const modelConfig = AI_MODELS[chat.modelType as AIModelType];

  return (
    <div className="flex-1 flex flex-col h-screen">
      {/* Header */}
      <header className="h-16 border-b flex items-center justify-between px-4 md:px-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="font-semibold truncate">{chat.name}</h1>
          <Badge variant="secondary" style={{ backgroundColor: modelConfig.color + "20" }}>
            {modelConfig.name}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={exportChat}
          data-testid="button-export-chat"
        >
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-4">
          {chat.messages.length === 0 && !streamingMessage && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                Start a conversation with {modelConfig.name}
              </p>
            </div>
          )}

          {chat.messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              modelType={chat.modelType as AIModelType}
              onCopy={copyToClipboard}
            />
          ))}

          {streamingMessage && (
            <div className="flex gap-3">
              <div className="flex-1 max-w-3xl">
                <div className="rounded-2xl px-4 py-3 bg-card border">
                  <p className="whitespace-pre-wrap">{streamingMessage}</p>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t p-4 flex-shrink-0">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <div className="flex flex-col gap-3">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message ${modelConfig.name}...`}
              className="min-h-[56px] max-h-[200px] resize-none rounded-xl"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              data-testid="textarea-message-input"
            />
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">
                {input.length} characters
              </span>
              <Button
                type="submit"
                disabled={!input.trim() || sendMessageMutation.isPending}
                data-testid="button-send-message"
              >
                {sendMessageMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                Send
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface MessageBubbleProps {
  message: Message;
  modelType: AIModelType;
  onCopy: (text: string) => void;
}

function MessageBubble({ message, modelType, onCopy }: MessageBubbleProps) {
  const { theme } = useTheme();
  const isUser = message.role === "user";

  // Check if content contains code blocks
  const hasCodeBlocks = message.content.includes("```");

  const renderContent = () => {
    if (!hasCodeBlocks) {
      return <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>;
    }

    // Parse code blocks
    const parts = message.content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith("```") && part.endsWith("```")) {
        const lines = part.slice(3, -3).split("\n");
        const language = lines[0].trim() || "text";
        const code = lines.slice(1).join("\n");

        return (
          <div key={index} className="my-4 rounded-lg overflow-hidden">
            <div className="flex justify-between items-center px-4 py-2 bg-muted text-xs">
              <span className="font-medium">{language}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onCopy(code)}
                className="h-6 px-2"
              >
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </Button>
            </div>
            <SyntaxHighlighter
              language={language}
              style={theme === "dark" ? vscDarkPlus : vs}
              customStyle={{
                margin: 0,
                borderRadius: 0,
                fontSize: "0.875rem",
              }}
            >
              {code}
            </SyntaxHighlighter>
          </div>
        );
      }
      return (
        <p key={index} className="whitespace-pre-wrap leading-relaxed">
          {part}
        </p>
      );
    });
  };

  // Render images for image generation model
  if (modelType === "image-generation" && message.metadata && typeof message.metadata === 'object' && 'imageUrl' in message.metadata) {
    const imageUrl = (message.metadata as { imageUrl: string }).imageUrl;
    return (
      <div className={`flex gap-3 ${isUser ? "justify-end" : ""}`}>
        <div className="flex-1 max-w-3xl">
          <div className={`rounded-2xl px-4 py-3 ${
            isUser ? "bg-primary text-primary-foreground ml-auto" : "bg-card border"
          }`}>
            <p className="whitespace-pre-wrap mb-3">{message.content}</p>
            {!isUser && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="aspect-square rounded-lg overflow-hidden relative group">
                  <img
                    src={imageUrl}
                    alt="Generated"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      size="icon"
                      variant="secondary"
                      onClick={() => {
                        const link = document.createElement("a");
                        link.href = imageUrl;
                        link.download = "generated-image.png";
                        link.click();
                      }}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2 mt-1 items-center">
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
            </span>
            {!isUser && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onCopy(message.content)}
                className="h-6 px-2"
              >
                <Copy className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : ""}`}>
      <div className="flex-1 max-w-3xl">
        <div className={`rounded-2xl px-4 py-3 ${
          isUser ? "bg-primary text-primary-foreground ml-auto" : "bg-card border"
        }`}>
          {renderContent()}
        </div>
        <div className="flex gap-2 mt-1 items-center">
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
          </span>
          {!isUser && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCopy(message.content)}
              className="h-6 px-2"
              data-testid="button-copy-message"
            >
              <Copy className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
