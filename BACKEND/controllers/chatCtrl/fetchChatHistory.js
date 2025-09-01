const { getMessageThreadFn } = require('../../socket/hooks/get_message');

const fetchChatHistoryFn = async (req, res) => {
    const payload = req.query ? req.query : req.params;
    try {
        let data = await getMessageThreadFn(payload);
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


module.exports = { fetchChatHistoryFn }