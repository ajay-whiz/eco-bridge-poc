const { generateRoomId } = require('../../config/common');
const { MessagesEvent } = require('../../models/messageEvent');
const { Messages } = require('../../models/Messages');
const User = require('./../../models/User').User;

const blockChatUserFn = async (payload) => {
    return new Promise(async (resolve, reject) => {
        var loggedInId = payload.loggedInUserId, blockedUserId = payload.blockedUserId;
        var update = {
            $push: {
                blockedUser: blockedUserId
            }
        }

        User.findOneAndUpdate({ _id: loggedInId }, update, { new: true }, function (err, blocked) {
            if (err) {
                resolve({
                    status: false,
                    type: 'ERROR',
                    msg: err
                });
            } else {
                resolve({
                    status: true,
                    type: 'User blocked successfully.',
                    msg: "ok",
                });
            }
        });
    });
}

const checkMessageReported = async (messageId) => {
    try {
        const messageReported = await MessagesEvent.find(
            {
                messageId: messageId,
                status: 1
            },
        )
        return messageReported;
    } catch (error) {
        return { error }
    }
}

const blockAndReportUserFn = async (payload) => {
    try {
        if (payload?.messageId) {
            const messageEvent = await MessagesEvent.findOneAndUpdate(
                { messageId: payload?.messageId },
                {
                    $set: {
                        status: payload?.status,
                        complainText: payload?.complainText,
                        messageId: payload?.messageId,
                        receiverId: payload?.receiverId,
                        senderId: payload?.senderId,
                        issueType: payload?.type,
                        dateAndTime: new Date()
                    },
                },
                {
                    upsert: true,
                    new: true,
                }
            )
            return { data: messageEvent }
        }
        else if (payload?.reviewId) {
            const messageEvent = await MessagesEvent.findOneAndUpdate(
                { reviewId: payload?.reviewId },
                {
                    $set: {
                        status: payload?.status,
                        complainText: payload?.complainText,
                        reviewId: payload?.reviewId,
                        receiverId: payload?.receiverId,
                        senderId: payload?.senderId,
                        issueType: payload?.type,
                        commentID: payload?.commentID,
                        eventType: payload?.eventType,
                        dateAndTime: new Date()
                    },
                },
                {
                    upsert: true,
                    new: true,
                }
            )
            return { data: messageEvent }
            } else {
            const messageEvent = await MessagesEvent.create({
                complainText: payload?.complainText,
                messageId: payload?.messageId,
                receiverId: payload?.receiverId,
                senderId: payload?.senderId,
                issueType: payload?.type,
                dateAndTime: new Date()
            })
            return { data: messageEvent }
        }
    } catch (error) {
        return { error }
    }
}
module.exports = { blockChatUserFn, blockAndReportUserFn, checkMessageReported }