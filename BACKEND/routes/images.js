var express = require('express');
var router = express.Router();
const Image = require('../models/Image').Image;
const Gallery = require('../models/Gallery').Gallery;
const User = require('../models/User').User;
var { IndConfigModel } = require('../models/Industry')

var formidable = require('formidable');
const GalleryView = require('../models/GalleryView').GalleryView;
const SearchLogs = require('../models/SearchLogs').SearchLogs;
const { MediabookItemModel } = require('../models/Mediabook.js');
var ExifImage = require('exif').ExifImage;
// var dateFormat = require('dateformat');
const fs = require('fs');
const path = require('path');
const commonConfig = require('../config/common');

const ImageCtrl = require("../controllers/images");

/* GET images listing. */
router.get('/', FUNC.Auth, function(req, res, next) {
    var user_id = '';
    var is_gallery = '';
    var is_gallery_add = '';
    var gallery_id = '';
    var is_xp = '0';
    if(typeof req.session.user._id != undefined){
        user_id = req.session.user._id;
    }
    if(req.query.is_gallery !== 'undefined' && req.query.is_gallery == 'true'){
        is_gallery = true;
    }
    if(req.query.xp !== 'undefined' && req.query.xp == 'true'){
        is_xp = '1';
    }
    var pageName = (is_xp == '1')?'MEDIA/XPs':'MEDIA/IMAGES & XPS';
    if(req.query.add_images !== 'undefined' && req.query.add_images == 'true'){
        is_gallery_add = true;
    }
    if(req.query.gallery !== 'undefined' && req.query.gallery != ''){
        gallery_id = req.query.gallery;
    }

    res.render("images/index",{user_id:user_id,isgallery:is_gallery,is_gallery_add:is_gallery_add, gallery_id:gallery_id,pageName:pageName,is_xp:is_xp});
});

router.get("/show/:id", FUNC.Auth, function(req, res, next) {
    Image.findOne({
        _id: req.params.id
    }, function(err, imageData) {
        if (err) {
            req.flash('error', 'Unable to find image details.');
            res.redirect("/image");
        } else {
            if(imageData) {
                res.render("images/show", {
                    image: imageData,
                    reg_Date:moment(imageData.created).format("MMM Do YYYY, hh:mm A")
                });
            } else {
                req.flash('error', 'Unable to find image details.');
                res.redirect("/image");
            }
        }
    });
});

router.get("/gallery/:id", FUNC.Auth, function(req, res, next) {
    res.render("images/index");
});

router.post('/status', FUNC.Auth, function(req, res, next) {
    var localData = {};
    var {
        id,
        status
    } = req.body;

    if(status == 'true'){
        localData.status = true;
    } else {
        localData.status = false;
    }

    Image.update({_id:ObjectId(id)}, {
        $set: localData
    }, function(err, result) {
        if (err) return next(err);
        if (result)
            res.status(200).json({
                message: `status changed ${status}`
            });
    });
});

router.post('/chart-data/', FUNC.Auth, function(req, res, next) {
    var todayDate = new Date();
    let last_30_date = new Date() - (30 * 60 * 60 * 24);
    todayDate.setMonth(todayDate.getMonth() - 1);
    last_30_date =  moment(todayDate).format("YYYY-MM-DD");
    start_date =  moment(new Date()).format("YYYY-MM-DD");
    var last_30_days_data = [];
    var last_months_data = [];
    var years_data = [];
    var todayDate1 = new Date();
    todayDate1.setFullYear(todayDate.getFullYear() - 1);
    var last_year_date =  moment(todayDate1).format("YYYY-MM-DD");
    var galleryImageList = [];
    var checkedImageList = [];
    var checkIds = [];
    var checkIds1 = [];
    if(req.body.checkIds) {
        checkIds = req.body.checkIds;
    }
    async.waterfall([
        function getGalleryList(callback){
            if(req.body.is_gallery){
                if(checkIds.length > 0) {
                    Image.find({"is_gallery": true, _id:{$in:checkIds}}, function(err, users) {
                        users.forEach(function(user) {
                            galleryImageList.push(user._id);
                            checkedImageList.push(user._id);
                        });
                        callback(null)
                      });
                } else {
                    Image.find({"is_gallery": true}, function(err, users) {
                        users.forEach(function(user) {
                            galleryImageList.push(user._id);
                        });
                        callback(null)
                    });
                }
            }else{
                if(checkIds.length > 0) {
                    Image.find({_id:{$in:checkIds}}, function(err, users) {
                        users.forEach(function(user) {
                            checkedImageList.push(user._id);
                        });
                        callback(null)
                    });
                } else {
                    callback(null)
                }

            }
        },
        function getLastDaysRecord(callback) {
            var matchup = {};
            if(req.body.is_gallery){

                matchup = { $match: {"created": {'$gt': new Date(last_30_date+'T00:00:00.000Z'), '$lt': new Date(start_date+'T23:59:59.000Z')},
                $and: [
                    { $or: [{image_id: { $in : galleryImageList }}] }
                ]
                } }

            }else{
                if(checkedImageList.length > 0) {
                    matchup = { $match: { "created": {'$gt': new Date(last_30_date+'T00:00:00.000Z'), '$lt': new Date(start_date+'T23:59:59.000Z')},
                    $and: [
                        { $or: [{image_id: { $in : checkedImageList }}] }
                    ]
                    } }
                } else {
                    matchup = { $match: {"created": {'$gt': new Date(last_30_date+'T00:00:00.000Z'), '$lt': new Date(start_date+'T23:59:59.000Z')}
                    } }
                }
            }
            GalleryView.aggregate([
                matchup,
                {
                    $group: {
                        _id: '$click_date',
                        totalViews: { $sum: "$views" },
                        totalClicks: { $sum: "$clicks" },
                    }
                }
            ]).cursor({}).exec()
				.on('data', data => {last_30_days_data.push(data)})
				.on('end', () => callback(null,last_30_days_data));
        },
        function getMonthRecord(last30Records,callback){
            var matchup = {};
            if(req.body.is_gallery){

                matchup = { $match: {"created": {'$gt': new Date(last_year_date+'T00:00:00.000Z'), '$lt': new Date(start_date+'T23:59:59.000Z')},
                $and: [
                    { $or: [{image_id: { $in : galleryImageList }}] }
                ]
                } }

            } else {

                if(checkedImageList.length > 0) {
                    matchup = { $match: {"created": {'$gt': new Date(last_year_date+'T00:00:00.000Z'), '$lt': new Date(start_date+'T23:59:59.000Z')},
                    $and: [
                        { $or: [{image_id: { $in : checkedImageList }}] }
                    ]
                    } }
                } else {
                    matchup = { $match: {"created": {'$gt': new Date(last_year_date+'T00:00:00.000Z'), '$lt': new Date(start_date+'T23:59:59.000Z')}
                    } }
                }

            }
            GalleryView.aggregate([
                matchup,
                {
                    $group: {
                        _id: {month: { $month: "$created" }},
                        totalViews: { $sum: "$views" },
                        totalClicks: { $sum: "$clicks" }
                    }
                }
            ]).cursor({}).exec()
			.on('data', data => {last_months_data.push(data)})
			.on('end', () => callback(null));
        },
        function getYearRecord(callback){
            var matchup = {};
            if(req.body.is_gallery){
                GalleryView.aggregate([
                    { $match: { image_id: { $in : galleryImageList  }
                    } },
                    {
                        $group: {
                            _id: {year: { $year: "$created" }},
                            totalViews: { $sum: "$views" },
                            totalClicks: { $sum: "$clicks" }
                        }
                    }
                ]).cursor({}).exec()
				.on('data', data => {years_data.push(data)})
				.on('end', () => callback(null));
            }else{
                if(checkedImageList.length > 0) {
                    GalleryView.aggregate([
                        {
                            $match: {image_id:{$in:checkedImageList} }
                        },
                        {
                            $group: {
                                _id: {year: { $year: "$created" }},
                                totalViews: { $sum: "$views" },
                                totalClicks: { $sum: "$clicks" }
                            }
                        }
                    ]).cursor({}).exec()
					.on('data', data => {years_data.push(data)})
					.on('end', () => callback(null));
                } else {
                    GalleryView.aggregate([
                        {
                            $group: {
                                _id: {year: { $year: "$created" }},
                                totalViews: { $sum: "$views" },
                                totalClicks: { $sum: "$clicks" }
                            }
                        }
                    ]).cursor({}).exec()
					.on('data', data => {years_data.push(data)})
					.on('end', () => callback(null));
                }

            }
        }
    ], function (err,result) {
        res.json({'status':'true','last_30_days_data':last_30_days_data,'last_months_data':last_months_data,'years_data':years_data});
    });
});

//for destroy filters session data
router.post('/unset-filter/', FUNC.Auth, function(req, res, next) {
    res.json({'status':'true'});
});

router.all('/imagesajax', FUNC.Auth, function(req, res, next) {

    
    var reqData = req.body;
    var queryParam = req.query;
    var searchString = reqData.search_string 
   
    var columnNo = (reqData.order[0] != undefined) ?parseInt(reqData.order[0].column):'';
    var user_id = '';
    var filter_data = {};
    is_gallery_add = false;
    if(typeof queryParam.is_gallery_add != 'undefined' && queryParam.is_gallery_add == 'true'){
        is_gallery_add = true;
    }

    if(queryParam.user_id != 'undefined'){
        user_id = queryParam.user_id;
    }
    var is_gallery = false;
    if(typeof queryParam.is_gallery != 'undefined' && queryParam.is_gallery == 'true'){
        is_gallery = true;
    }
    var img_status = false;
    if(typeof queryParam.img_status != 'undefined' && queryParam.img_status != '' && queryParam.img_status != 'all'){
        img_status = queryParam.img_status;
    }


    var rows_selected = [];
    if(typeof queryParam.rows_selected != 'undefined' && queryParam.rows_selected != ''){
        rows_selected = queryParam.rows_selected.split(',');
        rows_selected = rows_selected.map(item => ObjectId(item));
    }
    //reset filters when clicks on All
    if( typeof queryParam.is_all_filter != 'undefined' && queryParam.is_all_filter != ''){
        filter_data.is_adactive = false;
        filter_data.is_banner = false;
        filter_data.is_organic = false;
        req.session.filter_data = filter_data;
    }

    var is_banner = false;
    var bannerField=0;
    if(typeof queryParam.is_banner != 'undefined'){
        if (queryParam.is_banner == '1'){
            is_banner = true;
            bannerField=1;
            filter_data.is_banner = is_banner;
        }
        else if (queryParam.is_banner == '2'){
            is_banner = false;
            bannerField=1;
            filter_data.is_banner = false;
        }
 
        
        filter_data.is_organic = false;
        filter_data.is_adactive = false;
        req.session.filter_data = filter_data;
    }
    var userType='all';
    if(queryParam.userType != 'undefined'){
        userType = queryParam.userType;
    }

    var is_without_title = false;
    var is_staging=false;
    if(typeof queryParam.is_without_title != 'undefined' && queryParam.is_without_title == '1'){
        is_without_title = true;
        filter_data.is_banner = false;
        filter_data.is_organic = false;
        filter_data.is_adactive = false;
        req.session.filter_data = filter_data;
    }
    if(typeof queryParam.is_staging != 'undefined' && queryParam.is_staging == '1'){
        is_staging = true;
        filter_data.is_banner = false;
        filter_data.is_organic = false;
        filter_data.is_adactive = false;
        req.session.filter_data = filter_data;
    }

    var is_xp = false;
    if(typeof queryParam.is_xp != 'undefined' && queryParam.is_xp == '1'){
        is_xp = true;
        filter_data.is_banner = false;
        filter_data.is_organic = false;
        filter_data.is_adactive = false;
        req.session.filter_data = filter_data;
    }
    var is_organic = false;
    if(typeof queryParam.is_organic != 'undefined' && queryParam.is_organic == '1'){
        is_organic = true;
        filter_data.is_organic = is_organic;
        filter_data.is_banner = false;
        filter_data.is_adactive = false;
        req.session.filter_data = filter_data;
    }

    var is_adactive = false;
    if(typeof queryParam.is_adactive != 'undefined' && queryParam.is_adactive == '1'){
        is_adactive = true;
        filter_data.is_adactive = is_adactive;
        filter_data.is_banner = false;
        filter_data.is_organic = false;
        req.session.filter_data = filter_data;
    }
    var images_with_issues = false;
    if(typeof queryParam.images_with_issues != 'undefined' && queryParam.images_with_issues == '1'){
        images_with_issues = true;
        filter_data.is_adactive = false;
        filter_data.is_banner = false;
        filter_data.is_organic = false;
        req.session.filter_data = filter_data;
    }

    if(req.session.filter_data) {
        if(req.session.filter_data.is_banner) {
            is_banner = true;
        }
        if(req.session.filter_data.is_adactive) {
            is_adactive = true;
        }
        if(req.session.filter_data.is_organic) {
            is_organic = true;
        }
    }


    var start_date = "";
    if( typeof queryParam.start_date != 'undefined' && queryParam.start_date != ''){
        start_date = queryParam.start_date;
    }
    var end_date = "";
    if(typeof queryParam.end_date != 'undefined' && queryParam.end_date != ''){
        end_date = queryParam.end_date;
    }
    var is_last_day = false;
    if(typeof queryParam.is_last_day != 'undefined' && queryParam.is_last_day){
        is_last_day = true;
    }
    var date_today = new Date();
    var customeStartDate = '';
    var customeEndDate = '';
    var search_criteria = "";
    if(typeof queryParam.search_criteria != 'undefined' && queryParam.search_criteria != ''){
        search_criteria = queryParam.search_criteria;
    }

    var search_string = "";
    if(typeof queryParam.search_string != 'undefined' && queryParam.search_string != ''){
        search_string = queryParam.search_string;
    }

    var sortOrder = reqData.order[0].dir=='desc'?-1:1;

    switch (columnNo) {
        // case 1:
        //     var sortCond = { $sort: { "title": sortOrder } };
        // break;
        case 3: 
              var sortCond = { $sort: { "seq": sortOrder } };
        break;
        case 6:  
             var sortCond = { $sort: { "subject": sortOrder } };
        break;
        
        case 7: 
             var sortCond = { $sort: { "is_alert": sortOrder } };
        break;
        case 8:  
              var sortCond = { $sort: { "description": sortOrder } };
        break;
        case 11: //
             var sortCond = { $sort: { "author_id.business.business_name.name": sortOrder } };
        break;
        case 12: //
             var sortCond = { $sort: { "author_id.business.industry.name": sortOrder } };
        break;
        case 13://
            var sortCond = { $sort: { "author_id.business.pro_category.name": sortOrder } };
            break;
        // case 14:
        //     var sortCond = { $sort: { "pro_subcategory": sortOrder } };
        //     break;
        case 15:
            var sortCond = { $sort: { "author_id.UID": sortOrder } };
            break;
        case 17:
            var sortCond = { $sort: { "tags": sortOrder,"created": sortOrder } };
            break;
        case 18://
        var sortCond = { $sort: { "tags_external": sortOrder,"created": sortOrder } };
        break;

        case 19://
        var sortCond = { $sort: { "is_banner": sortOrder } };
        break;
        case 20://
        var sortCond = { $sort: { "created": sortOrder } };
        break;
      
        

        // case 4: 
        //     var sortCond = { $sort: { "title_sort": sortOrder,"created": sortOrder } };
        // break;
        // case 5:
        //     var sortCond = { $sort: { "is_banner": sortOrder } };
        // break;
        // case 7:
        //     var sortCond = { $sort: { "created": sortOrder } };
        // break;
        // case 8:
        //     var sortCond = { $sort: { "file_name": sortOrder } };
        // break;
        // case 9:
        //     var sortCond = { $sort: { "file_type": sortOrder } };
        // break;
        // case 10:
        //     var sortCond = { $sort: { "dimensions": sortOrder } };
        // break;
        
        // case 14:
        //     var sortCond = { $sort: { "tags": sortOrder,"created": sortOrder } };
        // break;
       
        // case 16:
        //     var sortCond = { $sort: { "promotion_title": sortOrder,"created": sortOrder } };
        // break;
        
        
        // case 22:
        //     var sortCond = { $sort: { "total_click": sortOrder } };
        // break;
        // case 23:
        //     var sortCond = { $sort: { "total_view": sortOrder } };
        // break;
        // case 24:
        //     var sortCond = { $sort: { "total_like": sortOrder } };
        // break;
        // case 25:
        //     var sortCond = { $sort: { "total_shares": sortOrder } };
        // break;
        // case 26:
        //     var sortCond = { $sort: { "total_saves": sortOrder } };
        // break;
        // case 28:
        //     var sortCond = { $sort: { "total_comment": sortOrder } };
        // break;
        // case 29:
        //     var sortCond = { $sort: { "author": sortOrder } };
        // break;
       
        default:
            var sortCond = { $sort: { "created": sortOrder } };
            break;
    }

    var lookupCond = {
        $lookup: {
            from: "users",
            localField: "author_id",
            foreignField: "_id",
            as: "author_name"
        }
    };
    var lookupArray = [
        {
          $lookup: {
            from: "users",
            as: "author_id",
            let: { author_id: "$author_id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: ["$$author_id", "$_id"],
                  },
                },
              },
              {
                $project: {
                  business: 1,
                  first_name:1,
                  last_name:1,
                  username:1,
                  role:1,
                  UID:1
                },
              },
              {
                $lookup: {
                  from: "businesses",
                  as: "business",
                  let: { business_id: "$business" },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $eq: [
                            "$$business_id",
                            "$_id",
                          ],
                        },
                      },
                    },
                    {
                      $project: {
                        business_name: "$name",
                        industry: 1,
                        pro_category: "$category",
                        pro_subcategory: "$subcategory",
                      },
                    },
                    {
                      $lookup: {
                        from: "industries",
                        as: "industry",
                        let: {
                          industry_id: "$industry",
                        },
                        pipeline: [
                          {
                            $match: {
                              $expr: {
                                $eq: [
                                  "$$industry_id",
                                  "$_id",
                                ],
                              },
                            },
                          },
                          {
                            $project: {
                              name: 1,//{ $toLower: "$name" },
                            },
                          },
                        ],
                      },
                    },
                    {
                      $lookup: {
                        from: "businessnames",
                        as: "business_name",
                        let: {
                          business_id: "$business_name",
                        },
                        pipeline: [
                          {
                            $match: {
                              $expr: {
                                $eq: [
                                  "$$business_id",
                                  "$_id",
                                ],
                              },
                            },
                          },
                          {
                            $project: {
                              name:1,// { $toLower: "$name" },
                            },
                          },
                        ],
                      },
                    },
                    {
                      $lookup: {
                        from: "businesscategories",
                        as: "pro_category",
                        let: {
                          pro_category: "$pro_category",
                        },
                        pipeline: [
                          {
                            $match: {
                              $expr: {
                                $eq: [
                                  "$$pro_category",
                                  "$_id",
                                ],
                              },
                            },
                          },
                          {
                            $project: {
                              name: 1,//{ $toLower: "$name" },
                            },
                          },
                        ],
                      },
                    },
                    {
                      $lookup: {
                        from: "businesssubcategories",
                        as: "pro_subcategory",
                        let: {
                          pro_subcategory:
                            "$pro_subcategory",
                        },
                        pipeline: [
                          {
                            $match: {
                              $expr: {
                                $eq: [
                                  "$$pro_subcategory",
                                  "$_id",
                                ],
                              },
                            },
                          },
                          {
                            $project: {
                              name:1,// { $toLower: "$name" },
                            },
                          },
                        ],
                      },
                    },
                    {
                        $unwind: {
                          path: "$UID",
                          preserveNullAndEmptyArrays: true,
                        },
                      },
                    {
                      $unwind: {
                        path: "$industry",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                    {
                      $unwind: {
                        path: "$pro_subcategory",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                    {
                      $unwind: {
                        path: "$business_name",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                    {
                      $unwind: {
                        path: "$pro_category",
                        preserveNullAndEmptyArrays: true,
                      },
                    },
                  ],
                },
              },
              {
                $unwind: {
                  path: "$business",
                  preserveNullAndEmptyArrays: true,
                },
              },
            ],
          },
        },
        {
          $unwind: {
            path: "$author_id",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $match: {
            is_deleted: false,
            is_gallery: false,
            ...(userType === "users"
            ? { "author_id.business.business_name.name": { $exists: false } } // Users without business names
            : userType === "pros"
            ? { "author_id.business.business_name.name": { $exists: true } } // Pros with business names
            : userType === "ops"
            ? { "author_id.role": "ops" } // Ops team
            : {} // No condition for "all"
          ),
          },
        },
       sortCond
      ]

    // var matchCond = {
    //     $match : {
    //         "is_deleted":false,
    //         is_gallery:is_gallery
    //     }
    // };

    // if(is_without_title) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted": false,
    //             is_gallery: is_gallery,
    //             $and: [{
    //                 "$or": [{
    //                     subject: {"$exists" : false}
    //                 }, {
    //                     subject: {"$eq" : ""}
    //                 }]
    //             },{
    //                 "$or": [{
    //                     title: {"$exists" : false}
    //                 }, {
    //                     title: {"$eq" : ""}
    //                 }]
    //             }]
    //         }
    //     };
    // }
    // if(is_staging) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted": false,
    //             is_gallery: is_gallery,
    //             $and: [{
    //                 "$or": [{
    //                     subject: {"$exists" : false}
    //                 }, {
    //                     subject: {"$eq" : ""}
    //                 }]
    //             },{
    //                 "$or": [{
    //                     description: {"$exists" : false}
    //                 }, {
    //                     description: {"$eq" : ""}
    //                 }]
    //             }]
    //         }
    //     };
    // }
    // if(is_banner) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted":false,
    //              is_banner:is_banner,
    //         }
    //     };
    // }

    // if(is_xp) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted":false,
    //             is_gallery:is_gallery,
    //             subject : {"$exists" : true, "$ne" : ""}
    //         }
    //     };
    // }
    // if(is_organic) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted":false,
    //             is_gallery:is_gallery,
    //             image_type:'Organic',
    //         }
    //     };
    // }
    // if(is_adactive) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted":false,
    //             is_gallery:is_gallery,
    //             is_promotion:true,
    //         }
    //     };
    // }
    // if(img_status) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted":false,
    //             is_gallery:is_gallery,
    //             image_status:img_status,
    //         }
    //     };
    // }
    // if(is_gallery_add) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted":false,
    //             is_gallery:is_gallery,
    //             image_status:"Published",
    //         }
    //     };
    // }

    // if(images_with_issues) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted": false,
    //             is_gallery: is_gallery,
    //             $or: [{
    //                 "$or": [{
    //                     seq: {"$exists" : false}
    //                 }, {
    //                     seq: {"$eq" : ""}
    //                 }]
    //             }]
    //         }
    //     };
    // }

    let matchConditions = {
        "is_deleted": false, // Always include this condition
    }
    if (img_status=='Staging') {
        matchConditions["image_status"] = img_status;
    } else if (img_status=='Published') {
        matchConditions["image_status"] = { $ne: "Staging" };
    }

    if (bannerField=='1') {
        matchConditions["is_banner"] = is_banner;
    }  
    if (userType === 'users') {
        matchConditions["author_id.business.business_name.name"] = { $exists: false };
    } else if (userType === 'pros') {
        matchConditions["author_id.business.business_name.name"] = { $exists: true };
    }

    
    var matchCond = { $match: matchConditions };

    var username = '';
    User.findOne({'role':'access'},function (err,res) {
        username = res.first_name+' '+res.last_name;
    })

    if( search_string!=undefined && search_string!="" ){
        search_string = search_string.replace("+", "");
        searchString = search_string.replace(/[()]/g, "");
        if(search_criteria.length == 0) {
            search_criteria = 'all';
        }
        if(search_criteria.includes("all")) {
            var or_condition = [
                          //  {title: new RegExp((searchString).trim(), 'i') },
                            {subject: new RegExp((searchString).trim(), 'i') },
                            {tags: new RegExp((searchString).trim(), 'i') },
                            {tags_external: new RegExp((searchString).trim(), 'i') },
                            {promotion_title: new RegExp((searchString).trim(), 'i')},
                            {author: new RegExp((searchString).trim(), 'i')},
                            {description: new RegExp((searchString).trim(), 'i')},
                            {comments: new RegExp((searchString).trim(), 'i')},
                            {"notes.description": new RegExp((searchString).trim(), 'i')},
                            {"author_id.business.industry.name": new RegExp((searchString).trim(), 'i') },
                            {"author_id.business.pro_category.name": new RegExp((searchString).trim(), 'i') },
                            {"author_id.business.pro_subcategory.name": new RegExp((searchString).trim(), 'i') },
                            {"author_id.business.business_name.name": new RegExp((searchString).trim(), 'i') },
                           // {"seq": new RegExp((searchString).trim(), 'i') },
                        ] ;

                       
                            var objs =  {"seq": parseInt(searchString.trim(), 10) };
                            or_condition.push(objs);
            
                            // var objs =  {
                            //     $expr: {
                            //       $regexMatch: {
                            //         input: { $concat: ["IM-", { $toString: "$seq" }] }, // Convert seq to string and add prefix
                            //         regex: searchString.trim(),
                            //         options: "i"
                            //       }
                            //     }
                            //   }
                            // or_condition.push(objs);
                       
        } else {
            //all_subject_tags_tag_external_description_notes_image_id_industry_pro_category_pro_sub_category_pro_business_name
           var or_condition = [];
            // if(search_criteria.includes("title")) {
            //     var objs = {title: new RegExp((searchString).trim(), 'i') }
            //     or_condition.push(objs);
            // }
            
            if(search_criteria.includes("subject")) {
                var objs = {subject: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("tags")) {
                var objs = {tags: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("tag_external")) {
                var objs = {tags_external: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("labels")) {
                var objs = {promotion_title: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("author")) {
                var objs = {author: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("description")) {
                var objs = {description: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("comments")) {
                var objs = {comments: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("notes")) {
                var objs = {"notes.description": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("industry")) {
                var objs = {"author_id.business.industry.name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("pro_category")) {
                var objs = {"author_id.business.pro_category.name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("pro_sub_category")) {
                var objs = {"author_id.business.pro_subcategory.name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("pro_business_name")) {
                var objs = {"author_id.business.business_name.name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("image_id")) {
                var objs =  {"seq": parseInt(searchString.trim(), 10) }
                or_condition.push(objs);

                // var objs =  {
                //     $expr: {
                //       $regexMatch: {
                //         input: { $concat: ["IM-", { $toString: "$seq" }] }, // Convert seq to string and add prefix
                //         regex: searchString.trim(),
                //         options: "i"
                //       }
                //     }
                //   }
                // or_condition.push(objs);
            }
        }

        let matchConditions = {
            "is_deleted": false, // Always include this condition
        }
        if (img_status=='Staging') {
            matchConditions["image_status"] = img_status;
        } else if (img_status=='Published') {
            matchConditions["image_status"] = { $ne: "Staging" };
        }
    
        if (bannerField=='1') {
            matchConditions["is_banner"] = is_banner;
        }  
        if (userType === 'users') {
            matchConditions["author_id.business.business_name.name"] = { $exists: false };
        } else if (userType === 'pros') {
            matchConditions["author_id.business.business_name.name"] = { $exists: true };
        }
        matchConditions["$or"] = or_condition;
        var matchCond = { $match: matchConditions };


        // if(is_xp) {
        //     var matchCond = {
        //         $match : {
        //             "is_deleted":false,
        //             is_gallery:is_gallery,
        //             subject : {"$exists" : true, "$ne" : ""},
        //             $or : or_condition
        //         }
        //     };
        // }

        // if(is_without_title) {
        //     var matchCond = {
        //         $match : {
        //             "is_deleted": false,
        //             is_gallery: is_gallery,
        //             $and: [{
        //                 "$or": [{
        //                     subject: {"$exists" : false}
        //                 }, {
        //                     subject: {"$eq" : ""}
        //                 }]
        //             },{
        //                 "$or": [{
        //                     title: {"$exists" : false}
        //                 }, {
        //                     title: {"$eq" : ""}
        //                 }]
        //             }],
        //             $or : or_condition
        //         }
        //     };
        // }

        // if(is_banner) {
        //     var matchCond = {
        //         $match :
        //             {
        //                 "is_deleted":false,
        //                 is_gallery:is_gallery,
        //                 is_banner:is_banner,
        //                 $or : or_condition
        //             }
        //     };
        // }
        // if(is_organic) {
        //     var matchCond = {
        //         $match :
        //             {
        //                 "is_deleted":false,
        //                 is_gallery:is_gallery,
        //                 image_type:'Organic',
        //                 $or : or_condition
        //             }
        //     };
        // }
        // if(is_adactive) {
        //     var matchCond = {
        //         $match :
        //             {
        //                 "is_deleted":false,
        //                 is_gallery:is_gallery,
        //                 is_promotion:true,
        //                 $or : or_condition
        //             }
        //     };
        // }
        // if(img_status) {
        //     var matchCond = {
        //         $match :
        //             {
        //                 "is_deleted":false,
        //                 is_gallery:is_gallery,
        //                 image_status:img_status,
        //                 $or : or_condition
        //             }
        //     };
        // }
        // if(images_with_issues) {
        //     var matchCond = {
        //         $match : {
        //             "is_deleted": false,
        //             is_gallery: is_gallery,
        //             $or : or_condition.concat([{
        //                 "$or": [{
        //                     seq: {"$exists" : false}
        //                 }, {
        //                     seq: {"$eq" : ""}
        //                 }]
        //             }])
        //         }
        //     };
        // }
    }

    // if(typeof queryParam.is_selected != 'undefined' && queryParam.is_selected == 1) {
    //     var matchCond = {
    //         $match : {
    //             "is_deleted":false,
    //             is_gallery:is_gallery,
    //             "_id": { $in: rows_selected }
    //         }
    //     };
    // }
    queryAggregate = [
        // lookupCond,
        ...lookupArray,
        matchCond,
        sortCond
    ];

    var total = 0;
    var duplicateImages = [];
    var response = {};
	response.draw = 0;
	if(  reqData.draw !=undefined  ){
		response.draw = parseInt(reqData.draw) + 1;
	}
	response.recordsTotal= total;
	response.recordsFiltered= total;
    response.data	= new Array();
    var imgData	= new Array();
	var skip = parseInt(reqData.start);
    var serial_no =skip + 1;
    var limit = parseInt(reqData.length);

    async.waterfall([
    
         
        function (callback){
            Image.aggregate([
                // lookupCond,
                ...lookupArray,

				
                matchCond,
				{
                    $facet: {
                        totalRecords: [
                            { $count: "total" } // Count the total number of matching documents
                        ],
                        data: [
                            { 
                                $project: {
                                    _id: 1,
                                    created: 1,
                                    is_promotion: 1,
                                    is_banner: 1,
                                    notes: 1,
                                    is_alert: 1,
                                    ad_campaign_type: 1,
                                    title: 1,
                                    seq: {
                                        $concat: ["IM-", { $toLower: "$seq" }]
                                    },
                                    file_name: 1,
                                    file_type: 1,
                                    dimensions: 1,
                                    file_size: 1,
                                    industry: 1,
                                    category: 1,
                                    image_type: 1,
                                    tags: 1,
                                    tags_external: 1,
                                    image_status: 1,
                                    promotion_title: 1,
                                    total_like: 1,
                                    subject: 1,
                                     author: 1,
                                    description: 1,
                                     picture: 1,
                                    is_gallery: 1,
                                    is_deleted: 1,
                                    UID:"$author_id.UID",
                                    first_name:"$author_id.first_name",
                                    last_name:"$author_id.last_name",
                                    username:"$author_id.username",
                                    proindustry: "$author_id.business.industry.name",
                                    business_name: "$author_id.business.business_name.name",
                                    pro_category: "$author_id.business.pro_category.name",
                                    pro_subcategory: "$author_id.business.pro_subcategory.name",
                                    file_name_sort: { $toLower: "$file_name" },
                                    title_sort: { $toLower: "$title" },
                                    category_sort: { $toLower: "$category" },
                                    image_type_sort: { $toLower: "$image_type" },
                                    tags_sort: { $toLower: "$tags" },
                                    tags_external_sort: { $toLower: "$tags_external" },
                                    image_status_sort: { $toLower: "$image_status" },
                                    author_sort: { $toLower: "$author" },
                                    subject_sort: { $toLower: "$subject" }
                                }
                            },
                            { $skip: skip }, // Apply pagination
                            { $limit: limit }
                        ]
                    }
                }
            ]).exec((err, results) => {
                if (err) {
                    return callback(err);
                }
               // console.log('abid');
               
            
                // Extract results from $facet
                const total = results[0]?.totalRecords[0]?.total || 0;
                const imgData = results[0]?.data || [];
            
                response.recordsTotal = total;
                response.recordsFiltered = total;
               // console.log(imgData);
                callback(null, imgData);
            });
        }
    ], function(err,imgData) {
        console.log(err);
        if(err) { res.status(400).json( JSON.parse( JSON.stringify(response) ) ); }
   
        async.eachSeries(imgData, function(value, outCb){
            var totalClicks = 0;
            var totalViews = 0;
            var temp =[];
            async.waterfall([
                function getCounterForReport(innerCallback) {
                    
                        innerCallback(null);
                    
                }
            ], function (err) {
                var picture_url = ' <a href="'+process.env.AWS_IMAGE_URL+value.picture+'" title="Image" class="image-popup"> <img src="'+process.env.AWS_IMAGE_URL_375+value.picture+'" style="width:120px; " > </a>';
                var actionHtml = '<div class="button-list">';

                var picture_thumb =  process.env.AWS_IMAGE_URL_125+value.picture+'?ref_id='+value._id;

                var picture_small =  process.env.AWS_IMAGE_URL_375+value.picture+'?ref_id='+value._id;

                var picture_medium = process.env.AWS_IMAGE_URL_458+value.picture+'?ref_id='+value._id;
                
                var picture_large = process.env.AWS_IMAGE_URL_800+value.picture+'?ref_id='+value._id;

                if(value.is_gallery){
                    actionHtml += '<a href="/gallery/'+value._id+'" data-bs-toggle="tooltip" title="Gallery Images" class="btn btn-icon waves-effect btn-inverse waves-light open-form-popup" data-id="'+value._id+'"  ><i class="glyphicon  glyphicon-picture"></i></a>';
                }

                actionHtml += '\n\<a href="/image/edit/'+value._id+'" class="btn btn-icon waves-effect btn-info waves-light open-form-popup" data-id="'+value._id+'" data-bs-toggle="tooltip" title="Edit"  ><i class="glyphicon  glyphicon-edit"></i></a>\n\<a href="/image/delete/'+value._id+'" class="btn btn-icon waves-effect btn-danger waves-light delete_button" data-bs-toggle="tooltip" title="Delete" data-id="'+value._id+'"  ><i class="glyphicon glyphicon-trash"></i></a></div>';
                var created_date = FUNC.date_formate_new(moment(value.created).tz('America/Los_Angeles'))
                
                // var age = '0 We';
                // var dt1 = new Date(value.created);
                // var dt2 = new Date();
                // age = FUNC.diff_dates(dt1, dt2);
                var image_type  =   (value.is_promotion)?'Paid ad image':'Organic';
                var checkBoxs = '<td class="bs-checkbox "> <input class="checkBoxClass" data-index="'+value._id+'" name="btSelectItem[]" type="checkbox" value="'+value._id+'" data-status="'+value.image_status+'"> </td>';
                if(value.is_banner){
                    image_type  +=  ' <br/> (Banner)';
                }
             //   value.file_size = (value.file_size)? parseFloat(value.file_size.match(/\d+\.\d+/)[0]).toFixed(2) + ' MB':'';
		     value.file_size = (value.file_size)? parseFloat(typeof value.file_size.match(/\d+\.\d+/)?.[0]!== 'undefined' ? value.file_size.match(/\d+\.\d+/)?.[0] : '1' ).toFixed(2) + ' MB':''; 
               
                var value_notes_text = 'Add Notes';
                if(value.notes && value.notes.length > 0) {
                        var getValuefor = value.notes.length - 1;
                    if(value.notes[getValuefor]) {
                        var txtx = value.notes[getValuefor].description;
                        if(txtx) {
                            value_notes_text = txtx;
                        }
                    }
                }

                var usedStories = '';
                // add used story id
                if(value.used_stories && value.used_stories.length > 0) {
                    value.used_stories.forEach(element => {
                        usedStories += '<a href="'+process.env.WP_API_URL+'wp-admin/post.php?post='+element.story_id+'&action=edit" target="_blank">ST-'+element.story_id+'<a>'+'<br>';
                    });
                }
                var is_banner = (value.is_banner)?'Yes':'No';
                var is_alert = (value.is_alert && value.is_alert == 'Y')?'<label class="alert-label">On</label>':'Off';
                var ad_campaign_type = (value.ad_campaign_type)?value.ad_campaign_type:'NA';
                var title = '\n\<a href="/image/edit/'+value._id+'"  title="Edit"  ><p class="tags_td">'+value.title+'</p></a>';
                temp[0] = checkBoxs;
                temp[1] = '<td><a class="btn-sm" href="/image/edit/'+value._id+'"><i class="fa fa-pencil"></i></a></td>';
                temp[2] = picture_url;
                temp[3] = (value.seq)?"<div class='w-100 text-left'>"+value.seq+"</div>":'';
              

                if(value.subject=='' && value.description=='')
                {
                    temp[4] = 
                    `<td style="overflow: visible;"><div class="dropdown view-dropdown" style="width: 90px;text-align: left;color:red;">
                        <a id = "dLabel" role = "button" data-bs-toggle="dropdown" class="headerDropdown d-block" alt="Staging status" title="Staging status">
                        <span class="filterName" style="color:red">Staging</span>
                        
                    </div></td>`;
                }else{
                temp[4] = 
                `<td style="overflow: visible;"><div class="dropdown view-dropdown" style="width: 90px;text-align: left;">
                    <a id = "dLabel" role = "button" data-bs-toggle="dropdown" class="headerDropdown d-block">
                    <span class="filterName">Copy</span>
                    <span class="caret"></span><label class="copied-tooltip">Copied</label></a>
                    <ul class="dropdown-menu multi-level" role="menu" aria-labelledby="dropdownMenu" style="width: 100%;min-width: 150px;left: 0;">
                        <li><a onclick="copyUrl(this)" value="${picture_thumb}" >Thumb</a></li>
                        <li><a onclick="copyUrl(this)" value="${picture_small}" >Small</a></li>
                        <li><a onclick="copyUrl(this)" value="${picture_medium}" >Medium</a></li>
                        <li><a onclick="copyUrl(this)" value="${picture_large}" >Large</a></li>
                    </ul>
                </div></td>`;
                }
                var proUser1='';
                if(value.promotion_title){
                    proUser1='Basic';
                }
                temp[5] = (value.image_status)?'<div class="img_status_td text-center">'+value.image_status+'</div>':'<div class="img_status_td text-left">Staging</div>';
                temp[6] = (value.subject)?'<p class="text-left">'+value.subject+' </p>':'';
                temp[7] = '<p class="tags_td text-left">'+value.description+'<p>';
                temp[8] = '<div class="text-center"><span class="is_alert">'+is_alert+'</span></div>';
                temp[9] = '<p class="openNotesPop text-left" data-id="'+value._id+'">'+value_notes_text+'<p>';
                var proUser='User Basic';
                if(value.promotion_title || value.business_name){
                  proUser='Pro Basic';
                } else if(value.industry || value.UID.includes('Ops-')){
                    proUser='Ops Team';
                }
              temp[10] = "<div class='text-left'>"+proUser+"</div>";
                temp[11] = '<div class="labels_td w-125 text-left">'+(value.business_name)?value.business_name:""+'<div>';
               // temp[8] = '<div class="text-left">'+proUser1+'</div>';
                temp[12] = '<div class="text-left  ">'+value.industry !== '' ? value.industry : (value.proindustry !== '' ? value.proindustry : value.category)+'</div>';
                temp[13] = '<div class="text-left  w-125">'+(value.pro_category)?value.pro_category:""+'</div>';//category
                temp[14] = '<div class="text-left  w-125">'+(value.pro_subcategory)?value.pro_subcategory:""+'</div>';//subcategory
               
                temp[15] = '<div class="text-left ">'+value.UID+'</div>';//user id user name
                temp[16] = '<div class="text-left  w-125">'+value.first_name+' '+value.last_name+'</div>';
                 
               
                temp[17] = '<div class="tags_td text-left">'+value.tags+'</div>';
                temp[18] = (value.tags_external)?'<div class="tags_td ext_tag text-left">'+value.tags_external+'</div>':'';
               //abid temp[5] = '<div class="text-left"><span>'+title+'</span></div>';
                temp[19] = "<div class='text-center'>"+is_banner+"</div>";
               // temp[7] =  "<div class='text-center'>"+age+"</div>";
                temp[20] = "<div class='text-center w-125'><span style='white-space: pre;'>"+created_date+"</span></div>";
               // temp[13] = '<div class="text-left"><a title="'+value.file_name+'" href="'+process.env.AWS_IMAGE_URL+value.picture+'" class="text-left" download>'+value.file_name+'</a></div>';
                 temp[21] = (value.file_type)?"<div class='text-left'>"+"WEBP"+"</div>" :'';
                //temp[11] = (value.dimensions)?"<div class='text-center'>"+value.dimensions+"</div>":'';
                temp[22] = (value.file_size)?"<div class='text-center w-100'>"+value.file_size.replace("MB","")+"</div>":'';
                

                //temp[14] = (value.image_type)?"<div class='text-left'>"+value.image_type+"</div>":'';
               

                
                temp[23] = "<div class='text-center'>"+ad_campaign_type+"</div>";
                
               // temp[24] = '<p class="tags_td text-left">'+usedStories+'</p>';
                // temp[25] = "<div class='text-center'>"+((value.total_comment)?value.total_comment:0)+"</div>";
                
                
                response.data.push(temp);
                serial_no++;
                outCb(null);
            });
		},
        function(err)
        {
             
            res.json( JSON.parse( JSON.stringify(response) ));
        });
    });
});

router.get('/add', FUNC.Auth, function(req, res, next) {
    res.render("images/add", {
        data: {}
    });
});

router.post('/add', FUNC.Auth, function(req, res, next) {
    var form = new formidable.IncomingForm();
    form.parse(req, function(err, fields, files) {

        var localData = {};
        var files1 = [];
        var datafiles = files;
        localData.status = true;

        localData.tags = fields.tags.replace(/,/gi,', ');
        localData.link = fields.link;
        localData.description = fields.description;
        localData.title = fields.title;
        localData.category = fields.category;
        localData.is_promotion = fields.is_promotion;
        localData.promotion_title = fields.promotion_title;
        localData.author_id = req.session.user._id;
        //localData.is_banner = fields.is_banner;
        localData.is_banner = 0;
        localData.is_gallery = fields.is_gallery;
        var image_width =   0;
        var image_height =   0;
        var is_banner =   false;
        files1.push(files.picture);
        if (files1.length > 0 && files.picture.size > 0) {
                let fileArr = Object.keys(datafiles).map((file) => {
                    datafiles[file].name = datafiles[file].name.replace(/ /gi,'_');
                    datafiles[file].name = Date.now()+`${FUNC.randomString(16)}`+datafiles[file].name;
                    localData.picture = datafiles[file].name;
                    return datafiles[file];
                });
                async.eachOfSeries(fileArr, function(file, key, outerCallback) {
                    sharp(file.path).metadata()
                    .then(info => {
                        image_width =   info.width;
                        image_height =   info.height;
                        if((image_height/image_width) < 0.5){
                            is_banner   =   true;
                        }
                        if(is_banner == true){
                            FUNC.localFileUpload(1200, 380,file.name,file.path)
                        }else{
                            FUNC.localFileUpload(375, 350,file.name,file.path)
                        }
                        outerCallback();
                    })
                }, function(err) {

                localData.is_banner = is_banner;
                var image = new Image(localData);
                image.save(function(err, imageData) {
                    if (err) {
                        if (err.name === 'ValidationError') {
                            var errMsg = err.message;
                            req.flash("error", errMsg);
                            res.redirect("/image/add");
                        } else if (err.name === 'MongoError') {
                            var errMsg = 'Unable to add Image. Account with this email id or contact no. deleted in past. Use different email id or contact no.';
                            req.flash("error", errMsg);
                            res.redirect("/image/add");
                        } else {
                            var errMsg = 'Unable to add Image.'
                            req.flash("error", errMsg);
                            res.redirect("/image/add");
                        }
                    } else {
                        res.redirect("/image");

                    }
                });
            });
        } else {

            image.save(function(err, imageData) {
                if (err) {
                    if (err.name === 'ValidationError') {
                        var errMsg = err.message;
                        req.flash("error", errMsg);
                        res.redirect("/image/add");
                    } else if (err.name === 'MongoError') {
                        var errMsg = 'Unable to add Image. Account with this email id or contact no. deleted in past. Use different email id or contact no.';
                        req.flash("error", errMsg);
                        res.redirect("/image/add");
                    } else {
                        var errMsg = 'Unable to add Image.'
                        req.flash("error", errMsg);
                        res.redirect("/image/add");
                    }
                } else {
                    res.redirect("/image");
                }
            });
        }
    });
});

router.get('/edit/:id', FUNC.Auth, function(req, res, next) {
    const additionalFields = 'UID '; // Fields you want to add
    const fieldsToSelect = `${commonConfig.UserDefaultFields} ${additionalFields}`; // Combine default and additional fields

    Image.findById(req.params.id).populate({
        path: 'author_id',
        select: fieldsToSelect,
        populate: {
          path: 'business',
          model: "Business",
          populate: [
            {
              path: 'name',
              model: 'BusinessNames',
              select: '_id name',
            },
            {
              path: 'category',
              model: 'BusinessCategories',
             select: "_id name",
              populate: [
                {
                  path: 'industry',
                  model: 'industries',
                  select: '_id name',
                },
              ],
            },
            {
              path: 'subcategory',
              model: 'BusinessSubCategories',
              select: '_id name',
            },
            {
              path: 'locations.location',
              model: 'BusinessLocations'
            }
          ],
        }
      })
      .lean().exec()
      .then(result => {
        //  console.log('tassu2');
          //console.log('Data before sending to response:', JSON.stringify(data, null, 2));
          result.picture_url = process.env.AWS_IMAGE_URL_375+result.picture;
          
       const dat1a=JSON.stringify(result);
        //return res.json({'status':true, "data": data});
        
        const finalData = JSON.parse(dat1a);
     
            // var added_date = finalData.created;
            // // var day=dateFormat(new Date(added_date), "yyyy-mm-dd"); //UPGRADE
            // var day= new Date(added_date);
            // v.added_date = day;

            // var age = '0 Weeks';
            // var dt1 = new Date(added_date);
            // var dt2 = new Date();
            // age = FUNC.diff_dates(dt1, dt2);
            // finalData.age_new = age;
            // finalData.authorName =null;
            // if(typeof v.author_id == "undefined" || finalData.author_id == '' || finalData.author_id == null){
            //     finalData.user_id = req.session.user._id;
            // }else{
            //     finalData.user_id = finalData.author_id._id;
            // }
            // if(typeof finalData.author_id !== "undefined" && finalData.author_id != null){
            //     finalData.authorName = finalData.author_id.name;
            // }else{
            //     finalData.authorName = finalData.author;
            // }

            
            let numericValue = parseFloat(finalData.file_size);
            // Round it to 2 decimal places
            let roundedValue = numericValue.toFixed(2);
            // Append the unit back
            finalData.file_size = `${roundedValue} MB`;

            finalData.created = FUNC.date_formate_new(moment(finalData.created).tz('America/Los_Angeles'))
        console.log(finalData);
        console.log('abid');
            IndConfigModel.find({ status: true })
                .sort({ name: 1 })
                .exec(function (err, data) {
                  // console.log("data: ", data);
                  if (err) {
                    return res
                      .status(HttpStatus.NOT_FOUND)
                      .json({ status: "error", message: "Something went wrong." });
                  }
                    return res.render("images/edit", {
                        data: finalData,
                        industry: data
                    });

                });
      
            
      });
});

router.post('/edit/:id', FUNC.Auth, function(req, res, next) {
    var form = new formidable.IncomingForm();
    console.log(form);
    form.parse(req, function(err, fields, files) {

        var username = (req.session.user)?req.session.user.name:'';
        var localData = {};
        //var fields = req.body;
        var files1 = [];
        var datafiles = files;
        localData.status = true;

        localData.tags = fields.tags_internal.replace(/,/gi,', ');
        localData.tags_external = fields.tags_external.replace(/,/gi,', ');
        localData.link = fields.label_link;
        localData.description = fields.description.replace(new RegExp('\n', 'g'), "<br />");
        localData.title = fields.title;
        localData.industry = fields.industry;
         localData.is_promotion = (fields.is_promotion && fields.is_promotion == '1')?true:false;
        //localData.promotion_title = fields.label;
         //localData.label_link = fields.label_link;
       // localData.is_banner = (fields.is_banner && fields.is_banner == '1')?true:false;
        // localData.is_gallery = (fields.is_gallery && fields.is_gallery == '1')?true:false;
        localData.is_alert = (fields.is_alert && fields.is_alert == 'Y')?'Y':'N';
       // localData.author = fields.author;
        if(fields.description_old!=fields.description || fields.comments_old!=fields.comments || fields.subject_old!=fields.subject){
        localData.author = username;
        }
      

        // localData.age = fields.age;
      //  localData.comments = fields.comments;
        localData.subject = fields.subject;

        localData.image_status = fields.image_status;
       // localData.image_type = fields.image_type;
     //   localData.ad_campaign_type = fields.ad_campaign_type;
        //localData.author_id = req.session.user._id;  // We can't change author_id from epam during just update process, because Ops team can able to update images, By shamim.

        var image_width =   0;
        var image_height =   0;
        
        files1.push(files.picture);
        //var opts = { runValidators: true };
        

        async.waterfall([
            function checkTitle(callback){
                 
                    callback(null,1);
                
            }
        ],function(err,result){
          
           
          if(result == 0){
            var errMsg = 'Unable to update Image. Title already exist.';
            req.flash("error", errMsg);
            res.redirect("/image/edit/"+req.params.id);
          }else{
            Image.findOneAndUpdate({
                _id: req.params.id
            }, {
                $set: localData
            },function(err, data) {
                if (err) {
                    if (err.name === 'ValidationError') {
                        var errMsg = err.message;
                        req.flash("error", errMsg);
                        res.redirect("/image/edit/"+req.params.id);
                    } else if (err.name === 'MongoError') {
                        var errMsg = 'Unable to update Image. Title already exist.';
                        req.flash("error", errMsg);
                        res.redirect("/image/edit/"+req.params.id);
                    } else {
                        return res.status(HttpStatus.BAD_REQUEST).send({
                            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                            reply: "Something went Wrong."
                        });
                    }
                } else {
                    // req.flash("success", "Image Updated successfully.")
                    updateWpTags({image_ids:[req.params.id.toString()],tags:localData.tags,status:((fields.image_status == "Published")?"inherit":"Closed"),type:'edit',promotion_title:fields.label,label_link:fields.label_link,image_title:fields.title});
                    res.redirect("/image")
                }
            });
          }
        });
    });
});

router.get('/delete/:id', FUNC.Auth, function(req, res, next) {
    var localData = {};
    localData.is_deleted = true;

    Image.findOneAndUpdate({
        _id: req.params.id
    }, {
        $set: localData
    },function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Something went Wrong."
            });
        } else {
            res.redirect("/image")
        }
    })
});

router.post('/delete-multi/', FUNC.Auth, function(req, res, next) {
    var deleteIds = req.body.checkIds;
    var localData = {};
    localData.is_deleted = true;
    var delete_count = deleteIds.length;
    var success_message = delete_count + " image(s) deleted from Image Dbs";
    if(deleteIds.length > 0) {
        Image.find({_id: { $in: deleteIds },"used_stories.story_url":{$exists : false,"$ne":"" }}, null, null,  function(err, result1) {
            if (err) return next(err);
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=> {
                    localData.title = 'deleted_'+record._id+'_'+record.title;
                    localData.file_name = 'deleted_'+record._id+'_'+record.file_name;
                    // var delResult = FUNC.deleteObjects(record.picture);
                    Image.updateOne({
                            _id: record._id
                        }, 
                        { $set: localData },
                        function(err, data) {
                            if (err) {
                                return res.status(HttpStatus.BAD_REQUEST).send({
                                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                    reply: "Something went Wrong."
                                });
                            } 
                            else {
                                deleteWpImage(record._id);
                            }
                        }
                    );
                    Image.updateMany({
                            picture: record.picture,
                            is_gallery:true
                        }, 
                        { $set: {picture:''} },
                        function(err, data) {
                            if (err) {
                                return res.status(HttpStatus.BAD_REQUEST).send({
                                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                    reply: "Something went Wrong."
                                });
                            }
                        }
                    );
                    // Delete Images from mediabook
                    MediabookItemModel.updateMany(
                        {ref_id: record._id, active: true}, 
                        {active: false}, 
                        function (err, docs) {
                            if(err){
                                return res.status(HttpStatus.BAD_REQUEST).send({
                                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                    reply: "Something went Wrong."
                                });
                            }
                        }
                    );
                    Gallery.deleteMany({
                            picture: record.picture
                        },
                        function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        }
                    });
                    // delete images from WP
                    console.log("-------WP delete image URL: ", process.env.WP_API_URL, '/wp-apis.php?type=image_delete');
                    console.log("------------------image id: ", record._id);
                    request.post({url:process.env.WP_API_URL+'/wp-apis.php?type=image_delete', form: {image_id: record._id}},function(err, httpResponse, body) {
                        if(err){
                            console.log(err);
                        }
                        else {
                            console.log("Image deleted from WP app successfully.");
                        }
                    });
                }));
                var success_message = result1.length + " image(s) deleted from Image Dbs";
                if (delete_count > result1.length) {
                    success_message += ". Some images are used in stories, so we can't delete those."
                }
                res.json({"status":"true",'message':success_message});
            }
            else{
                var success_message = "Image is used in stories. So we can't delete it.";
                res.json({"status":"false",'message':success_message});
            }
        });
    } 
    else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Images."
        });
    }
});

router.post('/reset-alert/', FUNC.Auth, function(req, res, next) {
    var setIds = req.body.checkIds;
    var statuss = req.body.statuss;
    //find all images which set to alert
    var localData = {};
    // localData.is_alert = statuss;
    var reset_flag = false;
    if(setIds.length > 0) {

        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) return next(err);
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{
                    localData.is_alert = statuss;
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        }
                    })
                }));
            }
        });
        res.json({'status':'true'});

    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Images."
        });
        return true;
    }
});

router.post('/update-image-industry/', FUNC.Auth, function(req, res, next) {
    var setIds = req.body.checkIds;
    var statuss = req.body.statuss;
    var localData = {};
    if(setIds.length > 0) {

        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) return next(err);
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{
                    localData.category = statuss;
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        }
                    })
                }));
            }
        });
        res.json({'status':'true'});

    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Images."
        });
        return true;
    }
});

router.post('/update-image-status/', FUNC.Auth, function(req, res, next) {
    var setIds = req.body.checkIds;
    var status = req.body.statuss;
    var localData = {};
    if(setIds.length > 0) {

        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) return next(err);
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{
                    localData.image_status = status;
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        }
                    })
                }));
            }
        });
        updateWpTags({image_ids:setIds,tags:'',status:((status == "Published")?"inherit":"closed"),type:'status',promotion_title:'',label_link:''});
        res.json({'status':'true'});

    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Images."
        });
        return true;
    }
});

router.post('/get-images-gallery-list/', FUNC.Auth, function(req, res, next) {
    var setIds = req.body.checkIds;
    var reset_flag = false;
    if(setIds.length > 0) {
        Image.find({_id: { $in: setIds }}, null,{ sort: { 'created': -1 }},  function(err, result1) {
            if (err) {
                return res.status(HttpStatus.BAD_REQUEST).send({
                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                    reply: "Something went Wrong."
                });
            } else {
                res.json(result1);
            }
        });
    }
});

router.post('/get-gallery-data', FUNC.Auth, function(req, res, next) {
    var gallary_id = req.body.gallary_id;
    if(gallary_id) {
        Gallery.find({image_id: gallary_id, is_deleted : false}, null,{ sort: { 'order_no': 1 }},  function(err, result1) {
            if (err) {
                return res.status(HttpStatus.BAD_REQUEST).send({
                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                    reply: "Something went Wrong."
                });
            } else {
                res.json(result1);
            }
        });
    } else {
        res.json({});
    }
});

router.post("/get-image-detail/", FUNC.Auth, function(req, res, next) {
    var image_id = req.body.image_id;
    Image.findOne({
        _id: image_id
    }, function(err, imageData) {
        if (err) {

        } else {
            res.json(imageData);
        }
    });
});

router.post('/update-tags/', FUNC.Auth, function(req, res, next) {
    var setIds = req.body.editIds;

    var localData = {};
    var tags = req.body.tagPlaces.replace(/,/gi,', ');
    var reset_flag = false;
    if(setIds.length > 0) {

        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) return next(err);
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{
                    if(req.body.tag_type == 'external'){
                        localData.tags_external = tags;
                    }else{
                        localData.tags = tags;
                    }
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        }
                    })
                }));
            }
        });
        if(req.body.tag_type != 'external'){
            updateWpTags({image_ids:setIds,tags:tags,status:'',type:'tag',promotion_title:'',label_link:''});
        }
        res.json({'status':'true'});
    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Images."
        });
        return true;
    }
});

router.post('/update-labels/', FUNC.Auth, function(req, res, next) {
    var setIds = req.body.editIds;

    var localData = {};
    var labels = req.body.labels;
    if(setIds.length > 0) {

        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) {
                return res.status(HttpStatus.BAD_REQUEST).send({
                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                    reply: "Something went Wrong."
                });
            } else {
                if(result1 && result1.length > 0){
                    Promise.all(result1.map((record)=>{
                        localData.promotion_title = labels;  //promotion_title field work as label
                        Image.update({
                            _id: record._id
                        }, {
                            $set: localData
                        }, {
                            upsert:false,
                            multi:true
                        }, function(err1, data) {
                            if (err1) {
                                return res.status(HttpStatus.BAD_REQUEST).send({
                                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                    reply: "Something went Wrong."
                                });
                            } else {

                            }
                        })
                    }));
                }
            }
        });
        updateWpTags({image_ids:setIds,tags:'',status:'',type:'label',promotion_title:labels,label_link:''});

        res.json({'status':'true'});
    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Images."
        });
        return true;
    }
});

router.post('/validate-add-images',FUNC.Auth, function(req, res, next) {
    if(req.body.file_names){
        var file_name_exist = '';
        var is_error = false;
        async.eachOfSeries(req.body.file_names, function(file_name, key, outerCallback) {
            Image.findOne({file_name:file_name,is_deleted:false},function(error,result){
                if(result && result.file_name){
                    file_name_exist += ((file_name_exist == '')?file_name:('<br>'+file_name));
                    is_error = true;
                }
                outerCallback();
            })
        }, function(err) {
            if(is_error){
                res.json({'status':false,'message':'<br>'+file_name_exist});
            }else{
                res.json({'status':true,'message':''});
            }
        });
    }else{
        res.json({'status':false,'message':'Please select at lease one image.'});
    }
});

router.get('/add-images', FUNC.Auth, function(req, res, next) {
    res.json({"files":[]});
});

router.post('/add-images-old', FUNC.Auth, function(req, res, next) {

    var filePath = UPLOAD_IMAGE_ROOT_PATH;
    var form = new formidable.IncomingForm();
    var upload_flag = false;
    var add_sucees_counter = 0;
    var add_fails_counter = 0;
    var title_unique_counter = 0;
    var filename_unique_counter = 0;
    var image_exist_name = '';
    var file_name_exist = '';
    files = [];
    form.on('file', function(field, file) {
        files.push(file);
    })
    form.parse(req, function(err, fields) {
        var localDataArr = [];
        var files1 = [];
        var datafiles = files;
        var username = (req.session.user)?req.session.user.name:'';
        var fileData = {};
        files1.push(files.picture);
        if (datafiles.length > 0) {
            let fileArr = Object.keys(datafiles).map((file) => {
                fileData.file_name = datafiles[file].name;
                datafiles[file].file_name = datafiles[file].name.replace(/ /gi,'_');
                datafiles[file].name = datafiles[file].name.replace(/-/gi,'_');
                datafiles[file].name = Date.now()+'_'+datafiles[file].name;
                fileData.file_path = datafiles[file].name;
                return datafiles[file];
            });
            async.eachOfSeries(fileArr, function(file, key, outerCallback) {
                var localData = {};
                var is_banner = false;
                localData.is_banner = false;
                localData.author = username;
                async.waterfall([
                    function checkExif(callback){
                        try {
                            new ExifImage({ image : file.path }, function (error, exifData) {
                                var exifRes = {comments:'',subject:'',tags:'',title:''};
                                if (error) {
                                    callback(null,exifRes);
                                } else {
                                    if(exifData.image.XPComment){
                                        var XPComment = new Buffer.from(exifData.image.XPComment);
                                        exifRes.comments = XPComment.toString();
                                    }

                                    if(exifData.image.XPSubject){
                                        var XPSubject = new Buffer.from(exifData.image.XPSubject);
                                        exifRes.subject = XPSubject.toString();
                                    }

                                    if(exifData.image.XPKeywords){
                                        var XPKeywords = new Buffer.from(exifData.image.XPKeywords);
                                        exifRes.tags = XPKeywords.toString();
                                    }
                                    exifRes.title = (exifData.image.ImageDescription)?exifData.image.ImageDescription:'';
                                    callback(null,exifRes);
                                }
                            });
                        } catch (error) {
                            add_fails_counter = add_fails_counter + 1;
                            callback(null);
                        }
                    }
                ],function(err,result){
                    if(result){
                        var file_size = '0 MB';
                        if(typeof file.size != undefined) {
                            file_size = (file.size / 1048576).toFixed(2) + " MB";
                            fileData.file_size = file.size;
                        }

                        sharp(file.path).metadata()
                        .then(info => {
                            var image_width =   info.width;
                            var image_height =   info.height;
                            if((image_height/image_width) < 0.5){
                                is_banner   =   true;
                            }
                            var dimensions = image_width+' X '+image_height;
                            // upload to local temp
                            FUNC.tempFileUpload(file.name,file.path);

                            // uncomment when live
                            FUNC.multipleFileUploadToS3(file.name,file,is_banner);
                            var tags = result.tags.toString();
                            var tags_new = (tags)?tags.replace(/;/gi,','):'';
                            localData.title = result.title;
                            localData.subject = result.subject.replace(/\u0000/gi,'');
                            localData.comments = result.comments.replace(/\u0000/gi,'');
                            localData.picture = file.name;
                            localData.file_name = file.file_name;
                            localData.file_type = (file.type)?file.type.replace('jpeg', 'jpg'):'JPG';
                            localData.file_size = file_size;
                            localData.dimensions = dimensions;
                            localData.tags = tags_new.replace(/\u0000/gi,'').replace(/,/gi,', ');
                            localData.is_banner = is_banner;
                            fileData.file_type = localData.file_type;


                            localDataArr.push(localData);
                            var image = new Image(localData);
                            image.save(function(err, imageData) {
                                if(err) {
                                    if(typeof err.errors.title != 'undefined' && err.errors.title.message != "undefined" && typeof err.errors.file_name != 'undefined' && err.errors.file_name.message != "undefined"){
                                        ++title_unique_counter;
                                        ++filename_unique_counter;
                                        image_exist_name += ((image_exist_name == '')?localData.title:(','+localData.title));
                                        file_name_exist += ((file_name_exist == '')?localData.file_name:(','+localData.file_name));
                                    }else if(typeof err.errors.title != 'undefined' && err.errors.title.message != "undefined"){
                                        ++title_unique_counter;
                                        image_exist_name += ((image_exist_name == '')?localData.title:(','+localData.title));
                                    }else if(typeof err.errors.file_name != 'undefined' && err.errors.file_name.message != "undefined"){
                                        ++filename_unique_counter;
                                        file_name_exist += ((file_name_exist == '')?localData.file_name:(','+localData.file_name));
                                    }
                                    outerCallback();
                                }else{
                                    Image.count({}, function( err, count){
                                        Image.findByIdAndUpdate(imageData._id,{ seq: count }, {new: true },function(err,res){});
                                        add_sucees_counter = add_sucees_counter + 1;
                                        imageData.image_seq = count;
                                        saveWpImage(imageData);
                                        upload_flag = true;
                                        outerCallback();
                                    });
                                }
                            });
                        })
                    }else{
                        outerCallback();
                    }
                });
            }, function(err) {
                if(add_sucees_counter > 0) {
                    var successMsg = '';
                    if(add_fails_counter > 0) {
                        successMsg += add_fails_counter+" Image(s) failed to upload due to insufficient metadata.";
                    }
                    if(title_unique_counter > 0 && filename_unique_counter > 0) {
                        successMsg += title_unique_counter+" Image(s) have already exist with same title ("+image_exist_name+") and file name ("+file_name_exist+").";
                    }else if(title_unique_counter > 0) {
                        successMsg += title_unique_counter+" Image(s) have already exist with same title ("+image_exist_name+").";
                    }else if(filename_unique_counter > 0) {
                        successMsg += filename_unique_counter+" Image(s) have already exist with same file name ("+file_name_exist+").";
                    }
                    res.json({"files":
                        [{
                                "thumbnailUrl":process.env.IMAGE_URL_LOCAL+'temp/'+ fileData.file_path ,
                                "name":fileData.file_name,
                                "url":process.env.IMAGE_URL_LOCAL+'temp/'+ fileData.file_path,
                                "type":"image/jpeg",
                                "size":parseFloat(fileData.file_size)
                        } ]
                    });
                } else {
                    var successMsg = '';
                    if(title_unique_counter > 0 && filename_unique_counter > 0) {
                        successMsg += " Image have already exist with same title ("+image_exist_name+") and file name ("+file_name_exist+").";
                    }else if(title_unique_counter > 0) {
                        successMsg += " Image(s) have already exist with same title ("+image_exist_name+").";
                    }else if(filename_unique_counter > 0) {
                        successMsg += " Image(s) have already exist with same file name ("+file_name_exist+").";
                    }
                    res.json({"files":
                        [{
                                "thumbnailUrl":process.env.IMAGE_THUMB_URL +'temp/'+ fileData.file_path ,
                                "name":fileData.file_name,
                                "url":process.env.IMAGE_THUMB_URL +'temp/'+ fileData.file_path,
                                "type":"image/jpeg",
                                "size":parseFloat(fileData.file_size),
                                "error":successMsg
                        } ]
                    });
                }
            });
        }
    });
});

router.post('/add-images', FUNC.Auth, function(req, res, next) {
    var filePath = UPLOAD_IMAGE_ROOT_PATH;
    var form = new formidable.IncomingForm();
    var upload_flag = false;
    var add_sucees_counter = 0;
    var add_fails_counter = 0;
    var title_unique_counter = 0;
    var filename_unique_counter = 0;
    var image_exist_name = '';
    var file_name_exist = '';
    files = [];
    form.on('file', function(field, file) {
        files.push(file);
    })
    form.parse(req, function(err, fields) {
        var localDataArr = [];
        var files1 = [];
        var datafiles = files;
        var username = (req.session.user)?req.session.user.name:'';
        var fileData = {};
        files1.push(files.picture);
        if (datafiles.length > 0) {
            let fileArr = Object.keys(datafiles).map((file) => {
                fileData.file_name = datafiles[file].name;
                datafiles[file].file_name = datafiles[file].name.replace(/ /gi,'_');
                datafiles[file].name = datafiles[file].name.replace(/-/gi,'_');
                datafiles[file].name = Date.now()+'_'+datafiles[file].name;
                fileData.file_path = datafiles[file].name;
                return datafiles[file];
            });
            async.eachOfSeries(fileArr, function(file, key, outerCallback) {
                var localData = {};
                localData.is_banner = false;
                localData.author = username;
                async.waterfall([
                    function (callback){
                        try {
                            new ExifImage({ image: file.path }, function (error, exifData) {
                                var exifRes = {comments: '', subject: '', tags: '', title: ''};
                                if (error) {
                                    callback(null, exifRes);
                                } else {
                                    if(exifData.image.XPComment){
                                        var XPComment = new Buffer.from(exifData.image.XPComment);
                                        exifRes.comments = XPComment.toString();
                                    }

                                    if(exifData.image.XPSubject){
                                        var XPSubject = new Buffer.from(exifData.image.XPSubject);
                                        exifRes.subject = XPSubject.toString();
                                    }

                                    if(exifData.image.XPKeywords){
                                        var XPKeywords = new Buffer.from(exifData.image.XPKeywords);
                                        exifRes.tags = XPKeywords.toString();
                                    }
                                    exifRes.title = (exifData.image.ImageDescription)? exifData.image.ImageDescription: '';
                                    callback(null, exifRes);
                                }
                            });
                        } catch (error) {
                            add_fails_counter = add_fails_counter + 1;
                            callback(true);
                        }
                    }, function (data, callback){
                        // upload to local temp
                        FUNC.tempFileUploadNew(file.name, file.path, function (err, imageDetails) {
                            if (err) {
                                console.log("Error: Temp file upload");
                                return callback(err);
                            }
                            console.log(file.name, "Temp upload done");
                            callback(null, data);
                        });
                    }, function (data, callback){

                        sharp(file.path).metadata()
                        .then(info => {
                            data.width = info.width;
                            data.height = info.height;
                            callback(null, data);
                        });
                    }, function (data, callback){
                        // uncomment when live
                        console.log(file.name, "S3 upload start");
                        FUNC.s3FileUploadWithFilters(file.name, file, ((data.width/2) > data.height), function (err, resp) {
                            if (err) {
                                console.log("Error: In S3 Upload ", err);
                                return callback(err);
                            }
                            fileData.file_size = resp.reduce(function (a, b) { return a + b; }, 0) + ' MB';
						    data.file_size = fileData.file_size;
                            console.log(file.name, "S3 upload done");
                            callback(null, data);
                        });
                    }
                ], function(err, result){
                    if (err) {
                        console.log("Error: add images ", err);
                        outerCallback(err);
                    }
                    else {
                        var file_size = '0 MB';
                        if(typeof file.size != undefined) {
                            file_size = (file.size / 1048576).toFixed(2) + " MB";
                            fileData.file_size = file.size;
                        }
                        var dimensions = result.width + ' X ' + result.height;
                        var tags = result.tags.toString();
                        var tags_new = (tags)?tags.replace(/;/gi,','):'';
                        localData.title = result.title;
                        localData.subject = result.subject.replace(/\u0000/gi,'');
                        localData.comments = result.comments.replace(/\u0000/gi,'');
                        localData.picture = file.name;
                        localData.file_name = results.file_size;
                        localData.file_type = (file.type)?file.type.replace('jpeg', 'jpg'):'JPG';
                        localData.file_size = file_size;
                        localData.dimensions = dimensions;
                        localData.tags = tags_new.replace(/\u0000/gi,'').replace(/,/gi,', ');
                        localData.is_banner = (result.width/2) > result.height;
                        fileData.file_type = localData.file_type;


                        localDataArr.push(localData);
                        var image = new Image(localData);
                        console.log(file.name, "Saving image to collection");
                        image.save(function(err, imageData) {
                            if(err) {
                                console.log(file.name, "Saving image error", err);
                                if(typeof err.errors.title != 'undefined' && err.errors.title.message != "undefined" && typeof err.errors.file_name != 'undefined' && err.errors.file_name.message != "undefined"){
                                    ++title_unique_counter;
                                    ++filename_unique_counter;
                                    image_exist_name += ((image_exist_name == '')?localData.title:(','+localData.title));
                                    file_name_exist += ((file_name_exist == '')?localData.file_name:(','+localData.file_name));
                                }
                                else if (typeof err.errors.title != 'undefined' && err.errors.title.message != "undefined"){
                                    ++title_unique_counter;
                                    image_exist_name += ((image_exist_name == '')?localData.title:(','+localData.title));
                                } else if (typeof err.errors.file_name != 'undefined' && err.errors.file_name.message != "undefined"){
                                    ++filename_unique_counter;
                                    file_name_exist += ((file_name_exist == '')?localData.file_name:(','+localData.file_name));
                                }
                                outerCallback();
                            }
                            else {
                                console.log(file.name, "Image saved");
                                Image.count({}, function( err, count){
                                    Image.findByIdAndUpdate(imageData._id, {seq: count}, {new: true}, function(err, res){});
                                    add_sucees_counter = add_sucees_counter + 1;
                                    imageData.image_seq = count;
                                    saveWpImage(imageData);
                                    upload_flag = true;
                                    outerCallback();
                                });
                            }
                        });
                    }
                });
            }, function(err) {
                if(add_sucees_counter > 0) {
                    var successMsg = '';
                    if(add_fails_counter > 0) {
                        successMsg += add_fails_counter+" Image(s) failed to upload due to insufficient metadata.";
                    }
                    if(title_unique_counter > 0 && filename_unique_counter > 0) {
                        successMsg += title_unique_counter+" Image(s) have already exist with same title ("+image_exist_name+") and file name ("+file_name_exist+").";
                    }
                    else if (title_unique_counter > 0) {
                        successMsg += title_unique_counter+" Image(s) have already exist with same title ("+image_exist_name+").";
                    }
                    else if (filename_unique_counter > 0) {
                        successMsg += filename_unique_counter+" Image(s) have already exist with same file name ("+file_name_exist+").";
                    }
                    res.json({"files":
                        [{
                                "thumbnailUrl":process.env.IMAGE_URL_LOCAL+'temp/'+ fileData.file_path ,
                                "name":fileData.file_name,
                                "url":process.env.IMAGE_URL_LOCAL+'temp/'+ fileData.file_path,
                                "type":"image/jpeg",
                                "size":parseFloat(fileData.file_size)
                        } ]
                    });
                } else {
                    var successMsg = '';
                    if(title_unique_counter > 0 && filename_unique_counter > 0) {
                        successMsg += " Image have already exist with same title ("+image_exist_name+") and file name ("+file_name_exist+").";
                    }
                    else if (title_unique_counter > 0) {
                        successMsg += " Image(s) have already exist with same title ("+image_exist_name+").";
                    }
                    else if (filename_unique_counter > 0) {
                        successMsg += " Image(s) have already exist with same file name ("+file_name_exist+").";
                    }
                    res.json({"files":
                        [{
                                "thumbnailUrl":process.env.IMAGE_URL_LOCAL +'temp/'+ fileData.file_path ,
                                "name":fileData.file_name,
                                "url":process.env.IMAGE_URL_LOCAL +'temp/'+ fileData.file_path,
                                "type":"image/jpeg",
                                "size":parseFloat(fileData.file_size),
                                "error":successMsg
                        } ]
                    });
                }
            });
        }
    });
});

router.post('/validate-gallery-title',FUNC.Auth, function(req, res, next) {
    if(req.body.title){
        let file_name_exist = '';
        Image.findOne({title: new RegExp((req.body.title).trim(), 'i'),is_deleted:false,is_gallery:true},function(error,result){
            if(result && result.title){
                res.json({'status':false,'message':'Gallery name is already exist.'});
            }else{
                res.json({'status':true,'message':''});
            }
        })
    }else{
        res.json({'status':false,'message':'Gallery Name is required.'});
    }
});

router.post('/save-gallery/', FUNC.Auth, function(req, res, next) {
    var checkIds = req.body.checkIds;
    var gallery_title = req.body.gallery_title;
    if(checkIds && checkIds.length > 0){
        var gallery_id = '';
        async.eachOfSeries(checkIds, function(image_id, key, outerCallback) {
            var localData = {};
            Image.findById({_id:image_id},function(err,value){
                if (err) {
                    outerCallback();
                }else{
                    if(key == 0){
                        localData.status = true;
                        localData.image_status = "Staging";
                        localData.title = gallery_title;
                        localData.picture = value.picture;
                        localData.file_type = value.file_type;
                        localData.file_size = value.file_size;
                        localData.dimensions = value.dimensions;
                        localData.main_image_id = value._id;
                        localData.image_type = value.image_type;
                        localData.is_gallery = true;
                        localData.author = (req.session.user)?req.session.user.name:'';
                        var image = new Image(localData);
                        image.save(function(err, imageData) {
                            if(err){
                                throw(err);
                            }
                            gallery_id = imageData._id;
                            Image.count({}, function( err, count){
                                Image.findByIdAndUpdate(gallery_id,{ seq: count }, {new: true },function(err,res){})
                            });
                            outerCallback();
                        })
                    }else{
                        localData.status = true;
                        localData.image_id = gallery_id;
                        localData.main_image_id = value._id;
                        localData.picture = value.picture;
                        localData.order_no = key;
                        var image = new Gallery(localData);
                        image.save(function(err, imageData) {

                            outerCallback();
                        })
                    }
                }
            });
        }, function(err) {
            res.json({'status':'true'});
        });
    }else{
        req.flash("error", "Select some images for creating gallery.");
        res.json({'status':'false'});
    }
});


router.post('/add-gallery-image/', FUNC.Auth, function(req, res, next) {
    var checkIds = req.body.checkIds;
    var gallery_id = req.body.gallery_id;
    if(checkIds && checkIds.length > 0){
        async.eachOfSeries(checkIds, function(image_id, key, outerCallback) {
            var localData = {};
            Image.findById({_id:image_id},function(err,value){
                if (err) {
                    outerCallback();
                }else{
                    localData.status = true;
                    localData.image_id = gallery_id;
                    localData.title = value.title;
                    localData.picture = value.picture;
                    localData.tags = value.tags.replace(/,/gi,', ');
                    localData.order_no = key;
                    var image = new Gallery(localData);
                    image.save(function(err, imageData) {
                        outerCallback();
                    })
                }
            });
        }, function(err) {
            res.json({'status':'true'});
        });
    }else{
        req.flash("error", "Select some images for adding.");
        res.json({'status':'false'});
    }
});

router.post('/add-notes/', FUNC.Auth, function(req, res, next) {
    var image_id = req.body.image_id;
    var notes = req.body.notes;
    var localData = {};
    var todayDate = new Date();
    todayDate =  moment(todayDate).format("YYYY-MM-DD hh:mm:ss a");
    if(notes != '') {
        localData.user_id = (req.session.user._id)?req.session.user._id:'';
        localData.author = (req.session.user.name)?req.session.user.name:'';
        localData.description = notes;
        localData.notes_date = todayDate;
        Image.findOneAndUpdate(
        { _id: image_id },
        { $push: { notes: localData } }, {multi: true},
        function (error, success) {
            if (error) {
            }
        });
        res.json({'status':'true'});
        return true;

    } else {

        req.flash("error", "Unable to add notes.");
        res.json({'status':'true'});
        return true;
    }
});

router.post('/get-notes/', FUNC.Auth, function(req, res, next) {
    var image_id = req.body.image_id;
    if(image_id != '') {

        Image.findOne(
        { _id: image_id, is_deleted:false },
        ).lean()
        .exec(function (error, success) {
            if (error) {
                res.json({'status':'false'});
                return true;
            } else {
                res.json({'status':'true', 'data' : success });
                return success;
            }
        });

    } else {
        res.json({'status':'false'});
        return true;
    }
});

router.post('/upload-image', FUNC.Auth, function(req, res, next) {
    var filePath = UPLOAD_IMAGE_ROOT_PATH;
    var form = new formidable.IncomingForm();
    form.parse(req, function(err, fields, files) {
        var bol_oldpath = files.picture.path;
        var bol_thumb_newpath = filePath+'/thumb/'+`${FUNC.randomString(16)}`+files.picture.name;
        var bol_newpath = filePath+'/'+`${FUNC.randomString(16)}`+files.picture.name;
        FUNC.localFileUpload(200, 200,files.picture.name,bol_oldpath).then(() => {
            res.redirect("/image");
        })
        .catch(err => {
            console.error(err)
        });
    });
});

router.get('/report', FUNC.Auth, function(req, res, next) {
    var user_id = '';
    var username = '';
    if(typeof req.query.user_id != undefined){
        user_id = req.query.user_id;
        User.findById({_id:user_id},function(err,value){
            if (typeof value !== 'undefined') {
                username = value.name;
                res.render("images/report",{user_id:user_id,username:username});
            }else{
                req.flash('error', DM.SOMETHING_WRONG);
                res.redirect('/');
            }
        });
    }else{

    }
});

router.all('/report/imagesajax', FUNC.Auth, async function(req, res, next) {

    var reqData = req.query;
    var searchString = reqData.search.value;
    var columnNo = (reqData.order[0] != undefined) ?parseInt(reqData.order[0].column):'';
    var user_id = '';
    if(reqData.user_id.toString() != 'undefined'){
        user_id = reqData.user_id;

        var sortOrder = reqData.order[0].dir=='desc'?-1:1;
        switch (columnNo) {
            case 1:
                var sortCond = { $sort: { "title": sortOrder } };
            break;
            case 2:
                var sortCond = { $sort: { "picture": sortOrder } };
            break;
            case 3:
                var sortCond = { $sort: { "clicks": sortOrder } };
            break;
            case 4:
                var sortCond = { $sort: { "views": sortOrder } };
            break;
            case 5:
                var sortCond = { $sort: { "duration": sortOrder } };
            break;
            default:
                var sortCond = { $sort: { "created": sortOrder } };
                break;
        }

        var lookupCond = {
            $lookup: {
                from: "images",
                localField: "image_id",
                foreignField: "_id",
                as: "image_data"
            }
        };

        var matchCond = {
            $match : {
                "is_deleted":false,
                "image_data.is_deleted":false,
                "user_id":ObjectId(user_id)
            }
        };

        var groupBy = {
            $group: { _id:{
                "image_id": "$image_id",
                "user_id": "$user_id",
                "click_date": "$click_date",
                "type": "$type",
            } , totalViews: { $sum: "$views" }, totalClicks: { $sum: "$clicks" } }
        };

        queryAggregate = [
                lookupCond,
                matchCond,
                //groupBy,
                sortCond
            ];

        if( searchString!=undefined && searchString!="" ){
            searchString = searchString.replace("+", "");
            searchString = searchString.replace(/[()]/g, "");
            var matchCond = {
                    $match :
                    {
                        "is_deleted":false,
                        "image_data.is_deleted":false,
                        user_id:ObjectId(user_id),
                        $or: [
                            {clicks: Number(searchString) },
                            {views: Number(searchString)},
                            {duration: Number(searchString)},
                            {"image_data.title": new RegExp((searchString).trim(), 'i')}
                        ]
                    }
                };

            queryAggregate = [
                lookupCond,
                matchCond,
                //groupBy,
                sortCond
            ];
        }

		var total = 0;
		var response = {};
		response.draw = 0;
		if(reqData.draw !=undefined  ){
			response.draw = parseInt(reqData.draw)+1;
		}
		response.recordsTotal= total;
		response.recordsFiltered= total;
		response.data	= new Array();
		var userData	= new Array();
		var skip = parseInt(reqData.start);
		var serial_no =skip + 1;
		var limit = parseInt(reqData.length);

		async.parallel({
			checkTotalGallery: function (callback){
				GalleryView.aggregate(queryAggregate).cursor({}).exec()
				.on('data', record => {
					if(typeof record != "undefined" && record){
						total += 1;
                        response.recordsTotal += 1;
                        response.recordsFiltered += 1;
					}
				})
				.on('end', () => callback(null, 1));
			},
			getUsersData: function (callback){
				GalleryView.aggregate([
					lookupCond,
					{
                        $match : {
                            "is_deleted":false,
                            "image_data.is_deleted":false,
                            "user_id":ObjectId(user_id)
                        }
                    },
					//groupBy,
					sortCond,
					{ $skip : skip },
					{ $limit : limit }
				]).cursor({}).exec()
				.on('data', value => {
					if(typeof value != "undefined" && value){
                        userData.push(value);
					}
				})
				.on('end', () => callback(null,2));
			}
		}, function(err) {
		    if(err) {
                res.status(400).json( JSON.parse( JSON.stringify(response) ) );
            }
            async.eachOfSeries(userData, function(value,index,outCb){
                let picture_thumb = '';
                let picture = '';
                let title = '';
                let used_stories = [];
                async.waterfall([
                    function getCounterForReport (callback) {
                            Image.findOne({_id:value.image_id}, function(err, c1) {
                                if((typeof c1 != 'undefined') && c1){
                                    title = c1.title;
                                    picture_thumb = c1.picture_thumb_url;
                                    picture = c1.picture_url;
                                    used_stories = c1.used_stories;
                                }
                                callback(null);
                            }.bind(this));
                    }.bind(this)
                ], function (err) {
                        var temp =[];
                        var picture_url = ' <a href="'+picture+'" title="Image" class="image-popup"> <img src="'+picture_thumb+'" style="width:60px;height:60px;" > </a>';
                        let ntitle = title;
                        if((typeof value.story_id != "undefined") && value.plateform == 'wp' && value.story_id != ''){
                            ntitle += '<a href="'+process.env.WP_API_URL+'wp-admin/post.php?post='+value.story_id+'&action=edit" target="_blank"> (ST-'+value.story_id+')<a>';
                        }
                        temp[0] = serial_no;
                        temp[1] = '<div class="text-left">'+ntitle+'</div>';
                        temp[2] = picture_url;
                        temp[3] = '<div class="text-left">'+((typeof value.page != "undefined")?value.page:'')+'</div>';
                        temp[4] = value.clicks;
                        temp[5] = value.views;
                        temp[6] = '<div class="text-center">'+moment(value.created).format('M/D/YYYY, HH:MM:ss')+'</div>';
                        response.data.push(temp);
                        serial_no++;
                        outCb(null);
                    }
                );
            },
            function(err)
            {
                res.json( JSON.parse( JSON.stringify(response) ));
            });
	    });
    }
});

router.get('/image-report', FUNC.Auth, function(req, res, next) {
    res.render("images/image_report",{});
});

router.all('/image-report/imagesajax', FUNC.Auth, function(req, res, next) {

    var reqData = req.query;
    var searchString = reqData.search.value;
    var columnNo = (reqData.order[0] != undefined) ?parseInt(reqData.order[0].column):'';

    var sortOrder = reqData.order[0].dir=='desc'?-1:1;
    switch (columnNo) {
        case 1:
            var sortCond = { $sort: { "title": sortOrder } };
        break;
        case 2:
            var sortCond = { $sort: { "picture": sortOrder } };
        break;
        case 3:
            var sortCond = { $sort: { "tags": sortOrder } };
        break;
        case 4:
            var sortCond = { $sort: { "total_click": sortOrder } };
        break;
        case 5:
            var sortCond = { $sort: { "total_view": sortOrder } };
        break;
        case 6:
            var sortCond = { $sort: { "is_promotion": sortOrder } };
        break;
        case 7:
            var sortCond = { $sort: { "updated": sortOrder } };
        break;
        default:
            var sortCond = { $sort: { "updated": sortOrder } };
            break;
    }


    var matchCond = {
        $match : {
            "is_deleted":false
        }
    };

    var username = '';
    User.findOne({'role':'access'},function (err,res) {
        username = res.first_name+' '+res.last_name;
    })

    queryAggregate = [
            matchCond,
            sortCond
        ];

    if( searchString!=undefined && searchString!="" ){
        searchString = searchString.replace("+", "");
        searchString = searchString.replace(/[()]/g, "");

        var matchCond = {
                $match :
                {
                    "is_deleted":false,
                    $or: [
                        {title: new RegExp((searchString).trim(), 'i') },
                        {tags: new RegExp((searchString).trim(), 'i') },
                        {picture: new RegExp((searchString).trim(), 'i')},
                    ]
                }
            };

        queryAggregate = [
            matchCond,
            sortCond
        ];
    }

	var total = 0;
	var response = {};
	response.draw = 0;
	if(reqData.draw !=undefined  ){
		response.draw = parseInt(reqData.draw)+1;
	}
	response.recordsTotal= total;
	response.recordsFiltered= total;
	var skip = parseInt(reqData.start);
	var limit = parseInt(reqData.length);
	response.data = new Array();
    var serial_no =skip + 1;

	async.waterfall([
        function checkTotalImage(callback){
            Image.aggregate(queryAggregate).cursor({}).exec()
            .on('data', record => {
                if(typeof record != "undefined" && record){
                    total = record.length;
					response.recordsTotal += 1;
					response.recordsFiltered += 1;
                }
            })
            .on('end', () => callback(null, total));
        },
        function getImageData(totalUser,callback){
            Image.aggregate([
                ...queryAggregate,
				matchCond,
				sortCond,
				{ $skip : skip },
				{ $limit : limit }
			]).cursor({}).exec()
            .on('data', value => {
                if(typeof value != "undefined" && value){
                    var totalClicks = 0;
                    var totalViews = 0;
                    var temp =[];
                    async.waterfall([
                        function getCounterForReport (callback) {
                            totalClicks = (value.total_click)?value.total_click:0;
                            totalViews = (value.total_view)?value.total_view:0;
                            callback(null);
                        }.bind(this)
                    ], function (err) {
                        var picture_url = ' <a href="'+process.env.AWS_IMAGE_URL_375+value.picture+'" title="Image" class="image-popup"> <img src="'+process.env.AWS_IMAGE_URL_1500+value.picture+'" style="width:60px;height:60px;" > </a>';
                        var actionHtml = '<div class="button-list"><a href="/image/edit/'+value._id+'" class="btn btn-icon waves-effect btn-info waves-light open-form-popup" data-id="'+value._id+'" data-bs-toggle="tooltip" title="Edit"  ><i class="glyphicon  glyphicon-edit"></i></a></div>';

                        var created_date = FUNC.date_formate(value.updated);
                        temp[0] = serial_no;
                        temp[1] = '<div class="text-left">'+value.title+'</div>';
                        temp[2] = picture_url;
                        temp[3] = '<div class="text-left">'+value.tags+'</div>';
                        temp[4] = totalClicks;
                        temp[5] = totalViews;
                        temp[6] = '<div class="text-left">'+username+'</div>';
                        temp[7] = '<div class="text-center">'+created_date+'</div>';
                        temp[8] = actionHtml;
						response.data.push(temp);
                        serial_no++;
                    });
                }
            })
            .on('end', () => callback(null));
        }
    ], function(err) {
        if(err) { res.status(400).json( JSON.parse( JSON.stringify(response) ) ); }
        res.json( JSON.parse( JSON.stringify(response) ) );
    });
});

router.get('/resize-images', function(req, res, next) {
    Image.find({is_deleted:false},function(err, images) {
        if (err) return next(err);
        async.eachOfSeries(images, function(value, key, outerCallback) {
            FUNC.multipleFileUploadToOldImgS3(value.picture,value.picture_url);
            outerCallback();
        }, function(err) {
            if (err) console.error(err.message);
            return res.json({"status" :"true" ,"message": '' });
        });
    });
});

router.get('/editImage', FUNC.Auth, function(req, res, next) {
    var image_id = mongoose.Types.ObjectId(req.query.image_id);
    var field = req.query.field;

    var conds = {
        '_id':image_id,
    };

    Image.findOne(conds ,field, function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Something went Wrong."
            });
        } else {
            res.json(data);
        }
    })
});

router.post('/update-exp/', FUNC.Auth, function(req, res, next) {

    var localData = {};
    localData.description = req.body.description.replace(new RegExp('\n', 'g'), "<br />");
    localData.subject = req.body.subject;
    localData.author_id = req.session.user._id;
    localData.author = req.session.user.name;

    Image.findOneAndUpdate({
        _id: req.body.edit_id
    }, {
        $set: localData
    },function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Error updating Experience."
            });
        } else {
            return res.json({'status':true,"message":'Experience added successfully.'});
        }
    })

});
router.post('/delete-exp/', FUNC.Auth, function(req, res, next) {

    var localData = {};
    localData.description = '';
    localData.subject = '';
    localData.author_id = req.session.user._id;
    localData.author = req.session.user.name;

    Image.updateMany({
        _id: { $in:req.body.edit_ids }
    }, {
        $set: localData
    },function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Error deleted Experience."
            });
        } else {
            return res.json({'status':true,"message":'Experience deleted successfully.'});
        }
    })

});


// get json data for compare images
router.post('/image-chart-data/', FUNC.Auth, function(req, res, next) {
    var checkIds = req.body.checkIds;
    let firstDay = "";
    let todayDay = (new Date()).getTime();
    if(req.body.checkIds) {
        checkIds = req.body.checkIds;
    }
    var is_gallery = false;
    if(req.body.is_gallery == 'true') {
        is_gallery = true;
    }
    var result = new Array();
    var imageList = new Array();
    for(let i=0; i<checkIds.length; i++){
        result.push({'key':checkIds[i],'seq':'','records':new Array(),'data':new Array(),'click_data':new Array()});
    }
    async.eachOfSeries(result, function(rec, key, outerCallback) {
        async.waterfall([
            function getFirstDay(callback){
                Image.findOne({_id:{$in:checkIds}}, function(err, data) {
                    if(data){
                        firstDay = moment(data.created).format("YYYY-MM-DD");
                    }
                    callback(null)
                }).sort({'created': 1});
            },
            function getImagData(callback){
                Image.find({_id:{$in:checkIds}}, function(err, data) {
                    if(data){
                        imageList = data
                    }
                    callback(null)
                }).sort({'created': 1}).select("_id seq");
            },
            function getImageRecords(callback){
                GalleryView.aggregate([
                    {$match: {image_id:ObjectId(rec.key)}},
                    {
                        $group: {
                            _id: '$click_date',
                            totalViews: { $sum: "$views" },
                            totalClicks: { $sum: "$clicks" },
                        }
                    }
                ]).cursor({}).exec()
                    .on('data', data => {
                        result[key].records.push({'timestamp':new Date(data._id).getTime(),'view':data.totalViews,'click':data.totalClicks});
                    })
                    .on('end', () => {
                        callback(null)
                });
            }
        ], function (err,res) {
            outerCallback(null)
        });
    }, function(err) {
        var fDtime = (new Date(firstDay)).getTime();
        var timeDiff = todayDay - fDtime;
        var DaysDiff = Number(timeDiff / (1000 * 3600 * 24));
        async.eachOfSeries(result, function(rec1, key, outerCallback1) {
            let imgIndex = imageList.findIndex(x=>x._id == rec1.key);
            if(is_gallery == true) {
                result[key].seq = (imgIndex > -1)?"GA-"+imageList[imgIndex].seq:'';
            } else {
                result[key].seq = (imgIndex > -1)?"IM-"+imageList[imgIndex].seq:'';
            }
            for(let fd = 0;fd < DaysDiff; fd) {
                var newdate = new Date(fDtime+(fd*24*60*60*1000));
                newdate = moment(newdate).format("YYYY-MM-DD");
                newdate = (new Date(newdate));
                let index = rec1.records.findIndex(x=>x.timestamp == newdate.getTime());
                if(index > -1){
                    result[key].data.push([newdate.getTime(),rec1.records[index].view])
                    result[key].click_data.push([newdate.getTime(),rec1.records[index].click])
                }else{
                    result[key].data.push([newdate.getTime(),0])
                    result[key].click_data.push([newdate.getTime(),0])
                }
                ++fd;
                if(fd > DaysDiff){

                    outerCallback1(null)
                }
            }
            }, function(err) {
            return res.json({'status':'true','result':result});
            });
        });
});

//Frontend APIs
router.get('/imagelist/:imageCounter/:promotionCounter/:bannerCounter/:user_id/:ramdon_no', function(req, res, next) {
    let imageCounter = Number(req.params.imageCounter);
    let promotionCounter = Number(req.params.promotionCounter);
    let bannerCounter = Number(req.params.bannerCounter);
    let ramdon_no = Number(req.params.ramdon_no);
    let user_id = req.params.user_id;
    let imageData = [];
    let promotionData = [];
    let bannerData = [];
    var todayDate = new Date();
    todayDate =  moment(todayDate).format("YYYY-MM-DD");

    var sortByColumn = '';
    switch (ramdon_no) {
        case 1:
            sortByColumn = { sort: { 'created': -1 }};
        break;
        case 2:
            sortByColumn = { sort: { 'updated': -1 }};
        break;
        case 3:
            sortByColumn = { sort: { 'title': -1 }};
        break;
        case 4:
            sortByColumn = { sort: { 'total_view': -1 }};
        break;
        case 5:
            sortByColumn = { sort: { 'total_click': -1 }};
        break;
        case 6:
            sortByColumn = { sort: { 'link': -1 }};
        break;
        case 7:
            sortByColumn = { sort: { 'category': -1 }};
        break;
        case 8:
            sortByColumn = { sort: { 'description': -1 }};
        break;
        case 9:
            sortByColumn = { sort: { 'created': 1 }};
        break;
        case 10:
            sortByColumn = { sort: { 'updated': 1 }};
        break;
        case 11:
            sortByColumn = { sort: { 'title': 1 }};
        break;
        case 12:
            sortByColumn = { sort: { 'total_view': 1 }};
        break;
        case 13:
            sortByColumn = { sort: { 'total_click': 1 }};
        break;
        case 14:
            sortByColumn = { sort: { 'link': 1 }};
        break;
        case 15:
            sortByColumn = { sort: { 'category': 1 }};
        break;
        case 16:
            sortByColumn = { sort: { 'description': 1 }};
        break;
        default:
            sortByColumn = { sort: { 'created': -1 }};
            break;
    }
    req.params.sortByColumn = sortByColumn;
    req.params.search = '';
    let searchQuery = '';
    if(typeof req.query.search != "undefined") {
        req.params.search = req.query.search;
        searchQuery = req.query.search;
    }

    async.waterfall([
        getActiveAds.bind(null,req.params,6),
        getOrganicImages.bind(null,req.params),
        getBannerImages.bind(null,req.params)
    ], function (err,result) {
        res.status(200).json(result);
    });
});

router.post('/api/image/click', passport.authenticate('jwt', { session: false}), function(req, res, next) {
    var user_id = req.body.user_id;
    var image_id = req.body.image_id;
    var duration = req.body.duration;
    var todayDate = new Date();
    todayDate =  moment(todayDate).format("YYYY-MM-DD");

    Image.findOneAndUpdate({ _id: image_id}, { $inc: { total_click: 1 } }, {new: true },function(err, response) {
    });

    var localData = {};
    localData.user_id = user_id;
    localData.image_id = image_id;
    localData.click_date = todayDate;
    localData.page      = req.body.page;
    localData.plateform = "angular";
    localData.clicks = 1;
    var galleryview = new GalleryView(localData);
    galleryview.save(function(err, imageData) {
        if (err) {
            return res.json({"status" :"error" ,"message": 'User id and image id not found.' });
        } else {
            return res.json({"status" :"success" ,"message":imageData});
        }
    });
});

router.post('/api/gallery/view', passport.authenticate('jwt', { session: false}),  function(req, res, next) {
    var user_id = req.body.user_id;
    var image_id = req.body.image_id;
    var todayDate = new Date();
    todayDate =  moment(todayDate).format("YYYY-MM-DD");

    var localData = {};
    localData.user_id       = user_id;
    localData.image_id      = image_id;
    localData.click_date    = todayDate;
    localData.type          = req.body.type;
    localData.views         = 1;
    localData.page      = req.body.page;
    localData.plateform = "angular";

    Image.findOneAndUpdate({ _id: image_id}, { $inc: { total_view: 1 } }, {new: true },function(err, response) {
    });

    var galleryview = new GalleryView(localData);
    galleryview.save(function(err, imageData) {
        if (err) {
            return res.json({"status" :"error" ,"message": 'User does not view gallery.' });
        } else {
            return res.json({"status" :"success" ,"message":imageData});
        }
    });
});

router.post('/api/image/duration', passport.authenticate('jwt', { session: false}), function(req, res, next) {
    var user_id = req.body.user_id;
    var image_id = req.body.image_id;
    var duration = req.body.duration;
    var todayDate = new Date();
    todayDate =  moment(todayDate).format("YYYY-MM-DD");
    GalleryView.findOne({
        user_id: user_id,
        image_id: image_id,
        click_date:todayDate
    }, null, {sort: {created: -1 }},function(err, imageData) {
        if (err) {
            return res.json({"status" :"error" ,"message": 'Data not found.' });
        } else {
            if(imageData && imageData._id){
                GalleryView.findOneAndUpdate({ _id: imageData._id}, {duration: duration}, {new: true },function(err, response) {
                    if (err) {
                        return res.json({"status" :"error" ,"message": 'Gallery not found.' });
                   } else {
                        return res.json({"status" :"success" ,"message": response });
                   }
                });
            }else {
                return res.json({"status" :"error" ,"message": 'User and image not found.' });
            }
        }
    });
});

router.get('/api/search', ImageCtrl.searchImages);

router.post('/api/search_log', function(req, res, next) {
    var {search_str, category, slug, param} = req.body;
    if(typeof search_str == 'undefined' || typeof category == 'undefined' || typeof slug == 'undefined'){
        return res.status(404).json({"status" :"error" ,"message": 'Search term, category and slug are required.'});
    }

    var localData = {};
    localData.search_str  = search_str;
    localData.category    = category;
    localData.slug        = slug;
    if (param)
        localData.param      = param;
    var searchlogs = new SearchLogs(localData);
    searchlogs.save(function(err, logdata) {
        if (err) {
            console.error("Error:", err);
            return res.json({"status" :"error" ,"message": 'Unable to save logs.' });
        } else {
            return res.json({"status" :"success" ,"message":logdata});
        }
    });

});

router.get('/single/:id', async function(req, res, next) {
    Image.findById(req.params.id)
	.populate({
      path: 'author_id',
      select: commonConfig.UserDefaultFields,
      populate: {
        path: 'business',
        model: "Business",
        populate: [{
          path: 'name',
          model: 'BusinessNames',
          select: '_id, name',
        }, {
          path: 'locations.location',
          model: 'BusinessLocations'
        },
        ,
                {
                    path: 'industry',  // Populate the industry field
                    model: 'industries', // Ensure this matches your Industry model name
                    select: '_id name' // Select fields from industries schema as needed
                }]
      }
    })
	.exec(function (err, result) {
        if(result) {
            return res.json({'status':true, "data": result});
        }
        else {
            return res.json({'status':true, "data": {}});
        }
    })

});

router.get('/comments/:id/:skip', async function(req, res, next) {
    Image.findById(req.params.id,function (err,result) {
        if(result && result.exp_comments && result.exp_comments.length > 0){
            if((result.exp_comments.length - Number(req.params.skip)) > 10){
                Image.findOne({_id:req.params.id},{exp_comments: { $slice: [-(Number(req.params.skip)+10), 10] },_id:1,file_name:1 }
                    ,  function(err, result){
                        return res.json({'status':true,"data":result});
                    }).populate('exp_comments.user_id', commonConfig.UserDefaultFields);
            }else{
                Image.findOne({_id:req.params.id},{exp_comments: { $slice: (result.exp_comments.length - Number(req.params.skip)) },_id:1,file_name:1 }
                    ,  function(err, result){
                        return res.json({'status':true,"data":result});
                    }).populate('exp_comments.user_id', commonConfig.UserDefaultFields);
            }
        }else{
            return res.json({'status':true,"data":[]});
        }
    })

});

router.post('/like-flag-experience/', passport.authenticate('jwt', { session: false}), async function(req, res, next) {
    Image.update({
        _id: req.body.image_id
    },
    {
        $inc: { total_like: ((req.body.api_type == 'like')?((req.body.is_like)?1:-1):0) },
        $pull: { exp_like: { user_id:req.body.user_id } }
    },function(err, data) {
        Image.findOneAndUpdate({
            _id: req.body.image_id
        },
        {
            $push: { exp_like: { user_id:req.body.user_id, is_like:req.body.is_like, is_flag:req.body.is_flag } }
        },function(err, data) {
            return res.json({'status':true,"message":'Experience liked successfully.'});
        })
    })
});

router.post('/experience-comment/', passport.authenticate('jwt', { session: false}), async function(req, res, next) {
    Image.findOneAndUpdate({
        _id: req.body.image_id
    },
    {
        $inc: { total_comment: 1 },
        $push: { exp_comments: { user_id: req.body.user_id, created_at: new Date (), comment: req.body.comment.replace(new RegExp('\n', 'g'), "<br />")}  }
    }, {new: true}, function(err, data) {
        return res.json({'status':true,"message":'Comment added successfully.',data:data});
    });
});

router.post('/remove-temp-image', FUNC.Auth, function(req, res, next) {
    const directory_thumb = 'uploads/temp/';;
    fs.readdir(directory_thumb, (err, filest) => {
      if (err) throw err;

      for (const file of filest) {
        fs.unlink(path.join(directory_thumb, file), err => {
          if (err) throw err;
        });
      }
    });
    return res.json({'status':true,"message":''});
});
router.get('/test', function(req, res, next) {
  Image.aggregate([
    {$match: {"total_like": {$gt:0}}}, // <-- match only the document which have a matching element
    {$project: {
        file_name:1,
        total_comment:1,
        total_like:1,
        age:1,
        subject:1,
        author:1,
        ad_campaign_type:1,
        label_link:1,
        image_type:1,
        exp_like: {$filter: {
            input: "$exp_like",
            as: "exp_like",
            cond: {$eq: ["$$exp_like.is_like", true]} //<-- filter sub-array based on condition
        }}
    }}
]).exec(function(err,data){
    return res.json({'status':true,"data":data});
});

});

function getActiveAds(response,imgLength,callback){
    Image.find({is_deleted:false,image_mb_status:'Public',is_promotion:true,is_banner:false,image_status:"Published", $or:[{title: {$exists: true, $ne: ""}}, {subject: {$exists: true, $ne: ""}}],
        $and: [
            { $or: [{"tags": new RegExp((response.search).trim(), 'i') }, {"tags_external": new RegExp((response.search).trim(), 'i') }, {"title": new RegExp((response.search).trim(), 'i')}, {"description": new RegExp((response.search).trim(), 'i') }, {"promotion_title": new RegExp((response.search).trim(), 'i') }]  }
        ]
    }, null, response.sortByColumn,  function(err, result1) {
        if (err){
            callback(null,err)
        };
        for(i=0;i<result1.length;i++){
            let filtered=_.find(result1[i].exp_like, function(o) {
                return o.user_id==response.user_id && o.is_like==true;
             });
             result1[i].exp_like=filtered;
              filtered=undefined;
            }
        promotionData = result1;
        let responseData = {'imageData':{},'promotionData':promotionData,'bannerData':{}};
            callback(null,responseData);
    }).skip(Number(response.promotionCounter)).limit(imgLength).select("-exp_comments -notes -file_name -image_status -image_type -comments -dimensions -file_size -file_type -is_alert -total_view -total_click -is_deleted").populate({path:'author_id',select: commonConfig.UserDefaultFields});
}

function getOrganicImages(response,data,callback){
    const imgLength = (12 - data.promotionData.length);
    async.waterfall(
        [
            function (cb) {

                var condition = { 
                    is_deleted: false,image_mb_status:'Public', is_promotion: false, is_banner: false, image_status: "Published",
                    $or:[{title: {$exists: true, $ne: ""}}, {subject: {$exists: true, $ne: ""}}],
                    $or: [ { tags: new RegExp((response.search).trim(), 'i') }, { tags_external: new RegExp((response.search).trim(), 'i') }, {title: new RegExp((response.search).trim(), 'i')}, {description: new RegExp((response.search).trim(), 'i') }, {promotion_title: new RegExp((response.search).trim(), 'i') }] 
                };
                Image.aggregate(
                    [
                        { $match: condition },
                        {   
                            $lookup: {
                                from: "users",
                                localField: "author_id",
                                foreignField: "_id",
                                as: "author_id",
                            },
                        },
                        { $unwind: "$author_id" },
                        { $match: { "author_id.role": { $in: ['pro-basic', 'pro-premium']},"author_id.is_deleted":false } },
                        {
                            $project: {
                                seq: 1,
                                title: 1,
                                category: 1,
                                description: 1,
                                link: 1,
                                tags:1,
                                tags_external: 1,
                                status: 1,
                                picture: 1,
                                is_promotion: 1,
                                is_banner: 1,
                                is_gallery: 1,
                                promotion_title: 1,
                                total_shares: 1,
                                total_saves: 1,
                                label_link: 1,
                                ad_campaign_type: 1,
                                subject: 1,
                                age: 1,
                                total_like: 1,
                                total_comment: 1,
                                author_id: 1,
                                likeCount: "$_id.likeCount",
                                commentCount: 1,
                                picture_thumb_url: 1,
                                picture_url: 1,
                                exp_comments:1,
                                comments:1,
                                file_name:1,
                                dimensions:1,
                                notes:1,
                                author: 1,
                                exp_like:1,
                                image_type:1,
                                file_size:1,
                                file_type:1,
                                is_alert:1,
                                is_deleted:1,
                                total_click:1,
                                total_view:1,   
                                image_status:1,  
                                image_mb_status:1, 
                                image_mb_status:1,                             
                                "user.first_name": 1,
                                "user.last_name": 1,
                                "user.email": 1,
                                "user.picture": 1,
                                "user.role": 1,
                                "user.username": 1                             }
                        },
                        { $skip: Number(response.imageCounter) },
                        { $limit: imgLength },
                    ]
                ).exec(function(err, result){
                    if(err){
                        cb(null, err);
                    }
                    else{

                        

                        for(i=0;i<result.length;i++){
                            let filtered=_.find(result[i].exp_like, function(o) {
                                return o.user_id==response.user_id && o.is_like==true;
                             });
                              result[i].exp_like=filtered;
                              filtered=undefined;

                                  result[i].picture_458_280_url =  process.env.AWS_IMAGE_URL_458+result[i].picture;

                                result[i].picture_800_url =  process.env.AWS_IMAGE_URL_800+result[i].picture;
              
                                result[i].picture_1500_url = process.env.AWS_IMAGE_URL_1500+result[i].picture;
                              
                                 result[i].picture_125_url = process.env.AWS_IMAGE_URL_125+result[i].picture;
                                 result[i].picture_thumb_url = process.env.AWS_IMAGE_URL_375+result[i].picture;
                                 result[i].picture_url = process.env.AWS_IMAGE_URL_375+result[i].picture;
                                 result[i].author_id.picture_url = process.env.IMAGE_THUMB_URL+result[i].author_id.picture;
                             result[i].likeCount = result[i].likeCount?result[i].likeCount:0;
                             result[i].commentCount = result[i].commentCount?result[i].commentCount:0;
                             result[i].promotion_title = result[i].promotion_title?result[i].promotion_title:result[i].author_id.business_name;


                            }
                            imageData = result;
                            data.imageData = imageData;
                            
                        cb(null,data);
                    }
                });

                 
            },
            function (data,cb) {

                Image.find({
                    is_deleted: false, image_mb_status: 'Public', is_promotion: false, is_banner: false, image_status: "Published",
                    $or: [{ title: { $exists: true, $ne: "" } }, { subject: { $exists: true, $ne: "" } }],
                    $and: [
                        { $or: [{ "tags": new RegExp((response.search).trim(), 'i') }, { "tags_external": new RegExp((response.search).trim(), 'i') }, { "title": new RegExp((response.search).trim(), 'i') }, { "description": new RegExp((response.search).trim(), 'i') }, { "promotion_title": new RegExp((response.search).trim(), 'i') }] }
                    ]
                },
                    null, response.sortByColumn, function (err, totalCount) {
                        if (err) {
                            callback(null, err);
                        } 
                        data.count = totalCount;
        
                        cb(null, data)
        
                    }).countDocuments();

                 
            }
        ],
        function (err, data) {
          // Send response
          callback(null, data)
        },  
    );

    /*

    const imgLength = (9 - data.promotionData.length);
    // get organic data
    Image.find({is_deleted:false, image_mb_status:'Public', is_promotion:false, is_banner:false, image_status:"Published", 
                $or:[{title: {$exists: true, $ne: ""}}, {subject: {$exists: true, $ne: ""}}],
                $and: [
                    { $or: [{"tags": new RegExp((response.search).trim(), 'i') }, {"tags_external": new RegExp((response.search).trim(), 'i') }, {"title": new RegExp((response.search).trim(), 'i')}, {"description": new RegExp((response.search).trim(), 'i') }, {"promotion_title": new RegExp((response.search).trim(), 'i') }]  }
                ]}, 
                null, response.sortByColumn, function(err, result) {
                    if (err) {
                        callback(null,err);
                    }

        for(i=0;i<result.length;i++){
        let filtered=_.find(result[i].exp_like, function(o) {
            return o.user_id==response.user_id && o.is_like==true;
         });
          result[i].exp_like=filtered;
          filtered=undefined;
        }
        imageData = result;
        data.imageData = imageData;
        Image.find({
            is_deleted: false, image_mb_status: 'Public', is_promotion: false, is_banner: false, image_status: "Published",
            $or: [{ title: { $exists: true, $ne: "" } }, { subject: { $exists: true, $ne: "" } }],
            $and: [
                { $or: [{ "tags": new RegExp((response.search).trim(), 'i') }, { "tags_external": new RegExp((response.search).trim(), 'i') }, { "title": new RegExp((response.search).trim(), 'i') }, { "description": new RegExp((response.search).trim(), 'i') }, { "promotion_title": new RegExp((response.search).trim(), 'i') }] }
            ]
        },
            null, response.sortByColumn, function (err, totalCount) {
                if (err) {
                    callback(null, err);
                } 
                data.count = totalCount;

                callback(null, data)

            }).countDocuments();

    }).skip(Number(response.imageCounter)).limit(imgLength).select("-exp_comments -notes -file_name -image_type -comments -dimensions -file_size -file_type -is_alert -total_view -total_click -is_deleted").populate({path:'author_id',select: commonConfig.UserDefaultFields,match: { "user.role": { $in: ['pro-basic', 'pro-premium']} }});
    */
}

function getBannerImages(response,data,callback){
    Image.find({is_deleted:false,image_mb_status:'Public',is_banner:true,image_status:"Published", $or:[{title: {$exists: true, $ne: ""}}, {subject: {$exists: true, $ne: ""}}],
    $and: [
        { $or: [{"tags": new RegExp((response.search).trim(), 'i') }, {"tags_external": new RegExp((response.search).trim(), 'i') }, {"title": new RegExp((response.search).trim(), 'i')}, {"description": new RegExp((response.search).trim(), 'i') }, {"promotion_title": new RegExp((response.search).trim(), 'i') }]  }
    ]} , null, response.sortByColumn, function(err, result2) {
        if (err) {
            callback(null,err);
        }
        for(i=0;i<result2.length;i++){
            let filtered=_.find(result2[i].exp_like, function(o) {
                return o.user_id==response.user_id && o.is_like==true;
             });
             result2[i].exp_like=filtered;
              filtered=undefined;
            }
        bannerData = result2;
        data.bannerData = bannerData;
        callback(null,data)
    }).skip(Number(response.bannerCounter)).limit(1).select("-exp_comments -notes -file_name -image_status -image_type -comments -dimensions -file_size -file_type -is_alert -total_view -total_click -is_deleted").populate({path:'author_id',select: commonConfig.UserDefaultFields});
}

function saveWpImage(data){
    const img_id = data._id;
    var formData1 = {
        title: data.title,
        content: data.description,
        tags: data.tags,
        image_125: data.picture_125_url,
        image_375: data.picture_thumb_url,
        image_458: data.picture_458_280_url,
        image_800: data.picture_800_url,
        image_1500: data.picture_1500_url,
        image_id: img_id.toString(),
        image_seq: data.image_seq,
        dimension: data.dimensions,
        file_type: data.file_type,
        label: data.promotion_title,
        label_link: data.label_link,
        status: "closed"
    };
    request.post({url:WP_API_URL+'/wp-apis.php?type=imageuploader', form: formData1},function(err, httpResponse, body) {
    });
}

function deleteWpImage(image_id){
    var formData1 = {
        image_id: image_id.toString()
    };
    request.post({url:WP_API_URL+'/wp-apis.php?type=image_delete', form: formData1},function(err, httpResponse, body) {
    });
}

function updateWpTags(data){
    var formData1 = {
        image_ids: data.image_ids,
        tags: data.tags,
        status: data.status,
        type: data.type,
        label: data.promotion_title,
        label_link: data.label_link,
        image_title: ((data.image_title)?data.image_title:''),
    };
    request.post({url:WP_API_URL+'/update-tags.php', form: formData1},function(err, httpResponse, body) {
    });
}

router.get('/:image_id/comment/:cnt?', ImageCtrl.listComments);
router.put('/:image_id/comment/:id', passport.authenticate('jwt', { session: false}), ImageCtrl.updateComment);
router.delete('/:image_id/comment/:id', passport.authenticate('jwt', { session: false}), ImageCtrl.deleteComment);
router.put('/:image_id/comment/:id/like-unlike', passport.authenticate('jwt', { session: false}), ImageCtrl.likeUnlikeComment);
router.put('/:image_id/comment/:id/flag-unflag', passport.authenticate('jwt', { session: false}), ImageCtrl.flagUnflagComment);
router.put('/:image_id/share', passport.authenticate('jwt', { session: false}), ImageCtrl.shareImage);
router.post('/validate-image', passport.authenticate('jwt', {session: false}), ImageCtrl.validateImagesForUpload);
router.post('/upload', passport.authenticate('jwt', {session: false}), ImageCtrl.uploadImage);
router.get('/:image_id/similar', /*passport.authenticate('jwt', {session: false}),*/ ImageCtrl.getSimilarImages);
router.get('/campaign', /*passport.authenticate('jwt', {session: false}),*/ ImageCtrl.getAdsImages);
router.get('/story/:story_url', /*passport.authenticate('jwt', {session: false}),*/ ImageCtrl.getStoryImages);

module.exports = router;
