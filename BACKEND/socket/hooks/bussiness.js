const UserModel = require('./../../models/User').User;
const BusinessModel = require('./../../models/Business').BusinessModel;
let mongoose = require('mongoose');
let ObjectId = mongoose.Types.ObjectId;

const getBussinessDetailsFn = async (payload) => {
    return new Promise(async (resolve, reject) => {
        console.log("payload==> ", payload);

        var queryAggregate = [
            {
                $match: {
                    user: ObjectId(payload.userId)
                }
            }
            ,   {
                $lookup: {
                    from: "users",
                    foreignField: "_id",
                    localField: "user",
                    as: "users"
                }
            }
            ,   {
                $unwind: "$users"
            }
            ,   {
                    $lookup: {
                        from: "businessnames",
                        foreignField: "_id",
                        localField: "name",
                        as: "bussinessName"
                    }
                }
            ,   {
                    $unwind: "$bussinessName"
                }
            ,   {
                    $lookup: {
                        from: "businesscategories",
                        foreignField: "_id",
                        localField: "category",
                        as: "bussinessCategory"
                    }
                }
            ,   {
                    $unwind: "$bussinessCategory"
                }
            
            ,   {
                    $project: {
                        _id: 1,
                        'hobbies':              "$users.hobbies" || "N/A",
                        'bussinessName':        "$bussinessName.name",
                        'bussinessCategory':    "$bussinessCategory.name",
                        // 'bussinessCategory.name': { $arrayElemAt: [ "$bussinessCategory.name", 0 ] }
                    }
                }
        ];

        BusinessModel.aggregate(queryAggregate).exec(async (err, result) => {
            if (err) {
                console.log("err ===> ", err)
                resolve({
                    status: false,
                    type: 'ERROR',
                    msg: err
                });
            } else {
                resolve({
                    status: true,
                    type: 'SUCCESS',
                    data: result[0],
                    msg: "ok"
                });
            }
        });

        // UserModel.find(payload, (err, result) => {
        //     if (err) {
        //         console.log("err ==>", err);
        //         resolve({
        //             status: false,
        //             msg: err
        //         });
        //     } else {
        //         resolve(result);
        //     }
        // });

    });

}

module.exports = { getBussinessDetailsFn }