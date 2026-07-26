
const http = require('http');
const express = require('express');
const app = express();
const {Server} = require('socket.io');
const server = http.createServer(app);
const io = new Server(server);

server.listen(3000, ()=>{
    console.log("listening for requests on port 3000");
})

app.set('view engine', 'ejs');

app.use(express.static('public'));

const {log: cl} = console;

app.get('/', (req, res)=>{
    res.render('index');
});

io.on('connection', socket=>{
    cl("a user connected");

    socket.broadcast.emit('id', socket.id);

    socket.on('sending-offer', data=>{
        io.to(data.targetId).emit('incoming-offer', {
            targetId: socket.id,
            offer: data.offer
        });
    });
    
    socket.on('sending-answer', data=>{
        io.to(data.targetId).emit('incoming-answer', {
            answer: data.answer
        });
    });
    
    socket.on('sending-ice', data=>{
        io.to(data.targetId).emit('incoming-ice', {
            candidate: data.candidate
        });
    });

    socket.on('sending-ice-back-to-broadcaster', (data)=>{
        io.to(data.targetId).emit('incoming-viewer-ice', {
            candidate: data.candidate
        });
    });

});
