const User = require('./../../models/User').User;

const getUsersListFn = async (payload) => {
    return new Promise(async (resolve, reject) => {
        console.log("getUsersListFn payload =====> ", payload);

        // let { userId } = payload;

        User.find({
            '$or': [
                { 'role': "pro-premium" },
                { 'role': "pro-basic" }
            ],
            "is_deleted": false,
        }, {
            first_name: 1,
            last_name: 1,
            picture_url: 1,
            cover_picture_url: 1,
            name: 1
        }).exec(function (err, result) {
            if (err) {
                resolve({
                    status: false,
                    type: 'ERROR',
                    msg: err
                });
            } else {
                resolve({
                    status: true,
                    type: 'SUCCESS',
                    msg: "ok",
                    data: result
                });
            }
        });

    });

}

module.exports = { getUsersListFn }