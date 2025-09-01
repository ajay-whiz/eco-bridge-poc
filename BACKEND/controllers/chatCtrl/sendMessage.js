const { generateRoomId } = require("../../config/common");
const { getSocketRef } = require("../../socket/connection");
const { saveMessageThreadFn } = require("../../socket/hooks/save_message");

async function sendNewMessage(req, res) {
  try {
    const ioSocket = getSocketRef()
    let { messageId, senderId, message, receiverId, socketId, senderSocketId, sentTime } = req.body;

    let userIds = [senderId, receiverId];
    const roomId = generateRoomId(senderId, receiverId)
    await saveMessageThreadFn({
      messageId,
      senderId,
      roomId: req?.body?.roomId,
      message,
      receiverId,
      userIds,
      senderSocketId,
      sentTime,
    });

    if (ioSocket)
      ioSocket.to(roomId).emit("receiveNewMessage", { ...req.body });

    return res.status(200).json({ status: 'success', message: "Message sent successfully" })

  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
}
module.exports = { sendNewMessage };