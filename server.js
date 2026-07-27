const http = require('http');
const express = require('express');
const app = express();
const server = http.createServer(app);
const {Server} = require('socket.io');
const io = new Server(server);
const connectedUsers = new Map();

const PORT = process.env.PORT || 3000;

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Listening on port ${PORT}`);
});


app.set("view engine", "ejs");

app.get('/', (req, res) => {
    res.render("client");
})

io.on("connection", socket => {
    // capture id
    socket.on("send_id", id => {
        connectedUsers.set(socket.id, id);
        console.log("id on server right now", id);

        for (const existingId of connectedUsers.values()) {
            if (existingId !== id) {
                socket.emit("recv_id", existingId);
            }
        }

        socket.broadcast.emit("recv_id", id);
    })

    socket.on("disconnect", () => {
        connectedUsers.delete(socket.id);
    })

    // capture candidate
    socket.on("send_candidate", data => {
        if (!data || !data.id || data.id === socket.id) return;
        console.log("sending ice back to destination fom server");
        io.to(data.id).emit("recv_candidate", {id: socket.id, candidate: data.candidate});
    })

    // capture offer
    socket.on("send_offer", data => {
        if (!data || !data.id || data.id === socket.id) return;
        console.log("sending offer from server");
        io.to(data.id).emit("recv_offer" ,{id: socket.id, offer: data.offer});
    })

    // capture answer
    socket.on("send_answer", data => {
        if (!data || !data.id || data.id === socket.id) return;
        console.log("sending answer from server to user");
        io.to(data.id).emit("recv_answer", data.answer);
    })
})


