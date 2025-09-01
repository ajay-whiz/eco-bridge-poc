///////////////////////// SOCKET
// var express = require('express');
let socketio = require('socket.io')
var server = require('./../bin/www')
let {
  saveMessageFn,
  saveMessageThreadFn,
  deleteChannelFn,
} = require('./hooks/save_message')
let {
  updateMessageThreadFn,
  getSocketIdByUser,
  updateStatusMessageThreadFn,
  setUserConnected,
  setConnectedUser,
  getRoomByUserId,
  getRoomBySocketId,
  blockUserById,
  getReceiverIdsByUser,
} = require('./hooks/messages_thread')
const { sendNewRequest } = require('../controllers/chatCtrl/send-new-request')
const { generateRoomId, staticObj } = require('../config/common')
const { MessagesThread } = require('../models/Messages-thread')
const { createAdapter } = require('@socket.io/cluster-adapter')
const { setupWorker } = require('@socket.io/sticky')
const getSize = require('image-size-from-base64')
const sharp = require('sharp')
const { MessagesEvent } = require('../models/messageEvent')
const mongoose = require('mongoose')
const { User } = require('../models/User')
const {fileUpload} = require('../functions/functions')

const io = socketio(server, {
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
      'wss://localhost:4000',
      'http://192.168.0.88:4300',
      'http://192.168.0.88:4567',
      'http://localhost:4567',
      'ws://localhost:4567',
      'wss://localhost:4567',
      'wss://dev.ewo360.com:4567',
      'wss://staging.ewo360.com:4567',
      'https://dev.ewo360.com:4567',
      'https://staging.ewo360.com:4567',
      'https://dev.ewo360.com',
      'https://staging.ewo360.com'
    ],
    methods: ['GET', 'POST', 'PUT'],
    allowedHeaders: ['Authorization'],
    credentials: true,
  },
  maxHttpBufferSize: 1e8,
  pingTimeout: 60000,
  pingInterval: 25000,
  transports: ['websocket', 'polling'],
})

  //  io.adapter(createAdapter())

  // setupWorker(io)
io.on('connection', async (ioSocket) => {
  console.log('user connected')

  ioSocket.on('sendNewMessage', async (item) => {
    try {
      let {
        messageId,
        senderId,
        message,
        receiverId,
        socketId,
        senderSocketId,
        sentTime,
      } = item

      if (message.includes('<img src="')) {
        const regex = /<img src="(data:image\/[^;]+;base64,([^"]+))">/g;
        const match = regex.exec(message);
        const base64Data = match[2];
        const imageBuffer = await sharp(
          Buffer.from(base64Data, 'base64'),
        )
        .resize({
          width: 300,
          withoutEnlargement: true,
        })
          .webp({ quality: 20, lossless: false })
          .toBuffer()
        let name = `${senderId}_${receiverId}_${Date.now()}`
        let file = {
          name: '.webp',
          data: imageBuffer,
          mimetype: 'image/webp',
        }
        let fileName = await fileUpload(name, file)
        const url = fileName.url
        const replacedStr = message.replace(match[1], url);
        const imageTagArray = message.split('img src="')
        imageTagArray[1] = fileName.url
        message = replacedStr
        item.message = replacedStr
      } 
      
      let userIds = [senderId, receiverId]
      const roomId = generateRoomId(senderId, receiverId)

      // const checkBlockUser = await MessagesEvent.aggregate([
      //   {
      //     $match: {
      //       senderId: {
      //         $in: [
      //           mongoose.Types.ObjectId(senderId),
      //           mongoose.Types.ObjectId(receiverId),
      //         ],
      //       },
      //       receiverId: {
      //         $in: [
      //           mongoose.Types.ObjectId(senderId),
      //           mongoose.Types.ObjectId(receiverId),
      //         ],
      //       },
      //       issueType: { $in: ['block', 'unblock'] },
      //     },
      //   },
      //   {
      //     $sort: {
      //       dateAndTime: -1,
      //     },
      //   },
      //   {
      //     $group: {
      //       _id: {
      //         senderId: '$senderId',
      //         receiverId: '$receiverId',
      //       },
      //       issueType: {
      //         $first: '$issueType',
      //       },
      //       senderId: {
      //         $first: '$senderId',
      //       },
      //     },
      //   },
      // ])

      const data = await saveMessageThreadFn({
        messageId,
        senderId,
        roomId: roomId,
        message,
        receiverId,
        userIds,
        senderSocketId,
        sentTime,
      })
      item.activeUser = false


      const socketUsers = await io.in(`active_${roomId}`).fetchSockets();
      const receiverUser = socketUsers?.find((value) => {
        return value.data.username === receiverId
      })
      console.log('io.sockets.adapter.rooms  :>> ', io.sockets.adapter.rooms);
      let userDetails = await User.findOne({ _id: mongoose.Types.ObjectId(receiverId) })
      if (receiverUser) {
        item.activeUser = true
        await MessagesThread.updateOne({ _id: data?.data?._id }, { $addToSet: { readBy: receiverId?.toString() } })
      } else {
        userDetails.unReadNotifications.push(data?.data?._id)
        await userDetails.save({ validateBeforeSave: false })
      }
      item.notificationCount = userDetails.unReadNotifications?.length || 0
      io.sockets.to(roomId).emit('receiveNewMessage', item)
    } catch (error) {
      console.log('error :>> ', error);
    }

  })

  ioSocket.on('updateMsgStatus', async (item) => {
    let { msgId, status, action, userId, receiverId } = item
    const roomId = generateRoomId(userId, receiverId)
    staticObj[userId] = ioSocket
    ioSocket.join(roomId)

    const activeRoomName = [...io.sockets.adapter.rooms]?.reduce(
      (activeRoomName, active) => {
        if (active[0].includes('active_chat')) activeRoomName.push(active[0])
        return activeRoomName
      },
      [],
    )
    console.log(
      'io.sockets.adapter.rooms userConnect:>> ',
      io.sockets.adapter.rooms,
    )
    activeRoomName.forEach((value) => ioSocket.leave(value))
    ioSocket.join(`active_${roomId}`)
  })

  ioSocket.on('send-first-message', async (item) => {
    console.log('---------send-first-message')
    let data = await sendNewRequest(item)
    data.data.activeUser = false
    const userDetails = await User.findOneAndUpdate({ _id: mongoose.Types.ObjectId(item.receiverId) }, { $addToSet: { unReadNotifications: data?.data?._id } }, { new: true })
    data.data.notificationCount = userDetails.unReadNotifications?.length || 0
    data = JSON.parse(JSON.stringify(data))
    data.data['unreadCount'] = 1
    data.data['receiverId'] = item.receiverId
    data.data.user.onLine = true
    data.data.user.picture_url = item.picture_url
    if (!(await getSocketIdByUser(item.receiverId))) {
      ioSocket.broadcast.emit('getFirstMessage', data.data)
    } else {
      ioSocket
        .to(await getSocketIdByUser(item.receiverId))
        .emit('getFirstMessage', data.data)
    }
  })

  ioSocket.on('block-user-message', async (item) => {
    let { blockUserId, roomId } = item
    await blockUserById(item)
    let user = await getSocketIdByUser(blockUserId)
    if (!user) {
      // io.socketsJoin(roomId);
      ioSocket.join(roomId)
      io.sockets.to(roomId).emit('blocked-user-message', item)
      ioSocket.broadcast.emit('blocked-user-message', item)
      // ioSocket.broadcast.to(roomId).emit('blocked-user-message', item)
    } else {
      ioSocket.to(user).emit('blocked-user-message', item)
    }
  })

  ioSocket.on('userconnect', async (userId) => {
    let obj = { socketId: ioSocket.id, userId, type: 'connect' }
    await setUserConnected(obj)
    console.log('userId ------------------:>> ', userId);
    ioSocket.data.username = userId

    ioSocket.broadcast.emit('userconnected', obj)
    const userIds = (await getReceiverIdsByUser(userId)) || []
    const roomIds = userIds?.map((receiverId) =>
      generateRoomId(userId, receiverId),
    )
    if (roomIds?.length) ioSocket.join(roomIds)
    console.log(
      'io.sockets.adapter.rooms userConnect:>> ',
      io.sockets.adapter.rooms,
    )
  })
  ioSocket.on('userdisconnect', async (userId) => {
    console.log('test disconnect------------')
  ioSocket.data.username = userId;
    // await updateStatusMessageThreadFn(ioSocket.id);
    // ioSocket.emit('disconnected', ioSocket.id);
    // let rooms = await getRoomBySocketId(ioSocket.id);
    // let obj = { socketId: ioSocket.id, type: 'disconnect', userId }
    let obj = { socketId: ioSocket.id, type: 'disconnect', userId: ioSocket.data.username }
    //await setConnectedUser(obj);
    await setUserConnected(obj)
    // // io.socketsLeave(rooms);
    // ioSocket.leave(rooms)
    ioSocket.broadcast.emit('userdisconnected', obj)
    console.log('ioSocket.id :>> ', ioSocket.id)
    console.log(
      'io.sockets.adapter.rooms disconnect:>> ',
      io.sockets.adapter.rooms,
    )
  })

  ioSocket.on('deleteChannel', async (item) => {
    let { roomId } = item
    await deleteChannelFn(item)
    io.sockets.to(roomId).emit('channelDeleted', item)
  })

  ioSocket.on('disconnectFromActiveChat', (item) => {
    const activeRoomName = [...io.sockets.adapter.rooms]?.reduce(
      (activeRoomName, active) => {
        if (active[0].includes('active_chat')) activeRoomName.push(active[0])
        return activeRoomName
      },
      [],
    )

    activeRoomName.forEach((value) => ioSocket.leave(value))
  })
  console.log('test connect after evet ----------------')
})

module.exports = { io }
