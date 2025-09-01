const MessagesThread = require('./../../models/Messages-thread').MessagesThread;
const User = require('./../../models/User').User;
const mongoose = require("mongoose");
const ChatUserStatus = require('./../../models/chatUserStatus').ChatUserStatus;

const getMessagesThreadFn = async (payload) => {
    return new Promise(async (resolve, reject) => {

        MessagesThread.find(payload, (err, result) => {
            if (err) {
                console.log("err ==>", err);
                resolve({
                    status: false,
                    msg: err
                });
            } else {
                resolve(result);
            }
        });

    });

}

const updateMessageThreadFn = async (payload) => {
    return new Promise(async (resolve, reject) => {
        let { msgId, status, action, userId } = payload;
        let where = {
            messageId: msgId
        };
        let reqPayload = {};

        if (action == 'READ') {
            reqPayload = { $push: { readBy: userId } };
        } else {
            reqPayload = { status };
        }

        MessagesThread.updateMany(where, reqPayload, { new: true }, (err, result) => {
            if (err) {
                console.log("err ==>", err);
                resolve({
                    status: false,
                    msg: err
                });
            } else {
                // console.log("result ==>", result);
                resolve({
                    status: true,
                    msg: "ok"
                });
            }
        });

    });

}
// const updateMessageCount = async (payload) => {
//     return new Promise(async (resolve, reject) => {
//         let { msgId, status, action, userId } = payload;
//         let where = {
//             _id: msgId
//         };
//         let reqPayload = {};

//         if (action == 'READ') {
//             reqPayload = { $push: { readBy: userId } };
//         } else {
//             reqPayload = { status };
//         }

//         MessagesThread.updateOne(where, reqPayload, { new: true }, (err, result) => {
//             if (err) {
//                 console.log("err ==>", err);
//                 resolve({
//                     status: false,
//                     msg: err
//                 });
//             } else {
//                 console.log("result ==>", result);
//                 resolve({
//                     status: true,
//                     msg: "ok"
//                 });
//             }
//         });

//     });

// }
const updateStatusMessageThreadFn = async (payload) => {
    if (payload) {
        try {
            if (payload) {
                await MessagesThread.updateMany({ "users.socketId": payload }, { $set: { "users.$.onLine": false } });
            }

        } catch (error) {
            console.log("-updateStatusMessageThreadFn---", error)
        }
    }

}

const setConnectedUser = async (payload) => {
    let { socketId, userId } = payload;
    try {
        if (socketId && userId) {
            //    let res =  await MessagesThread.updateMany({ "users._id": userId},{$set:{"users.$.socketId":socketId,"users.$.onLine": true}},
            let res = await MessagesThread.updateMany({ "users._id": userId }, { $set: { "users.$.socketId": socketId, "users.$.onLine": true } },
                { upsert: true });
            // let res =  await MessagesThread.findOneAndUpdate({ "users._id": userId},{$set:{"users.$.socketId":socketId,"users.$.onLine": true}},
            // {  upsert:true}).sort({_id:-1});

        }
    } catch (error) {

        console.log("--setConnectedUser--", error)
    }

}
const getSocketIdByUser = async (userId) => {
    try {
        let roomIds = await MessagesThread.findOne({ "users._id": userId }).select("users").sort({ _id: -1 });
        //  console.log('roomIds :>> ', roomIds);
        if (roomIds && roomIds.users.length > 0) {
            // console.log('userId :>> ', userId);
            let user = roomIds.users.find(e => e._id == userId);
            return user.socketId;
        } else {
            return false
        }

    } catch (error) {
        console.log("--setConnectedUser--", error)
    }

}
const getReceiverIdsByUser = async (userId) => {
    try {
        let [receiverIds] = await MessagesThread.aggregate([
            {
                '$match': {
                    '$or': [
                        {
                            'senderId': mongoose.Types.ObjectId(userId)
                        }, {
                            'receiverId': mongoose.Types.ObjectId(userId)
                        }
                    ]
                }
            }, {
                '$addFields': {
                    'userId': {
                        '$cond': [
                            {
                                '$ne': [
                                    '$senderId', mongoose.Types.ObjectId(userId)
                                ]
                            }, '$senderId', '$receiverId'
                        ]
                    }
                }
            }, {
                '$group': {
                    '_id': 'id',
                    'receiverIds': {
                        '$addToSet': '$userId'
                    }
                }
            }, {
                '$project': {
                    '_id': 0,
                    'receiverIds': 1
                }
            }
        ])
        return receiverIds?.receiverIds

    } catch (error) {
        console.log("--setConnectedUser--", error)
    }

}
// getSocketIdByUser({userId:"61aa088d589b1702805ce93a"});
const getRoomByUserId = async (userId) => {

    try {
        let roomIds = await MessagesThread.find({ "users._id": userId }).distinct("roomId");
        // console.log("-----====-->>",roomId)
        return roomIds;

    } catch (error) {
        console.log("----", error)
    }

}

const getRoomBySocketId = async (socketId) => {
    try {
        let roomIds = await MessagesThread.find({ "users.socketId": socketId }).distinct("roomId");
        console.log("@@@@-----====-->>", roomIds)
        return roomIds;

    } catch (error) {
        console.log("----", error)
    }

}

const blockUserById = async (payload) => {
    let { userId, blockUserId, isBlocked, roomId } = payload;
    console.log("===**payload", payload)

    try {
        if (isBlocked) {
            await User.findOneAndUpdate({ "_id": userId, "blockedUsers": { $ne: blockUserId } }, { $push: { blockedUsers: blockUserId } }, { new: true });
            await MessagesThread.findOneAndUpdate({ roomId, "users._id": blockUserId }, { $set: { "users.$.isBlocked": true } }).sort({ _id: -1 });
        } else {
            await User.findOneAndUpdate({ "_id": userId, "blockedUsers": { $eq: blockUserId } }, { $pullAll: { blockedUsers: [blockUserId] } }, { new: true });
            //   await MessagesThread.updateMany({roomId, "users._id": blockUserId},{$set:{"users.$.isBlocked":false}});
            await MessagesThread.findOneAndUpdate({ roomId, "users._id": blockUserId }, { $set: { "users.$.isBlocked": false } }).sort({ _id: -1 });


        }
        // return res.send({ success: true})
    } catch (error) {
        console.log("===**", error)
        // return res.send({ success: false, message: "Something went wrong"})
    }
}
// getRoomByUserId("61aa088d589b1702805ce93a")
const setUserConnected = async (payload) => {
    let { socketId, userId, type } = payload;
    try {
        if (type == "connect") {
            //    let res =  await MessagesThread.updateMany({ "users._id": userId},{$set:{"users.$.socketId":socketId,"users.$.onLine": true}},
            return await ChatUserStatus.findOneAndUpdate({ "userId": userId }, { socketId, userId, isOnline: 1 }, { upsert: true });
        } else if (type == "disconnect") {
            return await ChatUserStatus.findOneAndUpdate({ "socketId": socketId }, { isOnline: 0 });
        } else if (type == "block") {
            return await ChatUserStatus.findOneAndUpdate({ "socketId": socketId }, { isBlocked: 1, });
        }
    } catch (error) {
        console.log("--setConnectedUser--", error)
    }
}

// setUserConnected({
//     socketId:"61aa088d589b170" ,
//     userId:"61aa088d589b1702805ce93a",
//     isOnline: 0
// })
module.exports = { setUserConnected, getSocketIdByUser, getMessagesThreadFn, updateMessageThreadFn, updateStatusMessageThreadFn, setConnectedUser, getRoomByUserId, getRoomBySocketId, blockUserById, getReceiverIdsByUser }