import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const initiateSocketConnection = (classId?: string) => {
	socket = io("/", {
    transports: ['websocket']
  });
	console.log(`Connecting socket...`);
  
  if (classId && socket) {
    socket.emit("join-class", classId);
  }
  
  return socket;
};

export const disconnectSocket = () => {
	console.log('Disconnecting socket...');
	if(socket) socket.disconnect();
};

export const subscribeToAttendance = (cb: (data: any) => void) => {
	if (!socket) return(true);
	socket.on('new-attendance', data => {
		console.log('Websocket event received!');
		return cb(data);
	});
};

export const emitAttendance = (data: any) => {
  if (socket) socket.emit('attendance-marked', data);
};
