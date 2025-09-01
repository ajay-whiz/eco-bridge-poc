const { getUsersListFn } = require('../../socket/hooks/get_users');

const fetchUsersListFn = async (req, res) => {
    const payload = req.query ? req.query : req.params;
    console.log("fetchChatListFn ===> ", req.params, req.query, payload)
    try {
        let data = await getUsersListFn(payload);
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


module.exports = { fetchUsersListFn }