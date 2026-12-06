
import http from 'http';
import fs from 'fs';
import { createWebSocketStream, WebSocketServer } from 'ws';
import { create } from 'domain';

const PORT = 3001;

const server = http.createServer((req, res) => {
    fs.readFile("./public/index.html", (err, data) => {
        if (err) {
            res.writeHead(500);
            res.end("Error al leer el archivo");
            return;
        }

        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        res.end(data);
    });
});

const wss = new WebSocketServer({ server });

wss.on("connection", (socket, req) => {

    const username = new URL(req.url, "http://localhost")
        .searchParams.get("username");

    wss.clients.forEach((client) => {
        client.send(JSON.stringify({
            type: "system",
            text: `${username} joined`
        }));
    });

    socket.on("close", () => {
        wss.clients.forEach((client) => {
            client.send(JSON.stringify({
                type: "system",
                text: `${username} left`
            }));
        });
    });

socket.on("message", (data) => {
    const message = JSON.parse(data.toString());

    wss.clients.forEach((client) => {
        client.send(JSON.stringify({
            type: "chat",
            username: message.username,
            text: message.text
        }));
    });
});
});

server.listen(PORT, () => {
    console.log("Chat server running at http://localhost:3001");
});
