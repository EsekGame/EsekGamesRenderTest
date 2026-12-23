const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 3000;
const started = Date.now();

const app = express();
app.get("/health", (req, res) => {
  res.json({
    ok: true,
    pid: process.pid,
    uptimeSeconds: Math.round((Date.now() - started) / 1000),
    time: new Date().toISOString()
  });
});
app.use(express.static(path.join(__dirname, "public")));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });
let clients = 0;

wss.on("connection", (ws) => {
  clients += 1;
  ws.send(JSON.stringify({ type: "hello", clients, pid: process.pid }));
  ws.on("message", (raw) => {
    ws.send(JSON.stringify({ type: "echo", received: String(raw), clients }));
  });
  ws.on("close", () => {
    clients -= 1;
  });
});

server.listen(PORT, () => {
  console.log("RENDER TEST SERVER port " + PORT);
});
