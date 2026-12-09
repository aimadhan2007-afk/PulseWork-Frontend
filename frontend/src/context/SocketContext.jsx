// Opens the Socket.IO connection after login and keeps shared real-time data:
// the socket itself, who is online, the unread notification count and small pop-up toasts.
import { createContext, useCallback, useEffect, useState } from "react";
import { Bell, MessageSquare } from "lucide-react";
import { createSocket } from "../services/socket";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

export const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((text, kind = "notification") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, text, kind }]);
    setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), 4500);
  }, []);

  // Connect when logged in, disconnect when logged out
  useEffect(() => {
    if (!user) return;

    const newSocket = createSocket();
    setSocket(newSocket);

    newSocket.on("users:online", (ids) => setOnlineUserIds(ids));

    newSocket.on("notification:new", (notification) => {
      setUnreadCount((count) => count + 1);
      showToast(notification.message);
    });

    newSocket.on("message:new", (message) => {
      // Only pop up for messages from other people while we are not on the chat page
      if (message.sender !== user._id && window.location.pathname !== "/chat") {
        showToast("You have a new message", "message");
      }
    });

    // Load the unread count once
    api
      .get("/notifications")
      .then((res) => setUnreadCount(res.data.unreadCount))
      .catch(() => {});

    return () => {
      newSocket.disconnect();
      setSocket(null);
      setOnlineUserIds([]);
      setUnreadCount(0);
    };
  }, [user, showToast]);

  return (
    <SocketContext.Provider value={{ socket, onlineUserIds, unreadCount, setUnreadCount }}>
      {children}

      {/* Toast pop-ups (top right) */}
      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-72 flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="card pointer-events-auto flex items-start gap-3 p-3 text-sm shadow-lg"
          >
            {toast.kind === "message" ? (
              <MessageSquare size={18} className="mt-0.5 shrink-0 text-indigo-600" />
            ) : (
              <Bell size={18} className="mt-0.5 shrink-0 text-indigo-600" />
            )}
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </SocketContext.Provider>
  );
}
