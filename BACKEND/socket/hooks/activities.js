const Activities = require('./../../models/activities').Activities;

const getActivityFn = async (payload) => {
    return new Promise(async (resolve, reject) => {

        Activities.find(payload, (err, result) => {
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

const addActivityFn = async (payload) => {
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
                    data: {_id: result['_id'] }
                });

            }
        });
    });
}

const updateActivityFn = async (payload) => {
    return new Promise(async (resolve, reject) => {
        let { msgId, status } = payload;

        let where = {
            _id: msgId
        };
        reqPayload = {
            status
        }
        Activities.updateOne(where, reqPayload, { new: true }, (err, result) => {
            if (err) {
                console.log("err ==>", err);
                resolve({
                    status: false,
                    msg: err
                });
            } else {
                resolve({
                    status: true,
                    msg: "ok"
                });
            }
        });

    });

}

module.exports = { getActivityFn, addActivityFn, updateActivityFn }