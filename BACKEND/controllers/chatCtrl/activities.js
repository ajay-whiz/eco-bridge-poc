let randomstring = require("randomstring");
let { saveMessageFn, saveMessageThreadFn } = require('./../../socket/hooks/activities');

const fetchActivityFn = async (req, res) => {
    const payload = req.query ? req.query : req.params;
    try {
        let data = await getActivityFn(payload);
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

const addNewActivityFn = async (req, res) => {
    try {
        let data = await addActivityFn(payload);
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

const updateNewActivityFn = async (req, res) => {
    try {
        let data = await updateActivityFn(payload);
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

module.exports = { fetchActivityFn, addNewActivityFn, updateNewActivityFn }