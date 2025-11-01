import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AI_MODELS, type AIModelType } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  MessageSquare,
  Image as ImageIcon,
  Code,
  Palette,
  Bug,
} from "lucide-react";

const MODEL_ICONS = {
  "text-chat": MessageSquare,
  "image-generation": ImageIcon,
  "code-helper": Code,
  "graphic-design": Palette,
  "code-solver": Bug,
} as const;

interface NewChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewChatDialog({ open, onOpenChange }: NewChatDialogProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [chatName, setChatName] = useState("");
  const [modelType, setModelType] = useState<AIModelType>("text-chat");

  const createChatMutation = useMutation({
    mutationFn: async (data: { name: string; modelType: AIModelType }) => {
      const response = await apiRequest("POST", "/api/chats", data);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      onOpenChange(false);
      setChatName("");
      setLocation(`/chat/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create chat",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a chat name",
        variant: "destructive",
      });
      return;
    }
    createChatMutation.mutate({ name: chatName.trim(), modelType });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Chat</DialogTitle>
            <DialogDescription>
              Choose a model and give your chat a name
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <Label htmlFor="model">AI Model</Label>
              <Select
                value={modelType}
                onValueChange={(value) => setModelType(value as AIModelType)}
              >
                <SelectTrigger id="model" data-testid="select-model">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(AI_MODELS).map(([key, model]) => {
                    const Icon = MODEL_ICONS[key as AIModelType];
                    return (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <Icon
                            className="h-4 w-4"
                            style={{ color: model.color }}
                          />
                          <div className="flex flex-col">
                            <span className="font-medium">{model.name}</span>
                            <span className="text-xs text-muted-foreground">
                              {model.description}
                            </span>
                          </div>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Chat Name</Label>
              <Input
                id="name"
                placeholder="e.g., Project Planning, Logo Design..."
                value={chatName}
                onChange={(e) => setChatName(e.target.value)}
                data-testid="input-chat-name"
                autoFocus
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createChatMutation.isPending || !chatName.trim()}
              data-testid="button-create-chat"
            >
              {createChatMutation.isPending ? "Creating..." : "Create Chat"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
