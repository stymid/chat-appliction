import { createConnection } from "node:net";
import { createInterface } from "node:readline/promises";

const HOST = process.env.SERVER_HOST || "server";
const PORT = Number.parseInt(process.env.SERVER_PORT, 10) || 3008;

// لاگ دیباگ: ببینیم چی میاد
console.log("Client Env -> HOST:", HOST, "PORT:", PORT);
let id;

const rl = createInterface({ input: process.stdin, output: process.stdout });

const clearLine = async (dir) =>
  new Promise((resolve, reject) => process.stdout.clearLine(dir, resolve));

const moveCursor = async (dx, dy) =>
  new Promise((resolve, reject) => process.stdout.moveCursor(dx, dy, resolve));

const cursorToIndex = async (index) =>
  new Promise((resolve, reject) => process.stdout.cursorTo(index, resolve));

const answerCreator = (answer) => `${id}-message-${answer}`;
const socket = createConnection({ host: HOST, port: PORT }, async () => {
  console.log("connected to the server!");

  const answer = await rl.question("Enter a message >");
  await moveCursor(0, -1);
  await clearLine(0);
  socket.write(answerCreator(answer));
});

socket.on("data", async (buff) => {
  await clearLine(0);
  await cursorToIndex(0);
  const data = buff.toString("utf-8");

  if (data.startsWith("id_")) {
    id = data.substring(3);
    console.log(`Your id is ${id}!\n`);
  } else {
    const [rawId, text] = data.split(": ");
    const [_, __, senderId] = rawId.split(" ");

    console.log(id === senderId ? `> You: ${text}` : data);
  }

  const answer = await rl.question("Enter a message >");
  await moveCursor(0, -1);
  await clearLine(0);
  socket.write(answerCreator(answer));
});

socket.on("end", () => {
  console.log("Connection was ended!");
});
