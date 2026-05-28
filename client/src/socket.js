import { io } from 'socket.io-client';

let socket = null;

export const connectSocket = () => {
  const token = localStorage.getItem('accessToken');
  if (!token || socket?.connected) return;

  socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:9092', {
    auth: { token },
    reconnectionAttempts: 3,
    timeout: 5000,
  });

  socket.on('connect', () => console.log('Socket connected'));
  socket.on('connect_error', () => {});
  socket.on('disconnect', () => {});
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};

export const getSocket = () => socket;
const socketService = { connectSocket, disconnectSocket, getSocket };
export default socketService;
