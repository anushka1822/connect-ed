"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect, useRef } from "react";
import { useUser, UserButton, SignOutButton } from "@clerk/nextjs";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import Welcome from "@/components/Welcome";
import { Button } from "@/components/ui/button";
import { formatMessageTime } from "@/lib/formatTime";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, X, Menu, PanelLeftClose, PanelLeftOpen, Search, MessageSquarePlus } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

function NoConversations() {
  // ... existing code ...
  // ... existing code ...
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
  // ... existing code ...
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

  const otherUser = myConversations?.find(c => c.id === selectedChatId)?.otherUser;
  const isOtherUserTyping = useQuery(
    api.typing.getTypingStatus,
    selectedChatId && otherUser ? { conversationId: selectedChatId, otherUserId: otherUser._id } : "skip"
  );

  const createConversation = useMutation(api.conversations.getOrCreateConversation);
  const sendMessage = useMutation(api.messages.sendMessage);
  const setTyping = useMutation(api.typing.setTyping);
  const clearTyping = useMutation(api.typing.clearTyping);
  const markAsRead = useMutation(api.messages.markMessagesAsRead);

  const showSidebar = !selectedChatId;
  const showChatArea = !!selectedChatId;

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
  };


  useEffect(() => {
    setHasScrolledInitial(false);
  }, [selectedChatId]);

  useEffect(() => {
    if (selectedChatId && messages && messages.length > 0 && !hasScrolledInitial) {
      // Find first unread message from other user
      const firstUnread = messages.find(m => m.senderId === otherUser?._id && !m.isRead);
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
  }, [selectedChatId, messages, hasScrolledInitial, otherUser?._id]);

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
              md:flex flex-col h-full border-r border-border/50 bg-sidebar/50 backdrop-blur-xl transition-all duration-300 ease-in-out
              ${isSidebarCollapsed ? "w-20" : "w-full md:w-80"}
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
                      className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted"
                    >
                      {isSidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
                    </button>
                  </div>
                </div>
              </div>

              {!isSidebarCollapsed && (
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    className="w-full pl-9 pr-4 py-2 bg-input/40 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground text-sm text-foreground"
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
                <div className="p-4 text-center text-muted-foreground text-sm flex justify-center py-10">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : myConversations.length === 0 ? (
                !isSidebarCollapsed && <NoConversations />
              ) : (
                myConversations.map(convo => {
                  const isOnline = convo.otherUser.lastSeen && (Date.now() - convo.otherUser.lastSeen < 60000);
                  const isSelected = selectedChatId === convo.id;

                  return (
                    <button
                      key={convo.id}
                      onClick={() => setSelectedChatId(convo.id)}
                      className={`
                        w-full text-left flex items-center gap-3 transition-colors border-l-4 border-transparent
                        ${isSidebarCollapsed ? 'p-3 justify-center' : 'p-4'}
                        ${isSelected ? 'bg-primary/5 border-l-primary' : 'hover:bg-muted/50'}
                      `}
                    >
                      <div className="relative flex-shrink-0">
                        <img
                          src={convo.otherUser.pictureUrl || "https://ui-avatars.com/api/?name=" + encodeURIComponent(convo.otherUser.name)}
                          alt={convo.otherUser.name}
                          className="w-12 h-12 rounded-full border-2 border-background shadow-sm"
                        />
                        {isOnline && (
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
                            <h3 className={`font-semibold truncate transition-colors ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                              {convo.otherUser.name}
                            </h3>
                            <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap ml-2">
                              {convo.updatedAt && formatMessageTime(convo.updatedAt)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <p className="text-sm text-muted-foreground truncate flex-1">{convo.lastMessageSnippet || "Say hi!"}</p>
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

            <div className="mt-auto p-4 border-t border-border/50 flex justify-center">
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
                    {otherUser && (
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img src={otherUser.pictureUrl || "https://ui-avatars.com/api/?name=" + encodeURIComponent(otherUser.name)} alt={otherUser.name} className="w-10 h-10 rounded-full border border-border" />
                          {otherUser.lastSeen && (Date.now() - otherUser.lastSeen < 60000) && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-background rounded-full"></div>
                          )}
                        </div>
                        <div>
                          <h2 className="font-bold text-lg text-foreground tracking-tight leading-none">{otherUser.name}</h2>
                          {otherUser.lastSeen && (Date.now() - otherUser.lastSeen < 60000) ? (
                            <span className="text-[11px] text-emerald-500 font-medium">Online</span>
                          ) : (
                            <span className="text-[11px] text-muted-foreground">Offline</span>
                          )}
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
                    <div className="flex justify-center items-center h-full">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-50">
                      <MessageSquarePlus className="w-16 h-16 text-muted-foreground" />
                      <p className="text-muted-foreground font-medium">No messages here yet. Break the ice!</p>
                    </div>
                  ) : (
                    <>
                      {(() => {
                        const firstUnreadId = messages.find(m => m.senderId === otherUser?._id && !m.isRead)?._id;
                        return messages.map((msg) => {
                          const isMe = msg.senderId !== otherUser?._id;
                          const isFirstUnread = msg._id === firstUnreadId;

                          return (
                            <div
                              key={msg._id}
                              ref={isFirstUnread ? firstUnreadRef : null}
                              className={`flex w-full flex-col ${isMe ? 'items-end' : 'items-start'} group animate-in slide-in-from-bottom-2 fade-in duration-300`}
                            >
                              <div
                                className={`
                                  max-w-[85%] sm:max-w-[75%] px-5 py-3 shadow-sm
                                  ${isMe
                                    ? 'bg-primary text-primary-foreground rounded-[24px] rounded-br-[8px] bg-gradient-to-tr from-primary to-primary/80 border border-primary/20'
                                    : 'bg-card text-card-foreground rounded-[24px] rounded-bl-[8px] border border-border/50 shadow-sm'
                                  }
                                `}
                              >
                                <p className="text-[15px] leading-relaxed break-words">{msg.content}</p>
                              </div>
                              <span className={`text-[10px] text-muted-foreground mt-1.5 px-2 font-medium opacity-0 group-hover:opacity-100 transition-opacity`}>
                                {formatMessageTime(msg._creationTime)}
                              </span>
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

                <div className="flex-none p-4 md:p-6 bg-background/80 backdrop-blur-xl border-t border-border/50 absolute bottom-0 w-full left-0 z-10">
                  {isOtherUserTyping && otherUser && (
                    <div className="absolute -top-10 left-6">
                      <TypingIndicator name={otherUser.name} />
                    </div>
                  )}
                  <form onSubmit={handleSendMessage} className="flex gap-3 w-full max-w-4xl mx-auto relative items-center">
                    <input
                      type="text"
                      value={messageContent}
                      onChange={handleInputChange}
                      className="flex-1 py-3.5 pl-6 pr-14 border border-input rounded-full focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground bg-input/40 shadow-inner transition-all text-[15px] text-foreground"
                      placeholder="Type a message..."
                    />
                    <button
                      type="submit"
                      disabled={!messageContent.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-primary-foreground p-2 rounded-full hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md group"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                      </svg>
                    </button>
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