"use client";

import { useState }   from "react";
import { useSession } from "next-auth/react";
import { api }        from "~/trpc/react";
import { Navbar }     from "~/components/Navbar";

export default function MessagesPage() {
  const { data: session }           = useSession();
  const [activeUserId, setActiveId] = useState<string | null>(null);
  const [draft,        setDraft]    = useState("");

  const { data: inbox = [] } = api.message.getInbox.useQuery(undefined, {
    enabled: !!session,
  });

  const { data: thread = []} = api.message.getThread.useQuery(
    { otherUserId: activeUserId! },
    { enabled: !!activeUserId }
  );

  const utils       = api.useUtils();
  const sendMessage = api.message.send.useMutation({
    onSuccess: async () => {
      setDraft("");
      await utils.message.getThread.invalidate();
      await utils.message.getInbox.invalidate();
    },
  });

  const conversations = inbox
    ? Array.from(
        new Map(
          inbox.map((msg) => {
            const other = msg.senderId === session?.user.id ? msg.receiver : msg.sender;
            return [other?.id, { user: other, lastMsg: msg }];
          })
        ).values()
      )
    : [];

  const activeConvo = conversations.find((c) => c.user?.id === activeUserId);

  const handleSend = () => {
    if (!draft.trim() || !activeUserId) return;
    sendMessage.mutate({ receiverId: activeUserId, content: draft });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-body">
      <Navbar />

      <div className="flex flex-1 overflow-hidden">
        <div className="mx-auto flex w-full max-w-6xl gap-0 overflow-hidden">

          {/* ── Sidebar ───────────────────────────────────────────────────── */}
          <aside className="flex w-72 flex-shrink-0 flex-col border-r border-slate-100 bg-white">
            <div className="border-b border-slate-100 px-5 py-5">
              <h1 className="font-display text-xl font-bold text-slate-900">Messages</h1>
              <p className="text-xs text-slate-400">{conversations.length} conversations</p>
            </div>

            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 && (
                <div className="px-5 py-10 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                    <svg className="h-6 w-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155"/>
                    </svg>
                  </div>
                  <p className="text-xs text-slate-400">No messages yet</p>
                </div>
              )}

              {conversations.map(({ user, lastMsg }) => (
                <button
                  key={user?.id}
                  onClick={() => setActiveId(user?.id ?? null)}
                  className={`w-full border-b border-slate-50 px-5 py-4 text-left transition-colors hover:bg-slate-50 ${
                    activeUserId === user?.id ? "bg-teal-50" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-700">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{user?.name}</p>
                      <p className="truncate text-xs text-slate-400">{lastMsg.content}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          {/* ── Chat area ─────────────────────────────────────────────────── */}
          <main className="flex flex-1 flex-col bg-white">
            {!activeUserId ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                  <svg className="h-8 w-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"/>
                  </svg>
                </div>
                <h3 className="font-display font-bold text-slate-700">Select a conversation</h3>
                <p className="text-sm text-slate-400">Choose a conversation from the sidebar to start messaging</p>
              </div>
            ) : (
              <>
                {/* Chat header */}
                <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-700">
                    {activeConvo?.user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{activeConvo?.user?.name}</p>
                    <p className="text-xs text-emerald-500">Active now</p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-slate-50 px-6 py-6">
                  {thread?.map((msg) => {
                    const isMe = msg.senderId === session?.user.id;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-sm rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          isMe
                            ? "rounded-br-sm bg-teal-600 text-white"
                            : "rounded-bl-sm border border-slate-100 bg-white text-slate-700"
                        }`}>
                          {msg.content}
                        </div>
                      </div>
                    );
                  })}
                  {thread?.length === 0 && (
                    <p className="text-center text-sm text-slate-400">No messages yet. Say hello!</p>
                  )}
                </div>

                {/* Input */}
                <div className="flex items-center gap-3 border-t border-slate-100 bg-white px-6 py-4">
                  <input
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-400/10"
                    placeholder="Type a message..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  />
                  <button
                    onClick={handleSend}
                    disabled={sendMessage.isPending || !draft.trim()}
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white transition-colors hover:bg-teal-700 disabled:opacity-50"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"/>
                    </svg>
                  </button>
                </div>
              </>
            )}
          </main>

        </div>
      </div>
    </div>
  );
}
