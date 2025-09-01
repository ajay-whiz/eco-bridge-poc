let randomstring = require("randomstring");
const { generateRoomId } = require("../../config/common");
let { saveMessageFn, saveMessageThreadFn } = require('./../../socket/hooks/save_message');
const MessagesThread = require('../../models/Messages-thread').MessagesThread;
// const User = require('./../../models/User').User;
const sendNewRequest = async (payLoad) => {
    let { messageId, senderId, message, roomName, userIds, sentTime, mediabookId, receiverId } = payLoad;
    userIds = userIds.split(',');
    // let roomId = randomstring.generate();
    let roomId = generateRoomId(senderId, receiverId)
    try {
        let result = await saveMessageFn({ roomId, roomName, userIds });
        let data = await saveMessageThreadFn({ messageId: result['data']['_id'], senderId, roomId, message, userIds, sentTime, mediabookId, receiverId });
        return data;
    } catch (error) {
        console.log("----", error);
    }
};

const testFn = async (req, res) => {

    res.status(200).json({
        status: true
    });

};

module.exports = { sendNewRequest, testFn }