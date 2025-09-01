const Messages = require('../../models/Messages').Messages
const MessagesThread = require('../../models/Messages-thread').MessagesThread
const User = require('./../../models/User').User
const ChatUserStatus = require('./../../models/chatUserStatus').ChatUserStatus
// let mongoose = require('mongoose');
const _ = require('lodash')
const { MessagesEvent } = require('../../models/messageEvent')
// const { generateRoomId, staticObj } = require('../../config/common');
// const { saveMessageThreadFn } = require('../../socket/hooks/save_message');
const mongoose = require('mongoose')
const {
  saveMessageFn,
  saveMessageThreadFn,
} = require('../../socket/hooks/save_message')
const { generateRoomId } = require('../../config/common')

exports.getUsersList = async (req, res) => {
  let { userId } = req.query
  try {
    let data = await MessagesThread.find({ 'users._id': userId }).sort({
      _id: '-1',
    }).populate({
      path: 'senderId', select: {
        role: 1,
        picture: 1,
        occupation: 1,
        hobbies: 1,
        _id: 1,
        business_name: 1,
        first_name: 1,
        last_name: 1,
        username: 1,
        name: 1
      }
    }).populate({
      path: 'receiverId', select: {
        role: 1,
        picture: 1,
        occupation: 1,
        hobbies: 1,
        _id: 1,
        business_name: 1,
        first_name: 1,
        last_name: 1,
        username: 1,
        name: 1
      }
    })
    // let totalCount = await MessagesThread.count({ "users._id": userId});
    data = JSON.parse(JSON.stringify(data))
    let roomIds = []
    let reducedArray = []
    let newReducedArray = []
    // console.log("=userList===-->",data)
    data.forEach((e) => {
      e.users = e.users.map((value) => {
        if (value._id.toString() === e.senderId._id.toString()) {
          return {
            ...value, role: e?.senderId?.role,
            picture: e?.senderId?.picture,
            occupation: e?.senderId?.occupation,
            hobbies: e?.senderId?.hobbies,
            business_name: e?.senderId?.business_name,
            first_name: e?.senderId?.first_name,
            last_name: e?.senderId?.last_name,
            username: e?.senderId?.username,
            name: e?.senderId?.name,
            picture_url:`${process.env.IMAGE_THUMB_URL}${e?.senderId?.picture}`
          }
        }else{
          return {
            ...value, role: e?.receiverId?.role,
            picture: e?.receiverId?.picture,
            occupation: e?.receiverId?.occupation,
            hobbies: e?.receiverId?.hobbies,
            business_name: e?.receiverId?.business_name,
            first_name: e?.receiverId?.first_name,
            last_name: e?.receiverId?.last_name,
            username: e?.receiverId?.username,
            name: e?.receiverId?.name,
            picture_url:`${process.env.IMAGE_THUMB_URL}${e?.receiverId?.picture}`
          }
        }
      })
      e.senderId = mongoose.Types.ObjectId(e?.senderId?._id)
      e.receiverId = mongoose.Types.ObjectId(e?.receiverId?._id)
      if (!roomIds.includes(e.roomId)) {
        let user = e.users.find((u) => u._id != userId)
        roomIds.push(e.roomId)
        e.unreadCount = 0
        e.user = user
        reducedArray.push(e)
      }
    })
    reducedArray.forEach((e) => {
      data.forEach((el) => {
        if (el.roomId == e.roomId) {
          if (!el.readBy.includes(userId)) {
            e.unreadCount += 1
          }
        }
      })

      newReducedArray.push(e)
    })
    let totalCount =
      data && data.length > 0
        ? data
          .map((e) => {
            if (!e.readBy.includes(userId)) {
              return 1
            } else {
              return 0
            }
          })
          .reduce((a, b) => a + b)
        : 0

    const [checkBlockUser] = await MessagesEvent.aggregate([
      {
        $match: {
          $or: [
            { senderId: mongoose.Types.ObjectId(userId) },
            { receiverId: mongoose.Types.ObjectId(userId) },
          ],
          issueType: { $in: ['block', 'unblock'] },
        },
      },
      {
        $sort: {
          dateAndTime: -1,
        },
      },
      {
        $facet: {
          blockedBySender: [
            {
              $match: {
                senderId: mongoose.Types.ObjectId(userId),
              },
            },
            {
              $group: {
                _id: '$receiverId',
                dateAndTime: { $first: '$dateAndTime' },
                issueType: { $first: '$issueType' },
              },
            },
          ],
          blockedByReceiver: [
            {
              $match: {
                receiverId: mongoose.Types.ObjectId(userId),
              },
            },
            {
              $group: {
                _id: '$senderId',
                dateAndTime: { $first: '$dateAndTime' },
                issueType: { $first: '$issueType' },
              },
            },
          ],
        },
      },
    ])
    for (let i = 0; i < newReducedArray?.length; i++) {
      const blockedBySender = checkBlockUser?.blockedBySender?.find((value) => {
        return (
          value?._id?.toString() === newReducedArray[i]?.user?._id?.toString()
        )
      })
      const blockedByReceiver = checkBlockUser?.blockedByReceiver?.find(
        (value) => {
          return (
            value?._id?.toString() === newReducedArray[i]?.user?._id?.toString()
          )
        },
      )
      if (
        blockedBySender?.issueType === 'block' &&
        blockedByReceiver?.issueType === 'block'
      ) {
        newReducedArray[i].type = 'block'
        newReducedArray[i].blockedBy = [userId, blockedByReceiver?._id]
      } else if (blockedBySender?.issueType === 'block') {
        newReducedArray[i].type = 'block'
        newReducedArray[i].blockedBy = [userId]
      } else if (blockedByReceiver?.issueType === 'block') {
        newReducedArray[i].type = 'block'
        newReducedArray[i].blockedBy = [blockedByReceiver?._id]
      } else {
        newReducedArray[i].type = 'unblock'
        newReducedArray[i].blockedBy = []
      }
    }
    return res.send({ success: true, totalCount, data: newReducedArray })
  } catch (error) {
    console.log('===**', error)
  }
}
exports.getUsersListUnread = async (req, res) => {
  let userId = req.user._id || req.query.userId
  const page = parseInt(req.query.page || 1)
  const pageCount = parseInt(req.query.pageCount || 100000)
  try {
    let data = await MessagesThread.find({ 'users._id': userId }).sort({
      _id: '-1',
    }).distinct('_id')
    if (!data?.length) {
      const ewoDetails = await User.findOne(
        {
          $or: [
            {
              email: 'ewoteam111@gmail.com',
            },
            {
              _id: mongoose.Types.ObjectId('635b58519519a85b07b31e59'),
            },
          ],
        },
        { _id: 1 },
      )
      const userType = await User.findOne({ _id: userId }, { _id: 1, role: 1 })
      const roomId = generateRoomId(ewoDetails?._id, userId)
      const result = await saveMessageFn({
        roomId,
        roomName: roomId,
        userIds: [ewoDetails?._id, userId],
      })

      let message = `Welcome new user!<br><br>

      There are a few ways to get started with messaging:<br><br>

      1. You can use the Find Pros tab to identify a provider you wish to ask questions and message them from their profile page or the search listings page.<br><br>
      2. Alternatively, you can find users who match your interests in the Conversations module. Messaging a user requires mutual Follows unless the recipient user has adjusted Conversation preferences to allow all incoming messages.<br><br>
      3. The third way is to share our content with your friends and family and invite them to join ewo. Once they do, you will have many familiar faces to message with.`

      if (['pro-basic', 'pro-premium'].includes(userType?.role)) {
        message = `
        Welcome new Pro!<br><br>
        
        Here are a few pointers to help you get started with messaging:<br><br>
                
                1. Pros can respond to messages from users, but they cannot initate the first message. We do this to protect user privacy and to prevent unwanted solicitations.<br><br>
                2. The Conversations module provides Pros with opportunities to demonstrate expertise and establish trust. (Explicit marketing messages are discouraged here since they could turn off users.) Users who find your responses valuable can click on your avatar to navigate to your profile page and message you.<br><br>
                3. You can grow your visibility and influence in the community by inviting prior customers to review your services on ewo and by sharing our content with prospects,  prior customers, family and friends. Our content, media and advertising services will also allow you to grow your presence and be the first choice whenever community members need the services you offer.`
      }
     let msgThread = await saveMessageThreadFn({
        messageId: result['data']['_id'],
        senderId: ewoDetails?._id,
        roomId,
        message,
        userIds: [ewoDetails?._id, userId],
        sentTime: new Date(),
        receiverId: userId,
      })
      await User.updateOne(
        {
          _id: mongoose.Types.ObjectId(userId),
        }
        , {
          $push: { unReadNotifications: msgThread?.data?._id }
        })
      data = await MessagesThread.find({ 'users._id': userId }).sort({
        _id: '-1',
      }).distinct('_id')
    }
    let condition = { _id: { $in: data } }

    let userData = await User.findOne({ _id: mongoose.Types.ObjectId(userId) }, { unReadNotifications: 1 })

    const [messageList] = await MessagesThread.aggregate([
      {
        $match: {
          _id: { $in: data },
          senderId: { $ne: userId }
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'senderId',
          foreignField: '_id',
          as: 'sender_details',
        },
      },
      { $unwind: '$sender_details' },
      {
        $project: {
          isDeleted: 1,
          status: 1,
          sentTime: 1,
          readBy: 1,
          messageId: 1,
          senderId: 1,
          roomId: 1,
          message: 1,
          users: 1,
          receiverId: 1,
          mediabook: 1,
          sender_details:1,
          user: {
            $filter: {
              input: "$users",
              as: "value",
              cond: {
                $ne: [
                  "$$value._id",
                  userId.toString(),
                ],
              },
            },
          },
          isUnread: {
            $cond: [
              {
                $or: [{
                  $in: [
                    userId.toString(),
                    "$readBy",
                  ],
                }, {
                  $in: [
                    mongoose.Types.ObjectId(userId),
                    "$readBy",
                  ],
                }]
              },
              false,
              true,
            ],
          },
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $sort: { sentTime: -1 } },
      {
        $group: {
          _id: "$user._id",
          unreadCount: {
            $sum: {
              $cond: [
                { $eq: ["$isUnread", true] },
                1,
                0,
              ],
            },
          },
          isDeleted: { $first: "$isDeleted" },
          status: { $first: "$status" },
          sentTime: { $first: "$sentTime" },
          readBy: { $first: "$readBy" },
          messageId: { $first: "$messageId" },
          senderId: { $first: "$senderId" },
          roomId: { $first: "$roomId" },
          message: { $first: "$message" },
          users: { $first: "$users" },
          receiverId: { $first: "$receiverId" },
          mediabook: { $first: "$mediabook" },
          user: { $first: "$sender_details" },
        },
      },
      { $sort: { sentTime: -1 } },
      {
        $facet: {
          data: [
            { $skip: (page - 1) * pageCount },
            { $limit: pageCount },
          ],
          pagination: [{ $count: "count" },
          {
            $project: {
              totalCount: "$count",
              currentPage: page.toString(),
              pageCountLimit: pageCount.toString(),
              totalPage: { $ceil: { $divide: ["$count", pageCount] } }
            }
          }],
        },
      },
    ])

    return res.send({ success: true, totalCount: userData.unReadNotifications?.length || 0, data: messageList.data, pagination: messageList.pagination })
  } catch (error) {
    console.log('===**', error)
  }
}
exports.unreadNotification = async (req, res) => {
  let userId = req.user._id || req.query.id
  try {
    let data = await User.findOneAndUpdate({ _id: mongoose.Types.ObjectId(userId) }, { unReadNotifications: [] }, { new: true })
    return res.send({ success: true, message: "All notification read successfully" })
  } catch (error) {
    return res.send({ success: false, error: error.message })
  }
}

exports.readMessage = async (req, res) => {
  const userId = req.user._id || req.query.id
  const messageId = req.body.messageId
  const unreadMessage = req?.body?.unreadMessage || false
  const isAllRead = req?.body?.isAllRead || false
  try {
    // let data = await User.findOne({ _id: mongoose.Types.ObjectId(userId) })
    if (isAllRead) {
      await MessagesThread.updateOne({ 'users._id': userId, readBy: { $ne: userId?.toString() } }, { $addToSet: { readBy: userId?.toString() } })
      return res.send({ success: true, message: `All message read successfully` })
    }
    if (!messageId) {
      return res.send({ success: false, error: "message Id is required" })
    }
    if (unreadMessage) {
      await MessagesThread.updateOne({ _id: messageId }, { $pull: { readBy: userId?.toString() } })
    } else {
      await MessagesThread.updateOne({ _id: messageId }, { $addToSet: { readBy: userId?.toString() } })
    }
    return res.send({ success: true, message: `Message ${unreadMessage ? 'unread' : 'read'} successfully`, status: unreadMessage })
  } catch (error) {
    return res.send({ success: false, error: error.message })
  }
}

exports.updateNotificationTypeStatus = async (req, res) => {
  const userId = req.user._id || req.query.id
  const status = req?.body?.status
  try {
    if (![true, false].includes(status)) {
      return res.send({ success: false, error: "Enter valid status" })
    }
    await User.updateOne({ _id: mongoose.Types.ObjectId(userId) }, { allowReadNotifications: status })

    return res.send({ success: true, message: `Status updates successfully`, status })
  } catch (error) {
    return res.send({ success: false, error: error.message })
  }
}

exports.getSocketIdByUserId = async (req, res) => {
  let { userId } = req.body
  try {
    let data = await MessagesThread.findOne({ 'users._id': userId }).select(
      'users',
    )
    if (data && data.users.length > 0) {
      let result = data.users.find((e) => e._id == userId)
      return res.send({ success: true, data: result.socketId })
    } else {
      return res.send({ success: true, data: null })
    }
  } catch (error) {
    console.log('===**', error)
  }
}

exports.getUserMessage = async (req, res) => {
  let omitUserFields = {
    'users.first_name': 0,
    'users.last_name': 0,
    'users.name': 0,
    'users.city': 0,
    'users.occupation': 0,
    'users.hobbies': 0,
    'users.state': 0,
    'users.country': 0,
    'users.zip': 0,
    'users.picture_url': 0,
    'users.picture': 0,
    'users.role': 0,
    'flag': 0,
  }
  let selectedUserFields = {
    first_name: 1,
    last_name: 1,
    name: 1,
    role: 1,
    city: 1,
    state: 1,
    country: 1,
    zip: 1,
    picture_url: 1,
    hobbies: 1,
    occupation: 1,
    state_code: 1,
    license: 1,
  }
  try {
    let { roomId, skip, limit } = req.query
    // let skipVal = parseInt(totalCount) > parseInt(skip)? parseInt(totalCount) - parseInt(skip): 0;
    // let data = await MessagesThread.find(
    //   { roomId: roomId },
    //   omitUserFields,
    // ).sort({ _id: 1 })
    let data = await MessagesThread.aggregate([
      {
        '$match': {
          'roomId': roomId
        }
      }, {
        '$lookup': {
          'from': 'messages_events',
          'localField': '_id',
          'foreignField': 'messageId',
          'as': 'flag'
        }
      }, {
        '$unwind': {
          'path': '$flag',
          'preserveNullAndEmptyArrays': true
        }
      }, {
        '$addFields': {
          'flagged': {
            '$switch': {
              'branches': [
                {
                  'case': {
                    '$eq': [
                      '$flag.status', 1
                    ]
                  },
                  'then': true
                }
              ],
              'default': false
            }
          },
          'issueType': "$flag.issueType"
        }
      }, {
        '$project': omitUserFields
      }, {
        '$sort': {
          '_id': 1
        }
      }
    ])
    // .skip(skipVal)
    // .limit(parseInt(limit));
    let userIds = _.map(data, (o) => {
      return _.map(o.users, '_id')
    })
    userIds = _.uniq(_.flattenDeep(userIds))

    let users = await User.find(
      { _id: { $in: userIds } },
      selectedUserFields,
    ).populate({
      path: 'business',
      model: 'Business',
      select: '_id',
      populate: [
        {
          path: 'name',
          model: 'BusinessNames',
          select: 'name',
        },
        {
          path: 'locations.location',
          model: 'BusinessLocations',
          select: '_id, name city state country zip license',
        },
      ],
    })
    //data = JSON.parse(JSON.stringify(data))
    return res.send({ success: true, totalCount: data.length, data, users })
  } catch (error) {
    console.log(error)
    return res.send({ success: false, message: 'Something went wrong' })
  }
}
exports.blockUserById = async (req, res) => {
  let { userId, blockUserId, isBlock, roomId } = req.body
  try {
    if (isBlock) {
      await User.findOneAndUpdate(
        { _id: userId, blockedUsers: { $ne: blockUserId } },
        { $push: { blockedUsers: blockUserId } },
        { new: true },
      )
      await MessagesThread.updateMany(
        { roomId, 'users._id': blockUserId },
        { $set: { 'users.$.isBlocked': true } },
      )
    } else {
      await User.findOneAndUpdate(
        { _id: userId, blockedUsers: { $eq: blockUserId } },
        { $pullAll: { blockedUsers: [blockUserId] } },
        { new: true },
      )
      await MessagesThread.updateMany(
        { roomId, 'users._id': blockUserId },
        { $set: { 'users.$.isBlocked': false } },
      )
    }
    // return res.send({ success: true})
  } catch (error) {
    console.log('===**', error)
    // return res.send({ success: false, message: "Something went wrong"})
  }
}
exports.getUserListUnread = async (req, res) => {
  let { userId } = req.query
  try {
    let data = await MessagesThread.find({
      'users._id': userId,
      readBy: { $ne: userId },
    }).sort({ sentTime: '-1' })
    data = JSON.parse(JSON.stringify(data))
    let roomIds = []
    let reducedArray = []
    let newReducedArray = []
    data.forEach((e) => {
      if (!roomIds.includes(e.roomId)) {
        roomIds.push(e.roomId)
        e.unreadCount = 0
        e.user = e.users.find((u) => u._id != userId)
        delete e.isDeleted
        reducedArray.push(e)
      }
    })
    reducedArray.forEach((e) => {
      data.forEach((el) => {
        if (el.roomId == e.roomId) {
          if (!el.readBy.includes(userId)) {
            e.unreadCount += 1
          }
        }
      })
      newReducedArray.push(e)
    })
    let totalCount =
      data && data.length > 0
        ? data
          .map((e) => {
            if (!e.readBy.includes(userId)) {
              return 1
            } else {
              return 0
            }
          })
          .reduce((a, b) => a + b)
        : 0
    return res.send({ success: true, totalCount, data: newReducedArray })
  } catch (error) {
    console.log('===**', error)
  }
}
exports.putOnlineStatus = async (req, res) => {
  let { userId, socketId } = req.body
  try {
    let data = await MessagesThread.updateMany(
      { 'users._id': userId },
      { $set: { 'users.$.socketId': socketId, 'users.$.onLine': true } },
      { upsert: true },
    )
    return res.send({ success: true, data })
  } catch (error) {
    console.log('----------', error)
    return res.send({ success: false, message: 'Something went wrong' })
  }
}
exports.putUserListUnread = async (req, res) => {
  try {
    let { roomId, userIds } = req.body
    if (!roomId) {
      roomId = generateRoomId(userIds[0], userIds[1])
    }
    // let room = await MessagesThread.findOneAndUpdate({ "roomId": roomId},{$push: { readBy: userId }});
    let messageIds = await MessagesThread.find({ roomId, readBy: { $ne: req.user._id } }).distinct('_id')
    const notificationCount = await User.findOneAndUpdate({ _id: req.user._id }, { $pull: { unReadNotifications: { $in: messageIds } } }, { new: true })
    let room = await MessagesThread.updateMany({ roomId }, { $addToSet: { readBy: req.user._id?.toString() } })
    return res.send({ success: true, data: room, notificationCount: notificationCount.unReadNotifications?.length || 0 })
  } catch (error) {
    console.log('error', error)
  }
}

exports.getChatUserStatus = async (req, res) => {
  try {
    let { userIds } = req.body
    // let users = await ChatUserStatus.find({ userId: { $in: userIds } })
    userIds = userIds.map((e) => mongoose.Types.ObjectId(e))
    let users = await ChatUserStatus.aggregate([{
      $match: {
        userId: { $in: userIds }
      }
    },
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $unwind: {
        path: "$user",
        includeArrayIndex: 'string',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $project: {
        userId: 1,
        _id: 1,
        __v: 1,
        socketId: 1,
        username: "$user.username",
        dateTime: 1,
        isOnline: 1,
        isBlocked: 1
      },
    },
    ])
    return res.send({ success: true, data: users })
  } catch (error) {
    console.log('error', error)
  }

  // this.getChatUserStatus(['61aa088d589b1702805ce93a'])
}

// exports.sendNewMessage = async (req, res) => {
//   try {
//     let { messageId, senderId, message, receiverId, socketId, senderSocketId, sentTime } = req.body;
//     const ioSocket = staticObj[senderId]
//     if (senderId?.toString() === receiverId?.toString()) {
//       return res.status(400).json({ status: 'error', message: "Sender and receiver id must be deferent" })

//     }
//     let userIds = [senderId, receiverId];
//     const roomId = generateRoomId(senderId, receiverId)
//     await saveMessageThreadFn({
//       messageId,
//       senderId,
//       roomId: req?.body?.roomId,
//       message,
//       receiverId,
//       userIds,
//       senderSocketId,
//       sentTime,
//     });

//     if (ioSocket)
//       ioSocket.to(roomId).emit("receiveNewMessage", { ...req.body });

//     return res.status(200).json({ status: 'success', message: "Message sent successfully" })

//   } catch (error) {
//     return res.status(500).json({ status: 'error', message: error.message });
//   }
// }
