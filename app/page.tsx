"use client";

import { useState } from "react";

function NoConversations() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4">
      <h2 className="text-lg font-semibold text-gray-700">No Conversations</h2>
      <p className="text-sm text-gray-500 mt-2">
        You don't have any active chats yet. Start a new conversation to begin!
      </p>
    </div>
  );
}

function SelectChatPlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-50 text-center px-4">
      <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-8 h-8 text-gray-400"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"
          />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-gray-800">Tars Chat</h2>
      <p className="text-sm text-gray-500 mt-2 max-w-sm">
        Select an existing conversation from the sidebar or start a new one to begin chatting.
      </p>
    </div>
  );
}

export default function Home() {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  // Mobile layout logic
  const showSidebar = !selectedChatId; // Show sidebar if no chat selected on mobile
  const showChatArea = !!selectedChatId; // Show chat area if a chat is selected on mobile

  return (
    <main className="flex h-screen overflow-hidden bg-white">
      {/* Left Panel (Sidebar) */}
      <div
        className={`${showSidebar ? "flex" : "hidden"
          } md:flex flex-col w-full md:w-80 border-r border-gray-200 h-full`}
      >
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold">Chats</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          {/* We will map over conversations here later. For now, show placeholder. */}
          <NoConversations />
          {/* Example item to test selecting a chat: 
           <button onClick={() => setSelectedChatId("123")} className="p-4 w-full text-left hover:bg-gray-100">Test Chat</button> 
          */}
        </div>
      </div>

      {/* Right Panel (Chat Area) */}
      <div
        className={`${showChatArea ? "flex" : "hidden"
          } md:flex flex-1 flex-col h-full bg-white`}
      >
        {selectedChatId ? (
          <>
            {/* Header inside chat area (visible on mobile to go back) */}
            <div className="md:hidden p-4 border-b border-gray-200 flex items-center">
              <button
                onClick={() => setSelectedChatId(null)}
                className="mr-4 p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
              </button>
              <h2 className="font-semibold truncate">Chat</h2>
            </div>

            {/* Chat Interface Placeholder */}
            <div className="flex-1 flex items-center justify-center p-4">
              <p className="text-gray-500">Chat area for ID: {selectedChatId}</p>
            </div>
          </>
        ) : (
          <SelectChatPlaceholder />
        )}
      </div>
    </main>
  );
}