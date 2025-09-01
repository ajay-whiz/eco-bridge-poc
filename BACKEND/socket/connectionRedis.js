///////////////////////// SOCKET
// var express = require('express');
let socketio = require('socket.io');
var server = require("./../bin/www");
let { saveMessageFn, saveMessageThreadFn } = require('./hooks/save_message');
let { updateMessageThreadFn,updateStatusMessageThreadFn,setConnectedUser } = require('./hooks/messages_thread');
// var createAdapter  from "@socket.io/redis-adapter";
var createAdapter = require("@socket.io/redis-adapter");
var  createClient = require("redis");
// var app = express();

// console.log("server ===> ", server);

// let server = app.listen(8900, function () {
//   let host = server.address().address
//   let port = server.address().port
//   console.log("Example app listening at http://%s:%s", host, port)
// })

const CORS = {
  cors: {
    origin: [ 
      'https://www.alpha.ewo360.com:8900',
      'https://alpha.ewo360.com:8900',
      'https://www.alpha.ewo360.com:4000',
      'https://alpha.ewo360.com:4000',
      'wss://www.alpha.ewo360.com:4000',
      'wss://alpha.ewo360.com:4000',
      'http://localhost:4000',
      'http://localhost:8900',
      'wss://localhost:4000'
    ],
    methods: ["GET", "POST", "PUT"],
    //  pingTimeout: 60000,
    // maxHttpBufferSize: 2e8,
    //  "transports": ['websocket'],
    // pingTimeout: 60000,
    // upgrade: false,
    allowedHeaders: [
      "Authorization"
    ],
    credentials: true
  }
};

const io = socketio(server, CORS);
const pubClient = createClient.createClient({ host: "localhost", port: 6379 });
const subClient = pubClient.duplicate();
io.adapter(createAdapter.createAdapter(pubClient, subClient));

io.on('connection', ioSocket => {
  console.log(";;;;connected;;;",ioSocket.id);

  ioSocket.on("sendNewMessage", async item => {
    console.log("@@@@@@@######",item);
    let { messageId, senderId, roomId, message,receiverId } = item;
    io.socketsJoin(roomId);
    let userIds =[senderId,receiverId]
    await saveMessageThreadFn({ messageId, senderId, roomId, message, receiverId,userIds });
    io.to(roomId).emit('receiveNewMessage', item);
  });

  ioSocket.on('userconnect', async (item) => {
    let { userId,socketId } = item;
    io.emit('userconnected', item);
    await setConnectedUser({socketId, userId});
    
  });

  ioSocket.on('disconnect', async () => {
    io.emit('disconnected', ioSocket.id);
    await updateStatusMessageThreadFn(ioSocket.id);
  });

  ioSocket.on("updateMsgStatus", async (item) => {
    let { msgId, status, action, userId } = item;
    if (msgId && status && action && userId) {
      await updateMessageThreadFn({ msgId, status, action, userId });
    }

  });
 


});