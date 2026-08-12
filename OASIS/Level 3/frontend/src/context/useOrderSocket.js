import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

// Connects to the socket server and registers this client into the correct
// room ('user:<id>' or 'admins'), so it only receives events meant for it.
export const useOrderSocket = ({ role, onStatusUpdate, onNewOrder }) => {
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem(role === 'admin' ? 'adminToken' : 'userToken');
    if (!token) return;

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('register', { token, role });
    });

    if (onStatusUpdate) socket.on('order:statusUpdate', onStatusUpdate);
    if (onNewOrder) socket.on('order:new', onNewOrder);

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  return socketRef;
};
