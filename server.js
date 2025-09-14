const express = require('express');
const http = require('http');
const {Server} = require('socket.io');

const app=express();
const server=http.createServer(app);
const io=new Server(server);

app.use(express.static('public'));

const users=new Map();

io.on('connection',(socket)=>{
    console.log("User with ID "+socket.id+" connected");
    io.emit('users-count',users.size);

    socket.on('new-user-joined',(username)=>{
        users.set(socket.id,username);
        io.emit('users-count',users.size);
    })

    socket.on('send-message',(message)=>{
        const username=users.get(socket.id);
        io.emit('receive-message',{message,username});
    })

    socket.on('start-typing',()=>{
        const username=users.get(socket.id);
        socket.broadcast.emit('user-typing',username);
    })

    socket.on('stop-typing',()=>{
        io.emit('stop-typing');
    })

    socket.on('disconnect',()=>{
        console.log("User with ID "+socket.id+" disconnected");
        users.delete(socket.id);
        io.emit('users-count',users.size);
    })
})

server.listen(4000,()=>{
    console.log("Server is running on port 4000");
})
