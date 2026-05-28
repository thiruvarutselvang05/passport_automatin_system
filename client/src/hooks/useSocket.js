import { useEffect } from 'react';
import { getSocket } from '../socket';
const useSocket = (event, handler) => {
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !event) return;
    socket.on(event, handler);
    return () => socket.off(event, handler);
  }, [event, handler]);
};
export default useSocket;
