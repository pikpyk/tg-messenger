const WebSocket = require("ws");
const http = require("http");
const fs = require("fs");
const path = require("path");

const server = http.createServer((req, res) => {
  const file = path.join(__dirname, "public", "index.html");
  res.writeHead(200, { "Content-Type": "text/html" });
  res.end(fs.readFileSync(file));
});

const wss = new WebSocket.Server({ server });

let users = new Map();

wss.on("connection", ws => {
  let username = null;

  ws.on("message", msg => {
    const data = JSON.parse(msg);

    if (data.type === "join") {
      username = data.name;
      users.set(ws, username);
      broadcast({ type: "system", text: `${username} joined` });
    }

    if (data.type === "msg") {
      broadcast({
        type: "msg",
        from: username,
        text: data.text,
        time: Date.now()
      });
    }
  });

  ws.on("close", () => {
    if (username) {
      users.delete(ws);
      broadcast({ type: "system", text: `${username} left` });
    }
  });
});

function broadcast(data) {
  const msg = JSON.stringify(data);
  for (const ws of users.keys()) {
    ws.send(msg);
  }
}

server.listen(3000, () =>
  console.log("Server running on http://localhost:3000")
);
