const { blockChatUserFn, blockAndReportUserFn, checkMessageReported } = require('../../socket/hooks/block_user');

const blockUserFn = async (req, res) => {
    const payload = req.body;
    try {
        let data = await blockChatUserFn(payload);
        if (data.status) {
            res.status(200).json(data)
        } else {
            res.status(400).json(data);
        }
    } catch (error) {
        res.status(500).json({
            status: false,
            type: 'ERROR',
            msg: error
        });
    }
};

const blockAndReportUserChat = async (req, res) => {
    try {
        // const {messageId} = req.body
        // let messageReported = await checkMessageReported(messageId)
        // if(messageReported.length > 0) {
        //     return res.status(200).json({ status:400, message: "Message is already reported." })
        // }
        const { data, error } = await blockAndReportUserFn(req.body)
        if (data?.error) {
            return res.status(500).json({ error: error.message })
        }
        return res.status(200).json({ data })
    } catch (error) {
        console.log('error :>> ', error);
    }
}
module.exports = { blockUserFn, blockAndReportUserChat }