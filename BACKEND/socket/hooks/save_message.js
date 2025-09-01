const Messages = require('./../../models/Messages').Messages;
const User = require('./../../models/User').User;
const MessagesThread = require('./../../models/Messages-thread').MessagesThread;
const sharp = require('sharp');

const saveMessageFn = async (payload) => {
    return new Promise(async (resolve, reject) => {

        let { roomId, roomName, userIds } = payload;

        let messagesCol = new Messages({ roomId, roomName, userIds });

        messagesCol.save((err, result) => {
            if (err) {
                console.log("err ==>", err);
                resolve({
                    status: false,
                    msg: err
                });
            } else {
                console.log("Message saved!");
                resolve({
                    status: true,
                    msg: "ok",
                    data: { _id: result['_id'] }
                });

            }
        });
    });

}

const saveMessageThreadFn = async (payload) => {
    return new Promise(async (resolve, reject) => {
        try {

            let { messageId, senderId, roomId, receiverId, message, userIds, senderSocketId, sentTime, mediabookId } = payload;
            let isBlock = false;
            let users = await User.find({ "_id": { $in: userIds } }).select("_id picture_url first_name licence occupation hobbies last_name name role business_name picture state country city zip blockedUsers username");
            users = JSON.parse(JSON.stringify(users));
            for (const obj of users) {
                if (obj._id == senderId) {
                    obj.socketId = senderSocketId;
                    break;
                }
            }
            //   console.log("#######",users);
            let receiverUser = users.find(e => e._id !== senderId);
            receiverUser = JSON.parse(JSON.stringify(receiverUser));

            users.forEach(e => {
                if (e.blockedUsers.includes(senderId) || e.blockedUsers.includes(receiverId)) {
                    isBlock = true;
                }
            })
            // if (!isBlock) { 
            if (message && message.includes('data:image')) {
                let base64Data = message.substring(message.indexOf("data:image/") + 22, message.indexOf('\">'));
                let buffer = Buffer.from(base64Data, 'base64');
                async function compress(str) {
                    const data = await sharp(str).jpeg({
                        quality: 60,
                    }).resize(null, 500, { withoutEnlargement: true }).toBuffer();
                    return data;
                }
                const compressedImage = await compress(buffer)
                message = message.replace(base64Data, "," + compressedImage.toString('base64'));
            }
            let result = await new MessagesThread({
                messageId,
                senderId,
                roomId,
                message,
                readBy: [senderId?.toString()],
                users,
                receiverId,
                sentTime,
                mediabook: mongoose.Types.ObjectId(mediabookId)
            }).save();
            result = JSON.parse(JSON.stringify(result));
            receiverUser['isBlock'] = isBlock;
            result['user'] = receiverUser
            resolve({
                status: true,
                msg: "ok",
                data: result
            });
            // } else {
            //     resolve({
            //         status: false,
            //         msg: "User blocked",
            //         data: []
            //     });
            // }
        } catch (err) {
            console.log("saveMessageThreadFn====", err)
            reject({
                status: false,
                msg: err
            });
        }
    });

}

const deleteChannelFn = async (payload) => {
    return new Promise(async (resolve, reject) => {
        try {
            let { roomId } = payload;
            let promises = [
                await Messages.deleteOne({ roomId: roomId }),
                await MessagesThread.deleteMany({ roomId: roomId })
            ]
            Promise.all(promises).then((result) => {
                console.log("result ==>", result);
                resolve({
                    status: true,
                    msg: "ok",
                    data: []
                })
            })
        } catch (err) {
            console.log("deleteChannelFn====", err)
            reject({
                status: false,
                msg: err
            });
        }
    });
}

module.exports = { saveMessageFn, saveMessageThreadFn, deleteChannelFn }