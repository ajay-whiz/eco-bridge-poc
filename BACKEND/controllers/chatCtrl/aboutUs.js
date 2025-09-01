let randomstring = require("randomstring");
let { getBussinessDetailsFn } = require('../../socket/hooks/bussiness');

const getAnoutUsDetailsFn = async (req, res) => {
    console.log("payload==> ", req.body)

    try {
        let data = await getBussinessDetailsFn(req.body);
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


module.exports = { getAnoutUsDetailsFn }