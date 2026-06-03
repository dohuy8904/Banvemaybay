import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

interface SocketContextType {
  lastMessage: any;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lastMessage, setLastMessage] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);

  const socketRef = useRef<WebSocket | null>(null);
  const isConnectingRef = useRef(false); // ✅ tránh connect nhiều lần

  const connect = useCallback(() => {
    // ❌ tránh tạo nhiều socket
    if (socketRef.current || isConnectingRef.current) return;

    isConnectingRef.current = true;

    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3000';
    const ws = new WebSocket(wsUrl);

    socketRef.current = ws;

    ws.onopen = () => {
      console.log('✅ Connected');
      setIsConnected(true);
      isConnectingRef.current = false;
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setLastMessage(data);
      } catch (e) {
        console.error('Parse error', e);
      }
    };

    ws.onclose = () => {
      console.log('❌ Disconnected');
      setIsConnected(false);

      socketRef.current = null;
      isConnectingRef.current = false;

      // reconnect sau 3s
      setTimeout(() => {
        connect();
      }, 3000);
    };

    ws.onerror = (error) => {
      console.error('⚠️ WS error', error);
      ws.close();
    };
  }, []);

  useEffect(() => {
    connect();

    return () => {
      // ❌ QUAN TRỌNG: KHÔNG close ở đây (React dev sẽ gọi cleanup)
    };
  }, [connect]);

  return (
    <SocketContext.Provider value={{ lastMessage, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used within SocketProvider');
  return context;
};