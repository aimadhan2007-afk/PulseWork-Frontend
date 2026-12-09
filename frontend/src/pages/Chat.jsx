import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { formatDateTime } from "../utils/format";
import PageHeader from "../components/PageHeader";
import Alert from "../components/Alert";

export default function Chat() {
  const { user } = useAuth();
  const { socket, onlineUserIds } = useSocket();

  const [people, setPeople] = useState([]);
  const [unread, setUnread] = useState({}); // { userId: count }
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  // Load everyone we can chat with + unread counts
  useEffect(() => {
    Promise.all([api.get("/users/directory"), api.get("/chat/unread")])
      .then(([usersRes, unreadRes]) => {
        setPeople(usersRes.data.users.filter((u) => u._id !== user._id));
        const map = {};
        unreadRes.data.counts.forEach((c) => (map[c._id] = c.count));
        setUnread(map);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [user._id]);

  // Open a conversation: load history from MongoDB (this also marks messages as read)
  const openConversation = async (person) => {
    setSelected(person);
    setMessages([]);
    setError("");
    setUnread((current) => ({ ...current, [person._id]: 0 }));
    try {
      const res = await api.get(`/chat/${person._id}`);
      setMessages(res.data.messages);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Receive new messages instantly
  useEffect(() => {
    if (!socket) return;

    const onMessage = (message) => {
      const otherId = message.sender === user._id ? message.receiver : message.sender;

      if (selected && otherId === selected._id) {
        // Belongs to the open conversation (avoid adding the same message twice)
        setMessages((current) => (current.some((m) => m._id === message._id) ? current : [...current, message]));
        if (message.sender !== user._id) api.put(`/chat/${otherId}/read`).catch(() => {});
      } else if (message.sender !== user._id) {
        setUnread((current) => ({ ...current, [otherId]: (current[otherId] || 0) + 1 }));
      }
    };

    socket.on("message:new", onMessage);
    return () => socket.off("message:new", onMessage);
  }, [socket, selected, user._id]);

  // Always scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !selected || !socket) return;

    setError("");
    socket.emit("message:send", { receiverId: selected._id, text: trimmed }, (response) => {
      if (!response?.success) setError(response?.message || "Message could not be sent");
    });
    setText("");
  };

  return (
    <div>
      <PageHeader title="Chat" subtitle="Private messages with your team" />
      <Alert message={error} />

      <div className="card mt-4 grid h-[70vh] overflow-hidden md:grid-cols-[260px_1fr]">
        {/* People list */}
        <div className={`overflow-y-auto border-slate-200 md:border-r dark:border-slate-800 ${selected ? "hidden md:block" : ""}`}>
          {people.length === 0 && <p className="p-4 text-sm text-slate-500">No other users yet.</p>}
          {people.map((person) => {
            const online = onlineUserIds.includes(person._id);
            return (
              <button
                key={person._id}
                onClick={() => openConversation(person)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                  selected?._id === person._id ? "bg-indigo-50 dark:bg-indigo-950/40" : ""
                }`}
              >
                <span className="relative">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-medium dark:bg-slate-700">
                    {person.name.charAt(0).toUpperCase()}
                  </span>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900 ${
                      online ? "bg-green-500" : "bg-slate-400"
                    }`}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{person.name}</span>
                  <span className="block text-xs text-slate-500">{online ? "Online" : "Offline"}</span>
                </span>
                {unread[person._id] > 0 && (
                  <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">{unread[person._id]}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Conversation */}
        <div className={`flex min-h-0 flex-col ${selected ? "" : "hidden md:flex"}`}>
          {!selected ? (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
              Choose someone to start chatting
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <button className="md:hidden" onClick={() => setSelected(null)} aria-label="Back">
                  <ArrowLeft size={18} />
                </button>
                <span className="font-medium">{selected.name}</span>
                <span className="text-xs text-slate-500">
                  {onlineUserIds.includes(selected._id) ? "Online" : "Offline"}
                </span>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto p-4">
                {messages.length === 0 && <p className="text-center text-sm text-slate-500">No messages yet. Say hello!</p>}
                {messages.map((message) => {
                  const mine = message.sender === user._id;
                  return (
                    <div key={message._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                          mine ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800"
                        }`}
                      >
                        {/* Plain text only */}
                        <p className="whitespace-pre-wrap break-words">{message.text}</p>
                        <p className={`mt-1 text-[10px] ${mine ? "text-indigo-200" : "text-slate-500"}`}>
                          {formatDateTime(message.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
                <input
                  className="input"
                  placeholder="Type a message"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={2000}
                />
                <button type="submit" className="btn-primary" aria-label="Send message">
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
