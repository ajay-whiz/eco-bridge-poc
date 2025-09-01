const Messages = require('../../models/Messages').Messages;
const MessagesThread = require('../../models/Messages-thread').MessagesThread;
const User = require('./../../models/User').User;
let mongoose = require('mongoose');
let ObjectId = mongoose.Types.ObjectId;

const   getMessageFn = async (payload) => {
    return new Promise(async (resolve, reject) => {

        let { userId } = payload;
        let resultArr = [];
        let user = [];

        var queryAggregate = [
            {
                $lookup: {
                    from: "messagesthreads",
                    localField: "roomId",
                    foreignField: "roomId",
                    as: "chats"
                }
            },
            {
                $match: {
                    userIds: { $in: [userId] }
                }
            }
        ];

        Messages.aggregate(queryAggregate)
            .exec(async (err, result) => {
                if (err) {
                    resolve({
                        status: false,
                        type: 'ERROR',
                        msg: err
                    });
                } else {
                    let length = result.length || 0;

                    if (length) {
                        result.forEach(async (element, index) => {
                            let userIdArr = element['userIds'];
                            let countArr = [];

                            if (userIdArr && userIdArr.length) {

                                await userIdArr.forEach(async (userElementId) => {
                                    console.log("userElementId ==> ", userElementId);
                                    var userObj = {};
                                    userObj[userElementId] = 0;

                                    let chatArr = result[index].chats;
                                    if (chatArr && chatArr.length) {
                                        await chatArr.forEach(async (chatElementArr, chatElementIndex) => {
                                            if (chatElementArr["readBy"] && chatElementArr["readBy"].length) {
                                                // console.log("readBy ==> ", chatElementArr["readBy"]);

                                                let readByArr = chatElementArr["readBy"];
                                                await readByArr.forEach(async (readElementArr, readElementIndex) => {
                                                    if (readElementArr != userElementId) {
                                                        userObj[userElementId]++;
                                                    }
                                                });
                                            } else {
                                                userObj[userElementId]++;
                                            }
                                        });
                                    }

                                    countArr.push(userObj);
                                    console.log("countArr ====> ", countArr);

                                });

                            }

                            //////////////////////////////////////////////////////////////////////////////
                            let newUserIdsArr = userIdArr.map(str => {
                                return ObjectId(str);
                            });
                            console.log("newUserIdsArr1------==================> ", newUserIdsArr)
                            var userQueryAggregate = [
                                {
                                    $match: {
                                        _id: { $in: newUserIdsArr }
                                    }
                                },
                                {
                                    $lookup: {
                                        from: "businesses",
                                        localField: "_id",
                                        foreignField: "user",
                                        as: "businesses"
                                    }
                                },
                                {
                                    $lookup: {
                                        from: "businesslocations",
                                        localField: "businesses._id",
                                        foreignField: "business",
                                        as: "businesslocations"
                                    }
                                },
                                {
                                    $unwind: "$businesslocations"
                                },
                                {
                                    $project: {
                                        "picture": 1,
                                        "cover_picture": 1,
                                        "first_name": 1,
                                        "last_name": 1,
                                        "name": 1,
                                        "occupation": 1,
                                        "state": 1,
                                        "city": 1,
                                        "hobbies": 1,
                                        "role": 1,
                                        "business_name": 1,
                                        "license": "$businesslocations.license",
                                        "blockedUser": 1
                                    }
                                }
                            ];
                            console.log(";=====userQueryAggregateuserQueryAggregate===--->>>",userQueryAggregate);
                            User.aggregate(userQueryAggregate).exec((errUser, resultDetails) => {
                                // console.log("userQueryAggregate::::::::", userQueryAggregate);
                                var is_block = false;
                                console.log("resultDetails:::00:::::", resultDetails[0]);
                                console.log("resultDetails::11::::::", resultDetails[1]);
                                 user =[resultDetails[0],resultDetails[1]]
                                 if(resultDetails[0].blockedUser != undefined) {
                                    is_block = (resultDetails[0].blockedUser.indexOf(`${resultDetails[1]._id}`) > -1);
                                }
                                user[1].is_block = is_block;
                                if (errUser) {
                                    resolve({
                                        status: false,
                                        type: 'ERROR',
                                        msg: errUser
                                    });
                                } else {
                                    let oldResult = {
                                        userIds: result[index].userIds,
                                        status: result[index].status,
                                        createdAt: result[index].createdAt,
                                        updatedAt: result[index].updatedAt,
                                        _id: result[index]._id,
                                        roomId: result[index].roomId,
                                        roomName: result[index].roomName,
                                        chats: result[index].chats,
                                        count: countArr,
                                        usersDetail: user,
                                    }
                                    
                                    resultArr.push(oldResult);
                                    if (index == (length - 1)) {
                                        resolve({
                                            status: true,
                                            type: 'SUCCESS',
                                            msg: "ok",
                                            data: resultArr
                                        });
                                    }
                                }
                            });
                        });
                    } else {
                        resolve({
                            status: true,
                            type: 'NOTFOUND',
                            msg: "ok"
                        });
                    }
                }

            });
    });

}

const getMessageThreadFn = async (payload) => {
    return new Promise(async (resolve, reject) => {
        let { roomId } = payload;
        MessagesThread.aggregate([
            {
                $match: {
                    roomId,
                    isDeleted: 0,
                }
            }
            ,
            { $skip: payload.skip? payload.skip: 0 },
            { $limit:payload.limit? payload.limit:10 }
        ]).exec(function (err, result) {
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

module.exports = { getMessageFn, getMessageThreadFn }






 // await USERS.find({
                            //     _id: { $in: userIdArr }
                            // }, {
                            //     "picture": 1,
                            //     "cover_picture": 1,
                            //     "first_name": 1,
                            //     "last_name": 1,
                            //     "name": 1,
                            //     "role": 1,
                            //     "business_name": 1
                            // }).exec((errUser, resultDetails) => {

                            //     if (errUser) {
                            //         resolve({
                            //             status: false,
                            //             type: 'ERROR',
                            //             msg: errUser
                            //         });
                            //     } else {
                            //         console.log("1111111111111111111111111111111111111111111111111", resultDetails.length)

                            //         let oldResult = {};

                            //         if (resultDetails && resultDetails.length) {
                            //             const resultNewArr = resultDetails.map(obj => {
                            //                 if (obj['role'] && (obj['role'] == 'pro-basic' || obj['role'] == 'pro-premium')) {
                            //                     // console.log("obj -------------------------------------------> ", obj)

                            //                     let newObj = {
                            //                         role: obj['role'],
                            //                         picture: obj['picture'],
                            //                         cover_picture: obj['cover_picture'],
                            //                         _id: obj['_id'],
                            //                         business_name: obj['business_name'],
                            //                         name: obj['name'],
                            //                         picture_url: obj['picture_url'],
                            //                         cover_picture_url: obj['cover_picture_url'],
                            //                         businessLicence: 'dummy'
                            //                     }
                            //                     console.log("newObj -------------------------------------------> ", newObj)

                            //                     return newObj;
                            //                 } else {
                            //                     return obj;
                            //                 }
                            //             });

                            //             oldResult = {
                            //                 userIds: result[index].userIds,
                            //                 status: result[index].status,
                            //                 createdAt: result[index].createdAt,
                            //                 updatedAt: result[index].updatedAt,
                            //                 _id: result[index]._id,
                            //                 roomId: result[index].roomId,
                            //                 roomName: result[index].roomName,
                            //                 chats: result[index].chats,
                            //                 count: countArr,
                            //                 usersDetail: resultNewArr,
                            //             }

                            //             resultArr.push(oldResult);
                            //             if (index == (length - 1)) {
                            //                 resolve({
                            //                     status: true,
                            //                     type: 'SUCCESS',
                            //                     msg: "ok",
                            //                     data: resultArr
                            //                 });
                            //             }

                            //         } else {
                            //             console.log("else resultDetails ================================> ", resultDetails);

                            //             oldResult = {
                            //                 userIds: result[index].userIds,
                            //                 status: result[index].status,
                            //                 createdAt: result[index].createdAt,
                            //                 updatedAt: result[index].updatedAt,
                            //                 _id: result[index]._id,
                            //                 roomId: result[index].roomId,
                            //                 roomName: result[index].roomName,
                            //                 chats: result[index].chats,
                            //                 count: countArr,
                            //                 usersDetail: resultDetails,
                            //             }

                            //             resultArr.push(oldResult);
                            //             if (index == (length - 1)) {
                            //                 resolve({
                            //                     status: true,
                            //                     type: 'SUCCESS',
                            //                     msg: "ok",
                            //                     data: resultArr
                            //                 });
                            //             }
                            //         }

                            //         // let oldResult = {
                            //         //     userIds: result[index].userIds,
                            //         //     status: result[index].status,
                            //         //     createdAt: result[index].createdAt,
                            //         //     updatedAt: result[index].updatedAt,
                            //         //     _id: result[index]._id,
                            //         //     roomId: result[index].roomId,
                            //         //     roomName: result[index].roomName,
                            //         //     chats: result[index].chats,
                            //         //     count: countArr,
                            //         //     usersDetail: resultDetails,
                            //         // }
                            //         // resultArr.push(oldResult);
                            //         // if (index == (length - 1)) {
                            //         //     resolve({
                            //         //         status: true,
                            //         //         type: 'SUCCESS',
                            //         //         msg: "ok",
                            //         //         data: resultArr
                            //         //     });
                            //         // }
                            //     }
                            // });