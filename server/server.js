import { createServer } from "node:net";

const PORT = process.env.PORT || 3008;
const HOST = "0.0.0.0";

// لاگ دیباگ: ببینیم چی میاد
console.log("Client Env -> HOST:", HOST, "PORT:", PORT);
const server = createServer();

// an array of client sockets
const clients = [];

server.on("connection", (socket) => {
  console.log("a new connection to the server!");

  // Giving id to client
  const clientId = clients.length + 1;
  socket.write(`id_${clientId}`);

  // Broadcasting a message to everyone whene someone enters the chatroom!
  clients.map(({ socket }) => {
    socket.write(`User ${clientId} joined!`);
  });

  // Pushing client to the array of clients
  clients.push({ socket, id: clientId.toString() });

  // Sending incoming messages to all clients
  socket.on("data", (data) => {
    const [id, message] = data.toString("utf-8").split("-message-");
    clients.map(({ socket }) => {
      socket.write(`> User ${id}: ${message}`);
    });
  });

  // Broadcasting a message to everyone whene someone left the chatroom!
  socket.on("end", () => {
    clients.map(({ socket }) => socket.write(`> User ${clientId} left!`));
  });
});
server.listen(PORT, HOST, () => {
  console.log("Opened server on", server.address());
});
