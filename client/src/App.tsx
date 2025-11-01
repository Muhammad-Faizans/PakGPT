import { useState } from "react";
import { Switch, Route, Redirect } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/lib/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppSidebar } from "@/components/app-sidebar";
import { NewChatDialog } from "@/components/new-chat-dialog";
import Dashboard from "@/pages/dashboard";
import ChatPage from "@/pages/chat";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

function AuthenticatedLayout() {
  const [newChatOpen, setNewChatOpen] = useState(false);

  // Check auth status
  const { data: currentUser, isLoading } = useQuery<{ username: string; email: string }>({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!currentUser) {
    return <Redirect to="/login" />;
  }

  const sidebarStyle = {
    "--sidebar-width": "280px",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full">
        <AppSidebar
          onNewChat={() => setNewChatOpen(true)}
          currentUser={currentUser}
        />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-2 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-hidden flex">
            <Switch>
              <Route path="/">
                <Dashboard onNewChat={() => setNewChatOpen(true)} />
              </Route>
              <Route path="/chat/:id" component={ChatPage} />
              <Route path="/profile">
                <Profile currentUser={currentUser} />
              </Route>
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </div>
      <NewChatDialog open={newChatOpen} onOpenChange={setNewChatOpen} />
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route>
        <AuthenticatedLayout />
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="ai-chat-theme">
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
