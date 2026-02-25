"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect, useRef } from "react";
import { useUser, UserButton, SignOutButton } from "@clerk/nextjs"; // Verified Clerk import
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import Welcome from "@/components/Welcome";
import { Button } from "@/components/ui/button";
import { formatMessageTime } from "@/lib/formatTime";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, X, Menu, PanelLeftClose, PanelLeftOpen, Search, MessageSquarePlus, Trash2, SmilePlus, Users, UserPlus } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";


function NoConversations() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4">
      <h2 className="text-lg font-semibold text-foreground">No Conversations</h2>
      <p className="text-sm text-muted-foreground mt-2">
        You don't have any active chats yet. Search for a user to start one!
      </p>
    </div>
  );
}

function SelectChatPlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-muted/10 text-center px-4">
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-8 h-8 text-muted-foreground"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"
          />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-foreground">Connect-ed</h2>
      <p className="text-sm text-muted-foreground mt-2 max-w-sm">
        Select an existing conversation from the sidebar or start a new one to begin chatting.
      </p>
    </div>
  );
}

function TypingIndicator({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 text-muted-foreground">
      <div className="flex gap-1">
        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
      </div>
      <span className="text-xs font-medium italic text-muted-foreground">{name} is typing...</span>
    </div>
  );
}

// Main chat application interface
export default function Home() {
  const { user } = useUser();
  const [selectedChatId, setSelectedChatId] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [isScrolledUp, setIsScrolledUp] = useState(false);
  const [hasScrolledInitial, setHasScrolledInitial] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesCountAtScrollRef = useRef<number>(0);
  const firstUnreadRef = useRef<HTMLDivElement>(null);

  const searchResults = useQuery(api.search.searchUsers, { searchTerm });
  const myConversations = useQuery(api.conversations.getMyConversations);
  const messages = useQuery(api.messages.getMessages, selectedChatId ? { conversationId: selectedChatId } : "skip");

  const currentConvo = myConversations?.find(c => c.id === selectedChatId);
  const otherUser = currentConvo?.otherUser;
  const isOtherUserTyping = useQuery(
    api.typing.getTypingStatus,
    selectedChatId && otherUser ? { conversationId: selectedChatId, otherUserId: otherUser._id } : "skip"
  );

  const createConversation = useMutation(api.conversations.getOrCreateConversation);
  const sendMessage = useMutation(api.messages.sendMessage);
  const setTyping = useMutation(api.typing.setTyping);
  const clearTyping = useMutation(api.typing.clearTyping);
  const markAsRead = useMutation(api.messages.markMessagesAsRead);
  const deleteMessage = useMutation(api.messages.deleteMessage);
  const toggleReaction = useMutation(api.messages.toggleReaction);
  const createGroup = useMutation(api.conversations.createGroup);

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [memberSearchTerm, setMemberSearchTerm] = useState("");
  const availableUsers = useQuery(api.search.searchUsers, { searchTerm: memberSearchTerm }) || [];


  const showSidebar = !selectedChatId;
  const showChatArea = !!selectedChatId;
  const { toast } = useToast();

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior, block: "end" });
    }
  };


  const me = useQuery(api.users.getMe);

  // Reset scroll state on chat change
  useEffect(() => {
    setHasScrolledInitial(false);
  }, [selectedChatId]);

  // Initial scroll to unread/bottom
  useEffect(() => {
    if (selectedChatId && messages && messages.length > 0 && !hasScrolledInitial) {
      // Find first unread message from others
      const firstUnread = messages.find(m => m.senderId !== me?._id && !m.isRead);
      if (firstUnread) {
        // Scroll to first unread
        setTimeout(() => {
          firstUnreadRef.current?.scrollIntoView({ behavior: 'auto', block: 'center' });
        }, 100);
      } else {
        scrollToBottom("auto");
      }
      setHasScrolledInitial(true);
      setIsScrolledUp(false);
      messagesCountAtScrollRef.current = messages.length;
    }
  }, [selectedChatId, messages, hasScrolledInitial, me?._id]);

  // Sticky scroll to bottom for new messages
  useEffect(() => {
    if (messages && messages.length > 0 && hasScrolledInitial) {
      if (!isScrolledUp) {
        scrollToBottom("smooth");
        messagesCountAtScrollRef.current = messages.length;
      }
    }
  }, [messages, isScrolledUp, hasScrolledInitial]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const { scrollTop, scrollHeight, clientHeight } = container;
    const isUp = scrollHeight - scrollTop - clientHeight > 100;

    if (isUp && !isScrolledUp) {
      messagesCountAtScrollRef.current = messages?.length || 0;
    }

    setIsScrolledUp(isUp);
  };

  // Automatically mark messages as read
  useEffect(() => {
    if (selectedChatId) {
      markAsRead({ conversationId: selectedChatId });
    }
  }, [selectedChatId, messages, markAsRead]);

  const handleStartChat = async (otherUserId: any) => {
    try {
      const convId = await createConversation({ otherUserId });
      setSelectedChatId(convId);
      setSearchTerm("");
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedMembers.length === 0) return;
    try {
      const gId = await createGroup({ name: groupName, members: selectedMembers as any });
      setSelectedChatId(gId);
      setIsGroupModalOpen(false);
      setGroupName("");
      setSelectedMembers([]);
    } catch (e) {
      console.error("Failed to create group", e);
      toast({
        title: "Group creation failed",
        description: "Could not create group chat. Try again.",
        variant: "destructive"
      });
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageContent.trim() || !selectedChatId) return;

    try {
      await sendMessage({ conversationId: selectedChatId, content: messageContent });
      await clearTyping({ conversationId: selectedChatId });
      setMessageContent("");
      // Force scroll to bottom on own message
      setIsScrolledUp(false);
      scrollToBottom("smooth");
    } catch (e) {
      console.error("Failed to send", e);
      toast({
        title: "Message failed to send",
        description: "Please check your connection and try again.",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageContent(e.target.value);
    if (selectedChatId) {
      setTyping({ conversationId: selectedChatId });
    }
  };

  return (
    <>
      <AuthLoading>
        <div className="flex items-center justify-center h-screen bg-background">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-muted-foreground font-medium">Loading Connect-ed...</p>
          </div>
        </div>
      </AuthLoading>

      <Unauthenticated>
        <Welcome />
      </Unauthenticated>

      <Authenticated>
        <main className="flex h-screen overflow-hidden bg-background text-foreground transition-colors-all">
          {/* Left Panel (Sidebar) */}
          <div
            className={`
              ${showSidebar ? "flex" : "hidden"} 
              md:flex flex-col h-full border-r border-border/50 bg-white/80 dark:bg-card/50 backdrop-blur-2xl transition-all duration-500 ease-in-out
              ${isSidebarCollapsed ? "w-20" : "w-full md:w-80 shadow-2xl z-20"}
            `}
          >
            <div className="p-4 border-b border-border/50 flex flex-col gap-4">
              <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
                {!isSidebarCollapsed && <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Messages</h1>}
                <div className="flex items-center gap-3">
                  <UserButton afterSignOutUrl="/" />
                  <div className="hidden md:block">
                    {/* Only show collapse button on desktop */}
                    <button
                      onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                      className="text-muted-foreground hover:text-foreground transition-all duration-300 p-2 rounded-xl hover:bg-primary/10 active:scale-95"
                    >
                      {isSidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
                    </button>
                  </div>
                </div>
              </div>

              {!isSidebarCollapsed && (
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all duration-300" />
                  <input
                    type="text"
                    placeholder="Search conversations..."
                    className="w-full pl-10 pr-4 py-2 bg-muted/40 border border-border/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all placeholder:text-muted-foreground/60 text-sm text-foreground shadow-inner"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              )}
              {isSidebarCollapsed && (
                <button
                  className="w-10 h-10 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20 transition-colors"
                  onClick={() => setIsSidebarCollapsed(false)}
                  title="Search users"
                >
                  <Search size={18} />
                </button>
              )}

              {/* Group Chat Toggle */}
              <div className="px-2 mt-2">
                <Dialog open={isGroupModalOpen} onOpenChange={setIsGroupModalOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start gap-2 h-10 border-dashed hover:border-primary hover:bg-primary/5">
                      <Users size={16} />
                      {!isSidebarCollapsed && <span>New Group</span>}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Create New Group</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <label className="text-sm font-medium">Group Name</label>
                        <Input
                          placeholder="e.g. Design Team"
                          value={groupName}
                          onChange={(e) => setGroupName(e.target.value)}
                        />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm font-medium">Add Members</label>
                        <Input
                          placeholder="Search users..."
                          value={memberSearchTerm}
                          onChange={(e) => setMemberSearchTerm(e.target.value)}
                        />
                        <div className="max-h-[200px] overflow-y-auto space-y-2 mt-2 custom-scrollbar pr-2">
                          {availableUsers.map((u: any) => (
                            <div key={u._id} className="flex items-center space-x-2 p-2 hover:bg-muted/50 rounded-lg transition-colors">
                              <Checkbox
                                id={u._id}
                                checked={selectedMembers.includes(u._id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedMembers([...selectedMembers, u._id]);
                                  } else {
                                    setSelectedMembers(selectedMembers.filter(id => id !== u._id));
                                  }
                                }}
                              />
                              <label htmlFor={u._id} className="flex items-center gap-2 cursor-pointer flex-1">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src={u.pictureUrl} />
                                  <AvatarFallback>{u.name[0]}</AvatarFallback>
                                </Avatar>
                                <span className="text-sm">{u.name}</span>
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleCreateGroup} disabled={!groupName.trim() || selectedMembers.length === 0}>
                        Create Group
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
              {searchTerm && searchResults ? (
                <div className="p-2 border-b border-border/50 bg-muted/10">
                  <p className="text-xs text-muted-foreground font-semibold mb-2 px-2 uppercase tracking-wider">Search Results</p>
                  {searchResults.length === 0 ? (
                    <p className="p-2 text-sm text-muted-foreground">No users found.</p>
                  ) : (
                    searchResults.map(u => (
                      <button
                        key={u._id}
                        onClick={() => handleStartChat(u._id)}
                        className="w-full text-left p-2 hover:bg-muted rounded-md flex items-center gap-3 transition-colors"
                      >
                        <img src={u.pictureUrl || "https://ui-avatars.com/api/?name=" + encodeURIComponent(u.name)} alt={u.name} className="w-10 h-10 rounded-full border border-border" />
                        <span className="font-medium text-sm text-foreground">{u.name}</span>
                      </button>
                    ))
                  )}
                </div>
              ) : null}

              {!myConversations ? (
                <div className="flex flex-col gap-2 p-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-4 p-4">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[150px]" />
                        <Skeleton className="h-4 w-[100px]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : myConversations.length === 0 ? (
                !isSidebarCollapsed && <NoConversations />
              ) : (
                myConversations.map(convo => {
                  const isOnline = !convo.isGroup && convo.otherUser?.lastSeen && (Date.now() - convo.otherUser.lastSeen < 60000);
                  const isSelected = selectedChatId === convo.id;

                  return (
                    <button
                      key={convo.id}
                      onClick={() => setSelectedChatId(convo.id)}
                      className={`
                        w-full text-left flex items-center gap-3 transition-all duration-300 border-l-4 border-transparent
                        ${isSidebarCollapsed ? 'p-3 justify-center' : 'p-4 mx-2 w-[calc(100%-16px)] rounded-2xl my-1'}
                        ${isSelected ? 'bg-primary/10 border-l-primary shadow-sm text-primary' : 'hover:bg-muted/40'}
                      `}
                    >
                      <div className="relative flex-shrink-0">
                        {convo.isGroup ? (
                          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm group-hover:scale-105 transition-transform">
                            <Users size={24} />
                          </div>
                        ) : (
                          <Avatar className="h-12 w-12 border-2 border-background shadow-sm transition-transform group-hover:scale-105">
                            <AvatarImage src={convo.otherUser?.pictureUrl} />
                            <AvatarFallback>{convo.otherUser?.name?.[0]}</AvatarFallback>
                          </Avatar>
                        )}
                        {!convo.isGroup && isOnline && (
                          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-background rounded-full shadow-sm"></div>
                        )}
                        {isSidebarCollapsed && convo.unreadCount > 0 && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full border-2 border-background flex items-center justify-center text-[8px] font-bold text-destructive-foreground">
                            {convo.unreadCount > 9 ? '9+' : convo.unreadCount}
                          </div>
                        )}
                      </div>

                      {!isSidebarCollapsed && (
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-1">
                            <h3 className={`font-semibold text-sm truncate transition-colors ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                              {convo.isGroup ? convo.groupName : convo.otherUser?.name}
                            </h3>
                            <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap ml-2">
                              {convo.updatedAt && formatMessageTime(convo.updatedAt)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <p className="text-xs text-muted-foreground truncate flex-1">{convo.lastMessageSnippet || "Say hi!"}</p>
                            {convo.unreadCount > 0 && (
                              <Badge className="ml-2 rounded-full h-5 px-1.5 flex items-center justify-center text-[10px] shadow-sm font-bold bg-primary text-primary-foreground">
                                {convo.unreadCount > 9 ? '9+' : convo.unreadCount}
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                    </button>
                  )
                })
              )}
            </div>

            <div className="mt-auto p-4 border-t border-border/50 flex justify-center backdrop-blur-md">
              <ThemeToggle />
            </div>
          </div>

          {/* Right Panel (Chat Area) */}
          <div
            className={`${showChatArea ? "flex" : "hidden"} md:flex flex-1 flex-col h-full bg-background relative`}
          >
            {selectedChatId ? (
              <>
                <div className="flex-none px-6 py-4 border-b border-border/50 flex items-center justify-between bg-background/80 backdrop-blur-md z-10 w-full sticky top-0">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setSelectedChatId(null)}
                      className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                      </svg>
                    </button>
                    {currentConvo && (
                      <div className="flex items-center gap-3">
                        {currentConvo.isGroup ? (
                          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                            <Users size={20} />
                          </div>
                        ) : (
                          <div className="relative">
                            <Avatar className="h-10 w-10 border border-border">
                              <AvatarImage src={currentConvo.otherUser?.pictureUrl} />
                              <AvatarFallback>{currentConvo.otherUser?.name?.[0]}</AvatarFallback>
                            </Avatar>
                            {currentConvo.otherUser?.lastSeen && (Date.now() - currentConvo.otherUser.lastSeen < 60000) && (
                              <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-background rounded-full"></div>
                            )}
                          </div>
                        )}
                        <div>
                          <h2 className="font-bold text-sm md:text-base text-foreground tracking-tight leading-tight">
                            {currentConvo.isGroup ? currentConvo.groupName : currentConvo.otherUser?.name}
                          </h2>
                          <div className="flex items-center gap-1.5">
                            {currentConvo.isGroup ? (
                              <span className="text-[11px] text-primary/80 font-medium flex items-center gap-1">
                                <Users size={10} /> {currentConvo.memberCount} members
                              </span>
                            ) : (
                              currentConvo.otherUser?.lastSeen && (Date.now() - currentConvo.otherUser.lastSeen < 60000) ? (
                                <span className="text-[11px] text-emerald-500 font-medium flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online
                                </span>
                              ) : (
                                <span className="text-[11px] text-muted-foreground">Offline</span>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedChatId(null)}
                    className="rounded-full hover:bg-muted text-muted-foreground transition-colors hidden md:flex"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <div
                  ref={scrollContainerRef}
                  onScroll={handleScroll}
                  className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-muted/10 relative custom-scrollbar"
                >
                  {!messages ? (
                    <div className="flex flex-col gap-6">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                          <Skeleton className={`h-12 w-[200px] ${i % 2 === 0 ? 'rounded-2xl rounded-bl-none' : 'rounded-2xl rounded-br-none'}`} />
                        </div>
                      ))}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-50">
                      <MessageSquarePlus className="w-16 h-16 text-muted-foreground" />
                      <p className="text-muted-foreground font-medium">No messages here yet. Break the ice!</p>
                    </div>
                  ) : (
                    <>
                      {(() => {
                        const firstUnreadId = messages.find(m => m.senderId !== me?._id && !m.isRead)?._id;
                        return messages.map((msg) => {
                          const isMe = msg.senderId === me?._id;
                          const isFirstUnread = msg._id === firstUnreadId;

                          return (
                            <div
                              key={msg._id}
                              ref={isFirstUnread ? firstUnreadRef : null}
                              className={`flex w-full flex-col ${isMe ? 'items-end' : 'items-start'} group animate-in slide-in-from-bottom-2 fade-in duration-300`}
                            >
                              <div className={`flex items-center gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                <div
                                  className={`
                                    relative max-w-[85%] sm:max-w-[70%] px-5 py-3 shadow-xl transition-all duration-300 hover:scale-[1.01]
                                    ${msg.isDeleted
                                      ? 'bg-transparent border-none opacity-50'
                                      : isMe
                                        ? 'bg-primary text-primary-foreground rounded-[24px] rounded-br-[4px] bg-gradient-to-br from-primary via-primary to-primary/80 border border-white/10 ring-1 ring-primary/20'
                                        : 'bg-card text-card-foreground rounded-[24px] rounded-bl-[4px] border border-border shadow-md backdrop-blur-sm'
                                    }
                                  `}
                                >
                                  {msg.isDeleted ? (
                                    <p className="text-[14px] leading-relaxed break-words text-muted-foreground italic">
                                      This message was deleted
                                    </p>
                                  ) : (
                                    <div className="space-y-1">
                                      <p className="text-[15px] leading-relaxed break-words font-medium tracking-tight">
                                        {msg.content}
                                      </p>
                                      <div className={`flex items-center gap-1.5 mt-1 opacity-60 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                        <span className="text-[10px] font-bold uppercase tracking-wider">
                                          {formatMessageTime(msg._creationTime)}
                                        </span>
                                        {isMe && (
                                          <div className="flex -space-x-1">
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 text-emerald-400">
                                              <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 0 1 .208 1.04l-9 13.5a.75.75 0 0 1-1.154.114l-6-6a.75.75 0 0 1 1.06-1.06l5.353 5.353 8.493-12.74a.75.75 0 0 1 1.04-.207Z" clipRule="evenodd" />
                                            </svg>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {/* Bubble Tail */}
                                  <div className={`absolute bottom-0 w-4 h-4 
                                    ${isMe
                                      ? 'right-[-6px] bg-primary clip-path-tail-right'
                                      : 'left-[-6px] bg-card border-l border-b border-border clip-path-tail-left'
                                    }`}
                                  />
                                </div>

                                {isMe && !msg.isDeleted && (
                                  <button
                                    onClick={() => deleteMessage({ messageId: msg._id })}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                                    title="Delete message"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                )}

                                {!msg.isDeleted && (
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <button
                                        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full"
                                        title="React"
                                      >
                                        <SmilePlus size={16} />
                                      </button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-fit p-2" side="top" align="center">
                                      <div className="flex gap-1">
                                        {["👍", "😲", "😂", "❤️"].map((emoji) => (
                                          <button
                                            key={emoji}
                                            onClick={() => toggleReaction({ messageId: msg._id, emoji })}
                                            className="hover:bg-muted p-2 rounded-md transition-colors text-xl"
                                          >
                                            {emoji}
                                          </button>
                                        ))}
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                )}
                              </div>

                              {/* Reactions Display */}
                              {msg.reactions && msg.reactions.length > 0 && (
                                <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                  {msg.reactions.map((r) => {
                                    const hasReacted = user && r.userIds.includes(user.id);
                                    return (
                                      <Badge
                                        key={r.emoji}
                                        variant="outline"
                                        onClick={() => toggleReaction({ messageId: msg._id, emoji: r.emoji })}
                                        className={`
                                          cursor-pointer px-2.5 py-1 text-xs flex gap-1.5 items-center transition-all rounded-full shadow-sm
                                          ${hasReacted
                                            ? "bg-primary/20 border-primary/50 text-primary hover:bg-primary/30"
                                            : "bg-muted/50 border-transparent hover:bg-muted"
                                          }
                                        `}
                                      >
                                        <span>{r.emoji}</span>
                                        <span className="font-bold">{r.userIds.length}</span>
                                      </Badge>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        });
                      })()}
                      <div ref={messagesEndRef} className="h-32 md:h-40 shrink-0" />
                    </>
                  )}

                </div>

                {isScrolledUp && (
                  <Button
                    size="sm"
                    onClick={() => {
                      scrollToBottom("smooth");
                      setIsScrolledUp(false);
                    }}
                    className="absolute bottom-28 left-1/2 transform -translate-x-1/2 rounded-full shadow-xl border border-border bg-background/90 backdrop-blur-sm text-foreground hover:bg-accent hover:text-accent-foreground gap-2 animate-in fade-in slide-in-from-bottom-5 z-20 py-5 px-4"
                  >
                    <ArrowDown className="w-4 h-4 text-primary" />
                    {messages && messages.length > messagesCountAtScrollRef.current ? (
                      <span className="font-semibold">{messages.length - messagesCountAtScrollRef.current} New Messages</span>
                    ) : ""}
                  </Button>
                )}

                <div className="flex-none p-4 md:p-8 bg-gradient-to-t from-background via-background to-transparent absolute bottom-0 w-full left-0 z-10">
                  {isOtherUserTyping && otherUser && (
                    <div className="absolute -top-10 left-8">
                      <TypingIndicator name={otherUser.name} />
                    </div>
                  )}
                  <form onSubmit={handleSendMessage} className="flex gap-3 w-full max-w-4xl mx-auto relative items-center">
                    <div className="relative flex-1 group">
                      <input
                        type="text"
                        value={messageContent}
                        onChange={handleInputChange}
                        className="w-full py-4 pl-6 pr-16 bg-muted/20 border border-border/50 rounded-3xl focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background/80 backdrop-blur-xl shadow-2xl transition-all duration-300 text-[15px] text-foreground placeholder:text-muted-foreground/50"
                        placeholder="Type a message..."
                      />
                      <button
                        type="submit"
                        disabled={!messageContent.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-primary-foreground p-2.5 rounded-2xl hover:bg-primary/90 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary/20 group"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                        </svg>
                      </button>
                    </div>
                  </form>
                </div>
              </>
            ) : (
              <SelectChatPlaceholder />
            )}
          </div>
        </main>
      </Authenticated>
    </>
  );
}