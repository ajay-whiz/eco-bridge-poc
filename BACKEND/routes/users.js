var express = require('express');
var router = express.Router();
const commonConfig = require('../config/common');
const User = require('../models/User').User;
const ProviderModel = require('../models/User').Provider;
const { UserPreferenceModel } = require('../models/UserPreferences');
const Role = require('../models/Role').Role;
const { MediabookModel, MediabookItemModel } = require('../models/Mediabook');
const { MessagesThread } = require('../models/Messages-thread');
const { ReviewModel, RequestModel } = require('../models/Review')
const { Job } = require('../models/Job');
var formidable = require('formidable');
var request = require('request');
var crypto = require('crypto');
const Random = require("random-js");
var _ = require('lodash');
var moment = require('moment');
const {
  BusinessModel,
  BusinessLocationsModel,
  BusinessNamesModel,
  BusinessCategoriesModel,
  BusinessSubCategoriesModel,
  BusinessTypesModel,
  BusinessServiceGroupsModel,
  BusinessServicesModel,
  BusinessConditionsTreatedModel
} = require("../models/Business");
const { Provider, BusinessConfig, api } = require("../controllers/users");
const { Jobs } = require("../controllers/jobs")
const { default: async } = require('async');
/* GET users listing. */

router.get('/follower_mutual_user', passport.authenticate('jwt', { session: false }), api.FollowerFollowingUserList)

router.get('/pros', FUNC.Auth, function (req, res, next) {
  res.render("pros/index");
});

router.get("/show/:id", FUNC.Auth, function (req, res, next) {
  User.findOne({
    _id: req.params.id
  }, function (err, userData) {
    if (err) {
      req.flash('error', 'Unable to find user details.');
      res.redirect("/user");
    } else {
      res.render("users/show", {
        user: userData,
         reg_Date: FUNC.date_formate_new(moment(userData.created).tz('America/Los_Angeles'))
      });
    }
  })
});
router.get('/', FUNC.Auth, function (req, res, next) {
  let myrole = '';
  if(req.params && req.params.role){
    myrole = req.params.role;
  }

  const roles = Role.find(
    { slug: { $in: ['author', 'content_team', 'user_basic', 'ops'] } },
    function (err, roleData) {
      if (err) {
        res.redirect('/user')
      } else {
        res.render('users/index', {
          data: { roleData: roleData, role: myrole }
        })
      }
    },
  );

  
})

router.post('/status', FUNC.Auth, function (req, res, next) {
  var localData = {}
  var { id, status } = req.body

  if (status == 'true') {
    localData.status = true
  } else {
    localData.status = false
  }

  User.update(
    { _id: ObjectId(id) },
    {
      $set: localData,
    },
    function (err, result) {
      if (err) return next(err)
      if (result)
        res.status(200).json({
          message: `status changed ${status}`,
        })
    },
  )
})

router.all('/usersajax', FUNC.Auth, function (req, res, next) {
  var reqData = req.query
  var searchString = reqData.search_string
   var columnNo =
    reqData.order[0] != undefined ? parseInt(reqData.order[0].column) : ''
  var sortOrder = reqData.order[0].dir == 'desc' ? -1 : 1
  var search_criteria = "";
  if(typeof reqData.search_criteria != 'undefined' && reqData.search_criteria != ''){
      search_criteria = reqData.search_criteria;
  }
  switch (columnNo) {
    case 1:
      var sortCond = { $sort: { llast_name: sortOrder } }
      break
    case 2:
      var sortCond = { $sort: { lfirst_name: sortOrder } }
      break
    case 3:
      var sortCond = { $sort: { numericUID: sortOrder } }
      //var sortCond = { $sort: { role: sortOrder } }
      break
    case 4:
      var sortCond = { $sort: { email: sortOrder } }
      break
    case 5:
      var sortCond = { $sort: { news_letter_opt_in: sortOrder } }
      break
    case 6:
      var sortCond = { $sort: { mobile: sortOrder } }
      break
    case 7:
      var sortCond = { $sort: { created: sortOrder } }
      break
    case 8:
      var sortCond = { $sort: { created: sortOrder } }
      break
    default:
      var sortCond = { $sort: { created: sortOrder } }
      break
  }
  var project = {
    $project: {
      picture: 1,
      role: 1,
      author_category: 1,
      last_name: 1,
      first_name: 1,
      email: 1,
      news_letter_opt_in: 1,
      mobile: 1,
      created: 1,
      country_code: 1,
      numericUID: 1,
      UID: 1,
      lfirst_name: { $toLower: '$first_name' },
      llast_name: { $toLower: '$last_name' },
    },
  }
  var userLookupCond = {
    $lookup: {
      from: 'roles',
      localField: 'slug',
      foreignField: 'role',
      as: 'user_roles',
    },
  }
  var deviceLookupCond = {
    $lookup: {
      from: 'devices',
      localField: '_id',
      foreignField: 'customer_id',
      as: 'user_devices',
    },
  }

  var matchCond = {
    $match: {
      is_deleted: false,
      role: { $nin: ['access', 'pro-premium', 'pro-basic'] },
    },
  }

  var queryAggregate = [
    // userLookupCond,
    // deviceLookupCond,
    matchCond,
    project,
    sortCond,
  ]

  // if (searchString != undefined && searchString != '' ) {
  //   searchString = searchString.replace('+', '')
  //   searchString = searchString.replace(/[()]/g, '')

  //   var matchCond = {
  //     $match: {
  //       is_deleted: false,
  //       ...(myrole != '' ? { role: myrole } : { role: {$nin: ['access'] }}),
  //       $or: [
  //         { first_name: new RegExp(searchString.trim(), 'i') },
  //         { last_name: new RegExp(searchString.trim(), 'i') },
  //         { email: new RegExp(searchString.trim(), 'i') },
  //         { country_code: new RegExp(searchString.trim(), 'i') },
  //         { mobile: new RegExp(searchString.trim(), 'i') },
  //         { 'user_devices.device_id': new RegExp(searchString.trim(), 'i') },
  //         { 'user_devices.device_name': new RegExp(searchString.trim(), 'i') },
  //         { 'user_roles.slug': new RegExp(searchString.trim(), 'i') },
  //       ],
  //     },
  //   }

  //   queryAggregate = [
  //     //userLookupCond,
  //     //deviceLookupCond,
  //     {
  //       $addFields: {
  //         numericUID: {
  //           $substrCP: ["$UID", 2, 10]  // Extract numeric part and convert to integer
  //         }
  //       }
  //     },
  //     matchCond,
  //     sortCond,
  //   ]
  // }



  if (searchString !== undefined && searchString !== "") {
   // searchString = searchString.replace("+", "").replace(/[()]/g, "");
    if(search_criteria.length == 0) {
      search_criteria = 'all';
  }
    if(search_criteria.includes("all")) { 
       var matchCond = {
            $match: {
                $or: [
                  { first_name: new RegExp(searchString.trim(), 'i') },
                  { last_name: new RegExp(searchString.trim(), 'i') },
                  { email: new RegExp(searchString.trim(), 'i') },
                  { UID: new RegExp(searchString.trim(), 'i') },
                  { role: new RegExp(searchString.trim(), 'i') }
                  
                ]
            }
        };
    } else {
        
 
        var or_condition = [];
            if(search_criteria.includes("first_name")) {
                var objs = {"first_name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("uid")) {
                var objs = {"UID": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("last_name")) {
                var objs = {"last_name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("email")) {
                var objs = {"email": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("role")) {
                var objs = {"role": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
           

            let matchConditions = {
              "is_deleted": false, // Always include this condition
              "role": { $nin: ['access', 'pro-premium', 'pro-basic'] },
            }
           
         
          matchConditions["$or"] = or_condition;
        var matchCond = { $match: matchConditions };
 
    }

    queryAggregate = [
      //userLookupCond,
      //deviceLookupCond,
      {
        $addFields: {
          numericUID: {
            $substrCP: ["$UID", 2, 10]  // Extract numeric part and convert to integer
          }
        }
      },
      matchCond,
      sortCond,
    ]
}
 
  var total = 0
  var response = {}
  response.draw = 0
  if (reqData.draw != undefined) {
    response.draw = parseInt(reqData.draw) + 1
  }
  response.recordsTotal = total
  response.recordsFiltered = total
  response.data = new Array()
  var skip = parseInt(reqData.start)
  var serial_no = skip + 1
  var limit = parseInt(reqData.length)
  async.waterfall(
    [
      function checkTotalUsers(callback) {
        User.aggregate(queryAggregate)
          .cursor({})
          .exec()
          .on('data', (record) => {
            if (typeof record != 'undefined' && record) {
              total = record.length
              response.recordsTotal += 1
              response.recordsFiltered += 1

            }
          })
          .on('end', () => callback(null, total))
      },
      function getUsersData(totalUser, callback) {
        User.aggregate([
          {
            $addFields: {
              numericUID: {
                $substrCP: ["$UID", 2, 10]   // Extract numeric part and convert to integer
              }
            }
          },
          matchCond,
          project,
          sortCond,
          { $skip: skip },
          { $limit: limit },
        ])
          .cursor({})
          .exec()
          .on('data', (users) => {
            // console.log('abid');
            // console.log(users);
            if (typeof users != 'undefined' && users) {
              var value = users
              var checked = ''
              var statusTitle = 'Click to deactivate'
              if (value.status == true) {
                checked = 'checked'
                statusTitle = 'Click to activate'
              }
              var statusHtml =
                '<input class="check-status" ' +
                checked +
                ' type="checkbox" data-toggle="toggle" data-model_id="user" data-id="' +
                value._id +
                '"  data-on-text="" data-off-text="">'
              if (req.session.user.role == 'access') {
                var actionHtml =
                  '<div class="dropdown d-inline"><button class="btn dropdown-toggle btn-arrow" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"></button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton">'
                  // +'<a href="/image/report?user_id=' +
                  // value._id +
                  // '" class="dropdown-item" data-bs-toggle="tooltip" title="User Journey" data-id="' +
                  // value._id +
                  // '"  ><i class="ti-user"></i> User Journey </a>'
                  + '<a href="/user/edit/' +
                  value._id +
                  '" class="dropdown-item" data-bs-toggle="tooltip" title="Edit" data-id="' +
                  value._id + '">' +
                  // '<i class="ti-pencil"></i>"'+
                  'Edit</a><a href="javascript:;" attr-url="/user/delete/' +
                  value._id +
                  '" class="dropdown-item delete_any_item" data-bs-toggle="tooltip" title="Delete" data-id="' +
                  value._id + '">' +
                  // '"<i class="ti-trash"></i> "'+
                  'Delete</a><a href="/user/show/' +
                  value._id +
                  '" class="dropdown-item" data-bs-toggle="tooltip" title="View Detail" data-id="' +
                  value._id + '">' +
                  // '"<i class="ti-eye"></i>"'+
                  'View</a></div></div>'
              } else {
                var actionHtml =
                  '<div class="dropdown"><button class="btn btn-primary dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> Action </button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton">'
                  // +'<a href="/image/report?user_id=' + value._id +
                  // '" class="dropdown-item" data-bs-toggle="tooltip" title="User Journey" data-id="' + value._id + '"><i class="ti-user"></i> User Journey </a>'
                  + '<a href="/user/show/' + value._id + '" class="dropdown-item" data-bs-toggle="tooltip" title="View Detail" data-id="' + value._id + '"  ><i class="ti-eye"></i> View</a></div></div>'
              }
              var created_date = FUNC.date_formate_new(moment(value.created).tz('America/Los_Angeles'))
              var picture_url =
                ' <a href="' +
                process.env.IMAGE_THUMB_URL +
                value.picture +
                '" title="Image" class="image-popup"> <img src="' +
                process.env.IMAGE_THUMB_URL +
                value.picture +
                '" style="width:60px;height:60px;" > </a>'
              var role = ''
              if (value.role == 'content_team') {
                role = 'Content Team'
              }
              if (value.role == 'access') {
                role = 'Administrator'
              }
              if (value.role == 'author') {
                role =
                  'Author (' +
                  _.capitalize(value.author_category || 'contributor') +
                  ')'
              }
              if (value.role == 'pro-basic') {
                role = 'Pro-Basic'
              }
              if (value.role == 'user-premium') {
                role = 'User-Premium'
              }
              if (value.role == 'pro-premium') {
                role = 'Pro-Premium'
              }
              if (value.role == 'user_basic') {
                role = 'User-Basic'
              }
              if (value.role == 'ops') {
                role = 'Ops-Team'
              } 

              // News letter opt-in flag
              value.news_letter_opt_in = value.news_letter_opt_in ? 'Yes' : 'No'

              var objectData = {
                serial_no: serial_no,
                picture_url: "<div class='text-left'>" + picture_url + '</div>',
                role: "<div class='text-left'>" + role + '</div>',
                first_name:
                  "<div class='text-left'>" + `${value.first_name}` + '</div>',
                last_name:
                  "<div class='text-left'>" + `${value.last_name}` + '</div>',
                email: "<div class='text-left'>" + value.email + '</div>',
                news_letter_opt_in:
                  "<div class='text-left'>" +
                  value.news_letter_opt_in +
                  '</div>',
                contact_number:
                  "<div class='text-left'>" +
                  (value && value.mobile
                    ? `(${value.country_code}) ${value.mobile}`
                    : '') +
                  '</div>',
                created_date:
                  "<div class='text-left'><span style='white-space: pre;'>" + created_date + '</span></div>',
                //status:	statusHtml,
                check_box:
                  '<input class="is_selected" type="checkbox" data-toggle="toggle" data-bs-toggle="tooltip" title="Delete" id="' +
                  value._id +
                  '" >' + actionHtml,
                UID: value.UID,
                LABEL_MANUFACTURE_DATE: DM.LABEL_MANUFACTURE_DATE,
              }
              response.data.push(objectData)
              serial_no++
            }
          })
          .on('end', () => callback(null))
          .on('error', (err) => {
            // Handle errors during query execution
            console.error('Error during aggregation:', err.message);
            callback(err); // Call the callback with an error
          });
      },
    ],
    function (err) {
      if (err) {
        res.status(400).json(JSON.parse(JSON.stringify(response)))
      }
      res.json(JSON.parse(JSON.stringify(response)))
    },
  )
})


router.all('/prosajax', FUNC.Auth, function (req, res, next) {
  var reqData = req.query;
  var searchString = reqData.search_string;
  var columnNo = (reqData.order[0] != undefined) ? parseInt(reqData.order[0].column) : '';
  var sortOrder = reqData.order[0].dir == 'desc' ? -1 : 1;
  var search_criteria = "";
  if(typeof reqData.search_criteria != 'undefined' && reqData.search_criteria != ''){
      search_criteria = reqData.search_criteria;
  }
  switch (columnNo) {
    case 1:
      var sortCond = { $sort: { "name.name": sortOrder } }; //business name
      break;
    case 2:
      var sortCond = { $sort: { numericUID: sortOrder } } //prod_id
      break;
    case 3:
      var sortCond = { $sort: { "name": sortOrder } }; //busy=Type
      break;
    case 4:
      var sortCond = { $sort: { "email": sortOrder } };
      break;
    case 5:
      var sortCond = { $sort: { "news_letter_opt_in": sortOrder } };
      break;
    case 6:
      var sortCond = { $sort: { "mobile": sortOrder } };
      break;
    case 7:
      var sortCond = { $sort: { "created": sortOrder } };
      break;
    case 8:
      var sortCond = { $sort: { "created": sortOrder } };
      break;
      case 9:
      var sortCond = { $sort: { "alert": sortOrder } };
      break;
      case 10:
      var sortCond = { $sort: { "alert_trigger": sortOrder } };
      break;
    default:
      var sortCond = { $sort: { "created": sortOrder } };
      break;
  }
  
  var project =
  {
    "$project": {
      "name": 1
    }
  }

  var matchCond = {
    $match: {
        "is_deleted": false
    }
};

if (searchString !== undefined && searchString !== "") {
    searchString = searchString.replace("+", "").replace(/[()]/g, "");
    if(search_criteria.length == 0) {
      search_criteria = 'all';
  }
    if(search_criteria.includes("all")) { 
        matchCond = {
            $match: {
                $or: [
                     { "name.name": new RegExp(searchString.trim(), 'i') },
                    { "industry.name": new RegExp(searchString.trim(), 'i') },
                    { "category.name": new RegExp(searchString.trim(), 'i') },
                    { "subcategory.name": new RegExp(searchString.trim(), 'i') },
                    { "office_type": new RegExp(searchString.trim(), 'i') },
                    { "user.UID": new RegExp(searchString.trim(), 'i') },
                    { "user.role": new RegExp(searchString.trim(), 'i') }
                ]
            }
        };
    } else {
        
 
        var or_condition = [];
            if(search_criteria.includes("business_name")) {
                var objs = {"name.name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("pro_id")) {
                var objs = {"user.UID": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("industry")) {
                var objs = {"industry.name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("pro_category")) {
                var objs = {"category.name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("pro_sub_category")) {
                var objs = {"subcategory.name": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("location")) {
                var objs = {"office_type": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("pro_type")) {
              var objs = {"user.role": new RegExp((searchString).trim(), 'i') }
              or_condition.push(objs);
          }
         

        let matchConditions = {
            
        }
         
          matchConditions["$or"] = or_condition;
        var matchCond = { $match: matchConditions };
 
    }
}

var queryAggregate = [matchCond, project, sortCond];

  


  var total = 0;
  var response = {};
  response.draw = 0;
  if (reqData.draw != undefined) {
    response.draw = parseInt(reqData.draw) + 1;
  }
  response.recordsTotal = total;
  response.recordsFiltered = total;
  response.data = new Array();
  var skip = parseInt(reqData.start);
  var serial_no = skip + 1;
  var limit = parseInt(reqData.length);
  async.waterfall([
    
    function getProvidersData(callback) {
     
  
   
      var condition = { is_deleted: false};
      BusinessModel.aggregate([
        { $match: condition },
        { $lookup: { from: "businessnames", localField: "name", foreignField: "_id", as: "name" } },
        { $unwind: "$name" },
        { $match: { "name.status": true } },
        { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
        { $match: { "user.is_deleted": { $ne: true } } },
        { $addFields: { numericUID: { $substrCP: ["$user.UID", 2, 10] } } },
        { $lookup: { from: "businesscategories", localField: "category", foreignField: "_id", as: "category" } },
        { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "businesssubcategories", localField: "subcategory", foreignField: "_id", as: "subcategory" } },
        { $unwind: { path: "$subcategory", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "industries", localField: "category.industry", foreignField: "_id", as: "industry" } },
        { $unwind: { path: "$industry", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "businesstypes", localField: "types", foreignField: "_id", as: "types" } },
        { $unwind: { path: "$types", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "businesslocations", localField: "locations.location", foreignField: "_id", as: "location" } },
        { $unwind: { path: "$location", preserveNullAndEmptyArrays: true } },
        matchCond,
         {
          $facet: {
              metadata: [{ $count: "totalUsers" }],
              data: [
                  sortCond,
                  { "$skip": skip },
                  { "$limit": limit }
              ]
          }
      }
     
    ]).exec()
      .then(result => {
          const metadata = result[0]?.metadata[0] || { totalUsers: 0 };
          const usersData = result[0]?.data || [];

          response.recordsTotal = metadata.totalUsers;
          response.recordsFiltered = metadata.totalUsers;
          
          callback(null, usersData);
      })
      .catch(err => {
        console.error("Aggregation error:", err);
        callback(err);
    });
  },
  function processUsers(usersData, callback) {
    let formattedUsers = usersData.map(value => {
       
             
            var checked = "";
            var statusTitle = "Click to deactivate";
            if (value.status == true) { checked = "checked"; statusTitle = "Click to activate"; }
            var statusHtml = '<input class="check-status" ' + checked + ' type="checkbox" data-toggle="toggle" data-model_id="user" data-id="' + value._id + '"  data-on-text="" data-off-text="">';
            if (req.session.user.role == 'access') {
              var actionHtml = '<div class="dropdown d-inline"><button class="btn btn-arrow dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"></button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton">'
              // +'<a href="/image/report?user_id=' + value._id + '" class="dropdown-item" data-bs-toggle="tooltip" title="User Journey" data-id="' + value._id + '"  ><i class="ti-user"></i> User Journey </a>'
              +'<a href="/user/edit/' + value._id + '" class="dropdown-item" data-bs-toggle="tooltip" title="Edit" data-id="' + value._id + '"  ><i class="ti-pencil"></i> Edit</a><a href="javascript:;" attr-url="/user/delete/' + value._id + '" class="dropdown-item delete_any_item" data-bs-toggle="tooltip" title="Delete" data-id="' + value._id + '"  ><i class="ti-trash"></i> Delete</a><a href="/user/show/' + value._id + '" class="dropdown-item" data-bs-toggle="tooltip" title="View Detail" data-id="' + value._id + '"  ><i class="ti-eye"></i> View</a></div></div>';
            } else {
              var actionHtml = '<div class="dropdown d-inline"><button class="btn btn-arrow dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"></button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton">'+
              // '<a href="/image/report?user_id=' + value._id + '" class="dropdown-item" data-bs-toggle="tooltip" title="User Journey" data-id="' + value._id + '"  ><i class="ti-user"></i> User Journey </a>'
              +'<a href="/user/show/' + value._id + '" class="dropdown-item" data-bs-toggle="tooltip" title="View Detail" data-id="' + value._id + '"  ><i class="ti-eye"></i> View</a></div></div>';
            }
            var actionHtml='<div class="dropdown d-inline"><button class="btn btn-arrow dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"></button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton"><a href="'+process.env.ANGULAR_URL+'pro/user/' + value.user.username + '" target="_blank" class="dropdown-item" data-bs-toggle="tooltip" title="Pro Journey" data-id="' + value.user.username + '" ><i class="ti-user"></i> Pro Profile </a><a href="javascript:;" attr-url="/user/pros/delete/' + value._id + '" class="dropdown-item delete_any_item" data-bs-toggle="tooltip" title="Delete" data-id="' + value._id + '"  ><i class="ti-trash"></i> Delete</a></div></div>';
            var created_date = FUNC.date_formate_new(moment(value.created).tz('America/Los_Angeles'));
            var picture_url = ' <a href="' + process.env.IMAGE_THUMB_URL + value.picture + '" title="Image" class="image-popup"> <img src="' + process.env.IMAGE_THUMB_URL + value.picture + '" style="width:60px;height:60px;" > </a>';
            var role = '';
            if (value.user.role == 'content_team') {
              role = 'Content Team';
            }
            if (value.user.role == 'access') {
              role = 'Administrator';
            }
            if (value.user.role == 'author') {
              role = 'Author (' + (_.capitalize(value.author_category || 'contributor')) + ')';
            }
            if (value.user.role == 'pro-basic') {
              role = 'Basic';
            }
            if (value.user.role== 'user-premium') {
              role = 'User-Premium';
            }
            if (value.user.role == 'pro-premium') {
              role = 'Premium';
            }
            if (value.user.role == 'user_basic') {
              role = 'User-Basic';
            }
             
            // News letter opt-in flag
            value.news_letter_opt_in = value.news_letter_opt_in ? "Yes" : "No";
            var alertData = '<select class="alert-status ' + (value.alert ? 'text-danger' : '') + '" data-id="' + value._id + '">'
            + '<option value="true" ' + (value.alert ? 'selected="selected"' : '') + '>On</option>'
            + '<option value="false" ' + (!value.alert ? 'selected="selected"' : '') + '>Off</option>'
            + '</select>';
            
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

            
           return {
              business_name: "<div class='text-left'>" + `${value.name.name}` + "</div>",
              pro_id: "<div class='text-left'> </div>",
              subscription_plan: "<div class='text-left'>"+`${role}`+"</div>",
              office_type: "<div class='text-left'>"+`${value.office_type.charAt(0).toUpperCase()+ String(value.office_type).slice(1)}`+"</div>",
              alert_flag: "<div class='text-left'>" + alertData + "</div>", 
              alert_trigger: "<div class='text-left'>"+value.alert_trigger && value.alert_trigger!== undefined ?value.alert_trigger:''+"</div>",     
              newsletter: "<div class='text-left'>"+`${value.news_letter_opt_in}`+"</div>",             
              payments: "<div class='text-left'></div>",
              payment_history: "<div class='text-left'></div>",
            //  customer_support_notes: "<div class='text-left'>"+value.notes && value.notes!== undefined ?value.notes:''+"</div>",
              customer_support_notes: '<p style="cursor:pointer" class="openProNotesPop text-left" data-id="'+value._id+'">'+value_notes_text+'<p>',
              member_since: "<div class='text-left'><span style='white-space: pre;'>" + created_date + "</span></div>",
              website: "<div class='text-left'></div>",
              role: "<div class='text-left'>"+`${value.user.role}`+"</div>",
              UID: "<div class='text-left'>"+`${value.user.UID}`+" </div>",
              emp_title: "<div class='text-left'>" + `${value.user.job_type}` + "</div>",
              address: "<div class='text-left'>" + (value.location && value.location.address ? `${value.location.address} ` : '') + "</div>", 
              country: "<div class='text-left'>" + (value.location && value.location.country ? 'USA' : 'USA') +  "</div>", 
              city: "<div class='text-left'>" + (value.location && value.location.city ? `${value.location.city} ` : '') +  "</div>", 
              state: "<div class='text-left'>" + (value.location && value.location.state_code ? `${value.location.state_code} ` : '') +  "</div>", 
              zip: "<div class='text-left'>" + (value.location && value.location.zip ? `${value.location.zip} ` : '') +  "</div>", 
              zips: "<div class='text-left'>" + (value.location && value.location.zips ? `${value.location.zips} ` : '') +  "</div>",
              service_delivery: "<div class='text-left'></div>",
              state_license: "<div class='text-left'>" + (value.location && value.location.license ? `${value.location.license} ` : '') +  "</div>",
              extended_market: "<div class='text-left'></div>",
               bus_type: "<div class='text-left'>" + (value.types && value.types.name ? `${value.types.name} ` : '') + "</div>",
               industry: "<div class='text-left'>" + (value.industry && value.industry.name ? `${value.industry.name} ` : '') + "</div>",
               category: "<div class='text-left'>" + (value.category && value.category.name ? `${value.category.name} ` : '') + "</div>",
               subcategory: "<div class='text-left'>" + (value.subcategory && value.subcategory.name ? `${value.subcategory.name} ` : '') + "</div>",
              first_name: "<div class='text-left'>" + `${value.user.first_name}` + "</div>",
              last_name: "<div class='text-left'>" + `${value.user.last_name}` + "</div>",
              email: "<div class='text-left'>" + `${value.user.email}` + "</div>", 
              contact_number: "<div class='text-left'>" + (value.location && value.location.phone ? `(${value.location.phone.cnt_code}${value.location.phone.num}) ` : '') + "</div>",
              created_date: "<div class='text-left'>" + created_date + "</div>",
              //status:	statusHtml,
              check_box: '<input class="is_selected" type="checkbox" data-toggle="toggle" data-bs-toggle="tooltip" title="Delete" id="' + value._id + '" >'+actionHtml,
               LABEL_MANUFACTURE_DATE: DM.LABEL_MANUFACTURE_DATE,
              };
            });
    
            callback(null, formattedUsers);
        }
    ], function (err, result) {
        if (err) {
            console.error("Error in waterfall function:", err);
            return res.status(500).json({ error: "Internal Server Error" });
        }
        response.data = result;
        res.json(response);
    });

});
router.get('/add', FUNC.Auth, function (req, res, next) {
  if (req.session.user.role == 'access') {
    var mysort = { name: 1 }
    Role.find(
      { slug: { $in: ['author', 'content_team', 'user_basic', 'ops'] } },
      function (err, roleData) {
        if (err) {
          req.flash('error', 'Unable to get roles.')
          res.redirect('/user')
        } else {
          res.render('users/add', {
            data: { roleData: roleData },
          })
        }
      },
    ).sort(mysort)
  } else {
    req.flash('error', 'Invalid Access')
    return res.redirect('/user')
  }

  /*res.render("users/add", {
      data: {}
  });*/
})

router.post('/register', addNewUser)

router.post('/add', addNewUser)

router.get('/edit/:id', FUNC.Auth, function (req, res, next) {
  var condition = {}
  if (
    req.session.user.role == 'access' ||
    req.session.user._id == req.params.id
  ) {
    User.findOne(
      {
        _id: req.params.id,
      },
      function (err, data) {
        if (err) {
          return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: 'Something went Wrong.',
          })
        } else {
          var mysort = { name: 1 }
          if (data.role === 'user_basic' || data.role === 'user-premium'|| data.role === 'ops') {
            condition = {
              slug: { $in: ['author', 'user_basic', 'user-premium','ops'] },
            }
          } else if (data.role === 'pro-basic' || data.role === 'pro-premium') {
            condition = {
              slug: { $in: ['author', 'pro-basic', 'pro-premium'] },
            }
          } else {
            condition = { slug: { $in: ['author', 'content_team'] } }
          }
          Role.find(condition, function (err, roleData) {
            if (err) {
              req.flash('error', 'Unable to get roles.')
              res.redirect('/user')
            } else {
              data.roleData = roleData
              if (req.session.user._id == req.params.id) {
                return res.render('users/profile', {
                  data: data,
                })
              } else {
                return res.render('users/edit', {
                  data: data,
                })
              }
            }
          }).sort(mysort)
        }
      },
    )
  } else {
    req.flash('error', 'Invalid Access')
    return res.redirect('/user')
  }
})

router.get('/detail/:email',
  /*passport.authenticate('jwt', { session: false }),*/
  function (req, res, next) {
    var { email } = req.params,
      condition = { email: email }
    if (!email) {
      return res
        .status(HttpStatus.BAD_REQUEST)
        .json({ status: 'error', message: 'Email/Username is required.' })
    }
    if (!FUNC.validateEmail(email)) {
      condition = { username: email }
    }
    User.findOne(condition, '-password -login_token -login_type')
      .populate({
        path: 'business',
        model: 'Business',
        populate: [
          {
            path: 'name',
            model: 'BusinessNames',
            select: '_id, name',
          },
          {
            path: 'category',
            model: 'BusinessCategories',
            select: '_id name subcategories',
          },
          {
            path: 'subcategory',
            model: 'BusinessSubCategories',
            select: '_id name',
          },
          {
            path: 'locations.location',
            model: 'BusinessLocations',
            populate: [
              {
                path: 'services.service',
                model: 'BusinessServices',
                select: '_id name commaValue',
              },
              {
                path: 'conditions_treated.solution',
                model: 'BusinessConditionsTreated',
                select: '_id name commaValue',
              },
            ],
          },
        ],
      }).then(function (userData) {
        if (['pro-basic', 'pro-premium'].indexOf(userData.role) > -1) {
          async.waterfall(
            [
              function getMediabook(cb) {
                MediabookModel.findOne(
                  { created_by: userData._id, seq: 2, default: true },
                  function (err, MBdata) {
                    if (err) {
                      cb('Error occured')
                    } else {
                      var proData = Object.assign({}, userData['_doc'])
                      proData.picture_url =
                        userData && userData.picture_url
                          ? userData.picture_url
                          : ''
                      proData.cover_picture_url =
                        userData && userData.cover_picture_url
                          ? userData.cover_picture_url
                          : ''
                      if (MBdata) {
                        MediabookItemModel.findOne(
                          {
                            mediabook: MBdata._id,
                            type: { $in: ['IMG', 'XP'] },
                            active: true,
                          },
                          { image_url: 1 },
                        )
                          .sort({ seq: 1 })
                          .lean()
                          .exec(function (err, item) {
                            if (err) {
                              return cb(err)
                            }
                            if (item && item.image_url && item.image_url) {
                              proData.about_us_image = item.image_url
                                ? item.image_url
                                : ''
                              proData.about_us_id = MBdata._id
                            }
                            cb(null, proData)
                          })
                      } else {
                        cb(null, proData)
                      }
                    }
                  },
                )
              },
            ],
            function (err, data) {
              if (err) {
                return res.json({
                  status: 'error',
                  message: 'Something wrong.',
                })
              } else {

                UserPreferenceModel.findOne({ userId: userData._id, is_deleted: false }, 'allow_message').then((userPreferenceData) => {
                  data.allow_message = userPreferenceData.allow_message ? userPreferenceData.allow_message : false;
                  return res.json({ status: 'success', data: data })
                }).catch((err) => {
                  userData.allow_message = false;
                  return res.json({ status: 'success', data: data })
                })


              }
            },
          )
        } else {
          UserPreferenceModel.findOne({ userId: userData._id, is_deleted: false }, 'allow_message').then((userPreferenceData) => {
            userData.allow_message = userPreferenceData.allow_message ? userPreferenceData.allow_message : false;
            return res.json({ status: 'success', data: userData })
          }).catch((err) => {
            userData.allow_message = false;
            return res.json({ status: 'success', data: userData })
          })


        }
      })
      .catch(function (err) {
        return res.json({ status: 'error', message: 'Something wrong.' })
      })
  },
)

router.post('/detailnew', function (req, res, next) {
  var { user_ids } = req.body
  // if (usersEmail.length<=0 || !(usersEmail instanceof Array)) {
  //   return res
  //     .status(HttpStatus.BAD_REQUEST)
  //     .json({ status: 'error', message: 'Emails are required.' })
  // }user_ids
  var ids = user_ids.split(",");
  User.find({ username: { $in: ids } }, '-password -login_token -login_type ', { lean: true })
    .populate({
      path: 'business',
      model: 'Business',
      populate: [
        {
          path: 'name',
          model: 'BusinessNames',
          select: '_id, name',
        },

      ],
    }).lean().then(function (userData) {



      for (let i = 0; i < userData.length; i++) {

        userData[i]['picture_url'] = urljoin(process.env.IMAGE_THUMB_URL, userData[i].picture);

      }


      return res.json({ status: 'success', data: userData })
    }).catch(function (err) {
      // console.log(err)
      return res.json({ status: 'error', message: 'Something wrong.' })
    })
}
)

router.post('/follow-unfollow',
  passport.authenticate('jwt', { session: false }),
  function (req, res) {
    var body = req.body
    if (body && !body.email) {
      return res.json({ status: 'error', message: 'Email is required.' })
    } else if (body && !body.uuid) {
      return res.json({ status: 'error', message: 'UUID is required.' })
    } else if (body && !body.task) {
      return res.json({ status: 'error', message: 'Task is required.' })
    } else {

      var username = "abid";
      var password = "6=4sP!bRecRo";
      var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");



      request.post(
        {
          url: BB_API_URL + '/follow_unfollow_user', headers: {
            "Authorization": auth
          }, form: body
        },
        function (err, httpResponse, resBody) {
          if (err) {
            return res.json({ status: 'error', messages: err })
          } else {
            return res.json({ status: 'success', data: resBody })
          }
        },
      )
    }
  },
)

var processNotificationData = function (notification, cb) {
  var bodyShort = notification.bodyShort.replace(/\[\[|\]\]/g, '').split(', ')
  var date = moment(notification.datetime)
  // var participants = notification.participants;
  // var participants = [];
  var message
  switch (bodyShort[0]) {
    case 'notifications:user_started_following_you':
      message = '<strong>' + bodyShort[1] + '</strong> started following you.'
      break
    case 'notifications:user_started_following_you_dual':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> and <strong>' +
        bodyShort[2] +
        '</strong> started following you.'
      break
    case 'notifications:user_started_following_you_multiple':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> and ' +
        bodyShort[2] +
        ' others started following you'
      break
    case 'notifications:user_stopped_following_you':
      message = '<strong>' + bodyShort[1] + '</strong> stopped following you.'
      break
    case 'notifications:user_stopped_following_you_dual':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> and <strong>' +
        bodyShort[2] +
        '</strong> stopped following you.'
      break
    case 'notifications:user_stopped_following_you_multiple':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> and ' +
        bodyShort[2] +
        ' others stopped following you'
      break
    case 'notifications:user_posted_topic':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> has posted a topic: ' +
        bodyShort[2]
      break
    case 'notifications:user_mentioned_you_in':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> has mentioned you a topic: ' +
        bodyShort[2]
      break
    case 'notifications:user_posted_to':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> has posted a reply to: ' +
        bodyShort[2]
      break
    case 'notifications:user_posted_to_dual':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> and <strong>' +
        bodyShort[2] +
        '</strong> have posted replies to: ' +
        bodyShort[3]
      break
    case 'notifications:user_posted_to_multiple':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> and ' +
        bodyShort[2] +
        ' others have replied to: ' +
        bodyShort[3]
      break
    case 'notifications:upvoted_your_post_in':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> has liked your post in ' +
        bodyShort[2]
      break
    case 'notifications:upvoted_your_post_in_dual':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> and <strong>' +
        bodyShort[2] +
        '</strong> have liked your post in ' +
        bodyShort[3]
      break
    case 'notifications:upvoted_your_post_in_multiple':
      message =
        '<strong>' +
        bodyShort[1] +
        '</strong> and ' +
        bodyShort[2] +
        ' others have liked your post in ' +
        bodyShort[3]
      break
  }
  return cb(null, {
    user: notification.user,
    type: notification.type,
    message: message,
    topicTitle: notification.topicTitle || bodyShort[2],
    read: notification.read,
    nid: notification.nid,
    path: notification.path,
    date: date.format('MMM D, YYYY'),
    time: date.format('h:mm A'),
    timestamp: new Date(notification.datetime)
  })
  // async.waterfall(
  //   [
  //     function(cb){
  //       User.find({username: {$in:participants}},
  //         {first_name: 1, last_name:1, username: 1, role:1, business_name:1, picture:1},
  //         cb
  //       );
  //     },
  //     function(users, cb){
  //       let message, date;
  //       let topic = notification.topicTitle || bodyShort[2]
  //       var notificationList = _.map(users, (user) => {
  //         date = moment(notification.datetime);
  //         switch(notification.type){
  //           case 'follow':
  //             message = 'Started following you.';
  //             break;
  //           case 'new-topic':
  //             message = 'posted a new topic in ' + topic + '.';
  //             break;
  //           case 'new-reply':
  //             message = 'replied to your post in ' + topic + '.';
  //             break;
  //           case 'upvote':
  //             message = 'liked your post in ' + topic + '.';
  //             break;
  //         }
  //         return {
  //           user: user,
  //           type: notification.type,
  //           message: message,
  //           topicTitle: notification.topicTitle || bodyShort[2],
  //           read: notification.read,
  //           path: notification.path,
  //           date: date.format('MMM D, YYYY'),
  //           time: date.format('h:mm A'),
  //         };
  //       });
  //       cb(null, notificationList);
  //     }
  //   ], cb
  // );
}

router.get('/notifications',
  passport.authenticate('jwt', { session: false }),
  function (req, res) {
    var unreadCount = 0
    async.waterfall(
      [
        function (cb) {
          var username = "abid";
          var password = "6=4sP!bRecRo";
          var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");

          request.get(
            {
              url: `${BB_API_URL}/api/get-notifications/${req.user.username}`,
              headers: {
                "Authorization": auth
              }
            },
            cb,
          )
        },
        function (httpResponse, body, cb) {
          var data = JSON.parse(body)
          let result = []
          async.eachSeries(
            data.notifications,
            function (notification, next) {
              processNotificationData(notification, function (err, data) {
                result = result.concat(data)
                if (!notification.read) {
                  unreadCount += 1
                }
                next()
              })
            },
            function (err) {
              cb(err, result)
            },
          )
        },
      ],
      function (err, result) {
        if (err) {
          console.log(err)
          return res.json({ status: 'error', messages: err })
        } else {
          console.log('result :>> ', result);
          // result = result.filter((value) =>
          //   value?.read !== true
          // )
          if (unreadCount != 0) {
            result = result.filter((value) =>
              value?.read !== true
            )
          } else {
            result = result.slice(0, 15)
          }
          return res.json({
            status: 'success',
            unreadCount: unreadCount,
            data: result,
          })
        }
      },
    )
  },
)
router.post('/notifications',
  passport.authenticate('jwt', { session: false }),
  async function (req, res) {
    try {
      const { nids, uid } = req?.body
      const data = await new Promise((resolve, reject) => {
        request.post(
          {
            url: `${BB_API_URL}/api/get-notifications`,
            form: {
              nid: nids,
              uid: uid
            }
          }, (error, data) => {
            if (error) {
              return reject(error)
            }
            return resolve(JSON.parse(data.body))
          }
        )
      })
      return res.status(200).json(data)
    } catch (error) {
      console.log('error :>> ', error);
      return res.status(500).json({
        error: error.message
      })

    }
  }
)

router.get('/follower-following-status/:userSlug',
  passport.authenticate('jwt', { session: false }),
  function (req, res) {
    if (!req.params.userSlug) {
      return res.json({ status: 'error', message: 'User slug is required.' })
    }
    var username = "abid";
    var password = "6=4sP!bRecRo";
    var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");
    request.get(
      {
        url: `${BB_API_URL}/api/user/${req.params.userSlug}/followers`,
        headers: {
          "Authorization": auth
        }
      },
      function (err, httpResponse, body) {
        if (err) {
          console.log(err)
          return res.json({ status: 'error', messages: err })
        } else {
          return res.json({
            status: 'success',
            data: { httpResponse: httpResponse, body: body },
          })
        }
      },
    )
  },
)

router.get('/mediabook-followers-counts/:userSlug',
  function (req, res) {
    if (!req.params.userSlug) {
      return res.json({ status: 'error', message: 'User slug is required.' })
    }
    var username = "abid";
    var password = "6=4sP!bRecRo";
    var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");
    request.get(
      {
        url: `${BB_API_URL}/api/user/${req.params.userSlug}/details/${req.params.userSlug}`,
        headers: {
          "Authorization": auth
        }
      },
      function (err, httpResponse, body) {
        if (err) {
          return res.json({ status: 'error', messages: err })
        } else {
          const parseBody = JSON.parse(body)
          const followerCount =
            parseBody && parseBody.followerCount ? parseBody.followerCount : 0
          const followingCount =
            parseBody && parseBody.followingCount ? parseBody.followingCount : 0
          const isFollowing =
            parseBody && parseBody.isFollowing ? parseBody.isFollowing : false
          const isFollowingEachOther =
            parseBody && parseBody.isFollowingEachOther
              ? parseBody.isFollowingEachOther
              : false
          const isFollower = parseBody && parseBody.isFollower ? parseBody.isFollower : false
          //get user data
          User.findOne({ username: req.params.userSlug }, function (
            err,
            result,
          ) {
            UserPreferenceModel.findOne(
              { userId: result._id, is_deleted: false },
              async function (err, UserPreferenceModelResult) {
                var allow_message = false
                let roomIds = ['chat_' + req?.user?._id + '_' + result?._id, 'chat_' + result?._id + '_' + req?.user?._id]
                let mt = await MessagesThread.findOne({ roomId: { $in: roomIds } }).sort({ _id: -1 }).limit(1);
                let blocked = false;
                if (mt?.users.length > 0) {
                  for (let i = 0; i < mt?.users.length; i++) {
                    if (mt.users[i]._id != result?._id) {
                      blocked = mt.users[i].isBlocked;
                      // break;
                    }
                  }
                }

                if (err) {
                  //console.log("Error: Unable to get location preference", err);
                  // return res.json({ status: "error", message: err.message });
                } else {
                  // var allow_message=false;
                  if (UserPreferenceModelResult != null && UserPreferenceModelResult.allow_message == true) {
                    allow_message = true
                  }
                }
                return res.json({
                  status: 'success',
                  data: {
                    follower: followerCount,
                    following: followingCount,
                    isFollowing: isFollowing,
                    isFollower: isFollower,
                    isFollowingEachOther: isFollowingEachOther,
                    // allow_message: allow_message,
                    blocked: blocked
                  },
                })
              },
            )
          })
        }
      },
    )
  },
)

router.get('/follower-following-count/:userSlug',
  passport.authenticate('jwt', { session: false }),
  function (req, res) {
    if (!req.params.userSlug) {
      return res.json({ status: 'error', message: 'User slug is required.' })
    }
    var username = "abid";
    var password = "6=4sP!bRecRo";
    var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");
    request.get(
      {
        url: `${BB_API_URL}/api/user/${req.params.userSlug}/details/${req.user.username}`,
        headers: {
          "Authorization": auth
        }
      },
      function (err, httpResponse, body) {
        if (err) {
          return res.json({ status: 'error', messages: err })
        } else {
          const parseBody = JSON.parse(body)
          const followerCount =
            parseBody && parseBody.followerCount ? parseBody.followerCount : 0
          const followingCount =
            parseBody && parseBody.followers ? parseBody.followers.length : 0
          // parseBody && parseBody.followingCount ? parseBody.followingCount : 0
          const isFollowing =
            parseBody && parseBody.isFollowing ? parseBody.isFollowing : false
          const isFollowingEachOther =
            parseBody && parseBody.isFollowingEachOther
              ? parseBody.isFollowingEachOther
              : false
          const isFollower = parseBody && parseBody.isFollower ? parseBody.isFollower : false
          //get user data
          User.findOne({ username: req.params.userSlug }, function (
            err,
            result,
          ) {
            UserPreferenceModel.findOne(
              { userId: result._id, is_deleted: false },
              async function (err, UserPreferenceModelResult) {
                var allow_message = false
                let roomIds = ['chat_' + req?.user?._id + '_' + result?._id, 'chat_' + result?._id + '_' + req?.user?._id]
                let mt = await MessagesThread.findOne({ roomId: { $in: roomIds } }).sort({ _id: -1 }).limit(1);
                let blocked = false;
                if (mt?.users.length > 0) {
                  for (let i = 0; i < mt?.users.length; i++) {
                    if (mt.users[i]._id != result?._id) {
                      blocked = mt.users[i].isBlocked;
                      // break;
                    }
                  }
                }

                if (err) {
                  //console.log("Error: Unable to get location preference", err);
                  // return res.json({ status: "error", message: err.message });
                } else {
                  // var allow_message=false;
                  if (UserPreferenceModelResult != null && UserPreferenceModelResult.allow_message == true) {
                    allow_message = true
                  }
                }
                return res.json({
                  status: 'success',
                  data: {
                    follower: followerCount,
                    following: followingCount,
                    isFollowing: isFollowing,
                    isFollower: isFollower,
                    isFollowingEachOther: isFollowingEachOther,
                    allow_message: allow_message,
                    blocked: blocked
                  },
                })
              },
            )
          })
          //end abid
        }
      },
    )
  },
)

router.get('/follow-info/:userSlug', function (req, res) {
  if (!req.params.userSlug) {
    return res.json({ status: 'error', message: 'User slug is required.' })
  }
  var username = "abid";
  var password = "6=4sP!bRecRo";
  var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");
  request.get(
    {
      url: `${BB_API_URL}/api/user/${req.params.userSlug}`,
      headers: {
        "Authorization": auth
      }
    },
    function (err, httpResponse, body) {
      if (err) {
        return res.json({ status: 'error', messages: err })
      } else {
        const parseBody = JSON.parse(body)
        const followerCount =
          parseBody && parseBody.followerCount ? parseBody.followerCount : 0
        const followingCount =
          parseBody && parseBody.followingCount ? parseBody.followingCount : 0
        return res.json({
          status: 'success',
          data: {
            follower: followerCount,
            following: followingCount,
          },
        })
      }
    },
  )
})

router.post('/update-password',
  passport.authenticate('jwt', { session: false }),
  function (req, res) {
    var body = req.body
    if (body && !body.email) {
      return res.json({ status: 'error', message: 'Email is required.' })
    } else if (body && !body.oldPassword) {
      return res.json({ status: 'error', message: 'Old password is required.' })
    } else if (body && !body.newPassword) {
      return res.json({ status: 'error', message: 'New password is required.' })
    } else {
      User.findOne({ email: body.email }).then(function (userObj) {
        if (!userObj) {
          return res.json({ status: 'error', message: 'User not found.' })
        } else {
          bcrypt.compare(body.oldPassword, userObj.password, function (
            err,
            hash_result,
          ) {
            if (hash_result) {
              var localData = {}
              async.waterfall(
                [
                  function bcryptPassword(callback) {
                    if (
                      typeof body.newPassword !== 'undefined' &&
                      body.newPassword !== ''
                    ) {
                      bcrypt.genSalt(10, function (err, salt) {
                        if (err) return next(err)
                        bcrypt.hash(body.newPassword, salt, function (
                          err,
                          hash,
                        ) {
                          if (err) return next(err)
                          localData.password = hash
                          callback(null)
                        })
                      })
                    } else {
                      callback(null)
                    }
                  },
                ],
                function () {
                  User.findOneAndUpdate(
                    { email: body.email },
                    { $set: localData },
                    { new: true },
                  )
                    .populate({
                      path: 'business',
                      populate: [
                        {
                          path: 'name',
                          model: 'BusinessNames',
                          select: '_id, name',
                        },
                        {
                          path: 'category',
                          model: 'BusinessCategories',
                          select: '_id name subcategories',
                        },
                        {
                          path: 'locations.location',
                          model: 'BusinessLocations',
                        },
                      ],
                    })
                    .exec(function (err, data) {
                      if (err) {
                        var errMsg = []
                        if (err.name === 'ValidationError') {
                          for (field in err.errors) {
                            errMsg.push({
                              name: field,
                              message: err.errors[field].message,
                            })
                          }
                          return res.json({
                            status: 'error',
                            messages: errMsg,
                            fmessage: '',
                          })
                        } else if (err.name === 'MongoError') {
                          var ferrMsg =
                            'Unable to add User. Use different email id'
                          return res.json({
                            status: 'error',
                            fmessage: ferrMsg,
                            messages: errMsg,
                          })
                        } else {
                          var ferrMsg = 'Unable to add User.'
                          return res.json({
                            status: 'error',
                            fmessage: ferrMsg,
                            messages: errMsg,
                          })
                        }
                      } else {
                        if (body.newPassword) {
                          data.password = body.newPassword
                        } else {
                          data.password = null
                        }
                        updateWpUser(data)
                        updateNodeBBUser(data, data.email)
                        return res.json({
                          status: 'success',
                          message: 'Password updated successfully.',
                        })
                      }
                    })
                },
              )
            } else {
              return res.json({
                status: 'error',
                message: 'Enter valid old password.',
              })
            }
          })
        }
      })
    }
  },
)

router.post('/edit-profile/:id',
  passport.authenticate('jwt', { session: false }),
  function (req, res) {
    var form = new formidable.IncomingForm()
    form.parse(req, function (err, fields) {
      var localData = {}
      localData.first_name = fields.first_name ? fields.first_name : ''
      localData.last_name = fields.last_name ? fields.last_name : ''
      localData.email = fields.email
      // localData.username = fields.username ? fields.username : '';
      localData.gender = fields.gender ? fields.gender : ''
      localData.age = fields.age ? fields.age : ''
      localData.occupation = fields.occupation ? fields.occupation : ''
      localData.city = fields.city ? fields.city : ''
      localData.state = fields.state ? fields.state : ''
      localData.state_code = fields.state_code ? fields.state_code : ''
      localData.country_code = fields.country_code ? fields.country_code : ''
      localData.country = fields.country ? fields.country : ''
      localData.about_me = fields.about_me ? fields.about_me : ''
      localData.hobbies = fields.hobbies ? fields.hobbies : ''
      localData.is_complete=true

      if (fields.birth_date) localData.birth_date = fields.birth_date

      if (fields.mobile) localData.mobile = fields.mobile

      if (fields.address) localData.address = fields.address

      if (fields.address2) localData.address2 = fields.address2

      if (fields.loc_share) localData.loc_share = fields.loc_share

      if (fields.zip) localData.zip = fields.zip

      if (fields.education) localData.education = fields.education

      if (fields.tech_knowledge)
        localData.tech_knowledge = fields.tech_knowledge

      if (fields.stay_home) localData.stay_home = fields.stay_home

      User.findOneAndUpdate(
        { _id: req.params.id },
        { $set: localData },
        { new: true },
      )
        .populate({
          path: 'business',
          populate: [
            {
              path: 'name',
              model: 'BusinessNames',
              select: '_id, name',
            },
            {
              path: 'category',
              model: 'BusinessCategories',
              select: '_id name subcategories',
            },
            {
              path: 'locations.location',
              model: 'BusinessLocations',
            },
          ],
        })
        .exec(function (err, data) {
          if (err) {
            var errMsg = []
            if (err.name === 'ValidationError') {
              for (field in err.errors) {
                errMsg.push({ name: field, message: err.errors[field].message })
              }
              return res.json({
                status: 'error',
                messages: errMsg,
                fmessage: '',
              })
            } else if (err.name === 'MongoError') {
              var ferrMsg = 'Unable to add User. Use different email id'
              return res.json({
                status: 'error',
                fmessage: ferrMsg,
                messages: errMsg,
              })
            } else {
              var ferrMsg = 'Unable to add User.'
              return res.json({
                status: 'error',
                fmessage: ferrMsg,
                messages: errMsg,
              })
            }
          } else {
            data.password = null
            updateWpUser(data)
            updateNodeBBUser(data, localData.email)
            return res.json({
              status: 'success',
              message: 'Profile updated successfully.',
            })
          }
        })
    })
  },
)

router.post('/edit-newletter-opt-in',
  passport.authenticate('jwt', { session: false }),
  function (req, res) {
    var form = new formidable.IncomingForm()
    form.parse(req, function (err, fields) {
      if (err) {
        console.log(err)
        return res.json({ status: 'error', messages: err.message })
      }
      var optIn = fields.news_letter_opt_in ? fields.news_letter_opt_in : false
      User.findOneAndUpdate(
        { _id: req.user._id },
        { $set: { news_letter_opt_in: optIn } },
        { new: true },
      ).exec(function (err, data) {
        if (err) {
          console.log(err)
          return res.json({ status: 'error', messages: err.message })
        } else {
          return res.json({
            status: 'success',
            message: 'Profile updated successfully.',
          })
        }
      })
    })
  },
)

router.post('/upload-profile-image/:id',
  passport.authenticate('jwt', { session: false }),
  function (req, res) {
    var form = new formidable.IncomingForm()
    form.parse(req, function (err, fields, files) {
      var localData = {}
      var files1 = []
      var datafiles = files
      files1.push(files.picture)
      var width = 400
      var height = 400

      if (
        files1 &&
        files1.length > 0 &&
        files &&
        files.picture &&
        files.picture.size > 0
      ) {
        let fileArr = Object.keys(datafiles).map((file) => {
          datafiles[file].originalFilename = datafiles[
            file
          ].originalFilename.replace(/ /gi, '_')
          datafiles[file].originalFilename =
            `${req.params.id}` +
            `${FUNC.randomString(16)}` +
            datafiles[file].originalFilename.split(".").shift() + '.webp'
          if (fields.cover_picture) {
            localData.cover_picture = datafiles[file].originalFilename
            width = 1210
            height = 226
          } else {
            localData[file] = datafiles[file].originalFilename
          }

          return datafiles[file]
        })

        Promise.all(
          fileArr.map((file) => {
            FUNC.localFileUpload(
              width,
              height,
              file.originalFilename,
              file.filepath,
            )
          }),
        ).then((files) => {
          User.findOneAndUpdate(
            {
              _id: req.params.id,
            },
            {
              $set: localData,
            },
            { new: true },
          )
            .populate({
              path: 'business',
              populate: [
                {
                  path: 'name',
                  model: 'BusinessNames',
                  select: '_id, name',
                },
                {
                  path: 'category',
                  model: 'BusinessCategories',
                  select: '_id name subcategories',
                },
                {
                  path: 'locations.location',
                  model: 'BusinessLocations',
                },
              ],
            })
            .exec(function (err, data) {
              if (err) {
                var errMsg = []
                if (err.name === 'ValidationError') {
                  for (field in err.errors) {
                    errMsg.push({
                      name: field,
                      message: err.errors[field].message,
                    })
                  }
                  return res.json({
                    status: 'error',
                    messages: errMsg,
                    fmessage: '',
                  })
                } else if (err.name === 'MongoError') {
                  var ferrMsg = 'Unable to add User. Use different email id.'
                  return res.json({
                    status: 'error',
                    fmessage: ferrMsg,
                    messages: errMsg,
                  })
                } else {
                  var ferrMsg = 'Unable to upload image.'
                  return res.json({
                    status: 'error',
                    fmessage: ferrMsg,
                    messages: errMsg,
                  })
                }
              } else {
                data.password = null
                Jobs.processProfilePhotoJob({ id: req.params.id }, function () {
                  if (err) {
                    console.log(
                      'Some error on WP/Conversation while updating user details',
                      err,
                    )
                    res
                      .status(HttpStatus.INTERNAL_SERVER_ERROR)
                      .json({
                        status: 'error',
                        message:
                          'Some error on WP/Conversation while updating user details',
                      })
                  } else {
                    res.json({
                      status: 'success',
                      message: 'Image Uploaded successfully.',
                      data,
                    })
                  }
                })
                // var job = new Job({ id: req.params.id, type: commonConfig.jobTypes.PROFILE_PHOTO_WP_NODEBB_UPDATE, data: data });
                // job.save(function (err, jobdata) {
                //   if (err) {
                //     console.log("Some error on WP/Conversation while updating user details", err);
                //     res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ 'status': 'error', 'message': "Some error on WP/Conversation while updating user details" });
                //   }
                //   else {
                //     res.json({ 'status': 'success', 'message': 'Image Uploaded successfully.', data });
                //   }
                // })
              }
            })
        })
      }
    })
  },
)

router.post('/edit/:id', FUNC.Auth, function (req, res, next) {
  var old_email = ''
  var form = new formidable.IncomingForm()
  var authorCategpry = ['contributor', 'staff']
  form.parse(req, function (err, fields, files) {
    var errors = ''
    if (
      typeof fields.password != 'undefined' &&
      fields.password != '' &&
      fields.password !== fields.confirm_password
    ) {
      errors += DM.PASSWORD_MISMATCH + '\n'
    }
    if (errors == '') {
      var localData = {}
      var files1 = []
      var datafiles = files
      localData.first_name = fields.first_name
      localData.last_name = fields.last_name
      localData.email = fields.email
      localData.country_code = fields.country_code ? fields.country_code : '+1'
      localData.country = fields.country ? fields.country : 'United States'
      if (typeof fields.state != 'undefined' && fields.state !== '') {
        localData.state = fields.state
      }
      if (typeof fields.city != 'undefined' && fields.city !== '') {
        localData.city = fields.city
      }
      localData.mobile = fields.mobile
      localData.gender = fields.gender

      if (authorCategpry.indexOf(fields.role) > -1) {
        localData.role = 'author'
        localData.author_category = fields.role
      } else {
        localData.role = fields.role
        localData.author_category = null
      }

      localData.status = fields.status
      old_email = fields.old_email
      files1.push(files.picture)
      async.waterfall(
        [
          function bcryptPassword(callback) {
            if (
              typeof fields.password != 'undefined' &&
              fields.password != ''
            ) {
              bcrypt.genSalt(10, function (err, salt) {
                if (err) return next(err)
                bcrypt.hash(fields.password, salt, function (err, hash) {
                  if (err) return next(err)
                  localData.password = hash
                  callback(null)
                })
              })
            } else {
              callback(null)
            }
          },
        ],
        function (err, result) {
          var max_file_size = process.env.MAX_UPLOAD_FILE_LIMIT
          if (files1.length > 0 && files.picture.size > 0) {
            if (files.picture.size > max_file_size) {
              var errMsg = []
              var ferrMsg =
                'Unable to update user, User photo is bigger than 5 MB.'
              errMsg.push(ferrMsg)
              return res.json({
                status: 'error',
                fmessage: ferrMsg,
                messages: [],
              })
            } else {
              let fileArr = Object.keys(datafiles).map((file) => {
                datafiles[file].name = datafiles[file].name?.replace(/ /gi, '_') || datafiles[file].originalFilename?.replace(/ /gi, '_');
                datafiles[file].name =
                  `${req.params.id}` +
                  `${FUNC.randomString(16)}` +
                  datafiles[file].name
                localData[file] = datafiles[file].name
                return datafiles[file]
              })

              Promise.all(
                fileArr.map((file) => {
                  FUNC.localFileUpload(375, 350, file.name, file.path || file.filepath)
                }),
              ).then((files) => {
                User.findOneAndUpdate(
                  {
                    _id: req.params.id,
                  },
                  {
                    $set: localData,
                  },
                  { new: true },
                )
                  .populate({
                    path: 'business',
                    populate: [
                      {
                        path: 'name',
                        model: 'BusinessNames',
                        select: '_id, name',
                      },
                      {
                        path: 'category',
                        model: 'BusinessCategories',
                        select: '_id name subcategories',
                      },
                      {
                        path: 'locations.location',
                        model: 'BusinessLocations',
                      },
                    ],
                  })
                  .exec(function (err, data) {
                    if (err) {
                      var errMsg = []
                      if (err.name === 'ValidationError') {
                        for (field in err.errors) {
                          errMsg.push({
                            name: field,
                            message: err.errors[field].message,
                          })
                        }
                        return res.json({
                          status: 'error',
                          messages: errMsg,
                          fmessage: '',
                        })
                      } else if (err.name === 'MongoError') {
                        var ferrMsg =
                          'Unable to add User. Use different email id.'
                        return res.json({
                          status: 'error',
                          fmessage: ferrMsg,
                          messages: errMsg,
                        })
                      } else {
                        var ferrMsg = 'Unable to add User.'
                        return res.json({
                          status: 'error',
                          fmessage: ferrMsg,
                          messages: errMsg,
                        })
                      }
                    } else {
                      if (fields.password) {
                        data.password = fields.password
                      } else {
                        data.password = ''
                      }
                      // code for update session here
                      if (req.session.user._id == req.params.id) {
                        req.session.user.first_name = localData.first_name
                        req.session.user.last_name = localData.last_name
                        req.session.user.username = data.username
                        req.session.user.name =
                          localData.first_name + ' ' + localData.last_name
                        req.session.user.picture_url =
                          process.env.IMAGE_THUMB_URL + localData.picture
                        req.session.user.picture =
                          process.env.IMAGE_THUMB_URL + localData.picture
                      }
                      data.role = localData.role
                      data.author_category = localData.author_category
                      updateWpUser(data)
                      updateNodeBBUser(data, old_email)
                      return res.json({
                        status: 'success',
                        message: 'User Updated successfully.',
                      })
                    }
                  })
              })
            }
          } else {
            User.findOneAndUpdate(
              {
                _id: req.params.id,
              },
              {
                $set: localData,
              },
              { new: true },
            )
              .populate({
                path: 'business',
                populate: [
                  {
                    path: 'name',
                    model: 'BusinessNames',
                    select: '_id, name',
                  },
                  {
                    path: 'category',
                    model: 'BusinessCategories',
                    select: '_id name subcategories',
                  },
                  {
                    path: 'locations.location',
                    model: 'BusinessLocations',
                  },
                ],
              })
              .exec(function (err, data) {
                if (err) {
                  var errMsg = []
                  if (err.name === 'ValidationError') {
                    for (field in err.errors) {
                      errMsg.push({
                        name: field,
                        message: err.errors[field].message,
                      })
                    }
                    return res.json({
                      status: 'error',
                      messages: errMsg,
                      fmessage: '',
                    })
                  } else if (err.name === 'MongoError') {
                    var ferrMsg = 'Unable to add User. Use different email id'
                    return res.json({
                      status: 'error',
                      fmessage: ferrMsg,
                      messages: errMsg,
                    })
                  } else {
                    var ferrMsg = 'Unable to add User.'
                    return res.json({
                      status: 'error',
                      fmessage: ferrMsg,
                      messages: errMsg,
                    })
                  }
                } else {
                  if (fields.password) {
                    data.password = fields.password
                  } else {
                    data.password = ''
                  }
                  // code for update session here
                  if (req.session.user._id == req.params.id) {
                    req.session.user.first_name = localData.first_name
                    req.session.user.last_name = localData.last_name
                    req.session.user.name =
                      localData.first_name + ' ' + localData.last_name
                  }
                  data.role = localData.role
                  updateWpUser(data)
                  updateNodeBBUser(data, old_email)
                  return res.json({
                    status: 'success',
                    message: 'User Updated successfully.',
                  })
                }
              })
          }
        },
      )
    } else {
      return res.json({ status: 'error', messages: [], fmessage: errors })
    }
  })
})

router.get('/delete/:id', FUNC.Auth, function (req, res, next) {
  if (req.session.user.role == 'access') {
    User.findOne({ _id: req.params.id }, function (err, user) {
      if (user) {
        var localData = {}
        localData.is_deleted = true
        localData.email = 'deleted_' + user._id + user.email
        localData.mobile = 'deleted_' + user._id + user.mobile
        User.findOneAndUpdate(
          {
            _id: req.params.id,
          },
          {
            $set: localData,
          },
          function (err, data) {
            if (err) {
              return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: 'Something went Wrong.',
              })
            } else {
              delteWpUser(req.params.id)
              deleteBBUser(user.email)
              res.redirect('/user')
            }
          },
        )
      } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
          error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
          reply: 'Something went Wrong.',
        })
      }
    })
  } else {
    req.flash('error', 'Invalid Access')
    return res.redirect('/user')
  }
})

function sendEmailForEmailVerification(email, cb) {
  cb = cb || function () { }
  User.findOne(
    {
      email: email,
    },
    function (err, user) {
      if (err) {
        console.log('error', DM.SOMETHING_WRONG)
        cb(err, user)
      } else {
        if (user) {
          const random = new Random.Random(
            Random.MersenneTwister19937.autoSeed(),
          )
          var random_number = FUNC.crypto(random.string(20), 'encrypt')
          var today = new Date()
          today.setHours(today.getHours() + 1)
          User.findOneAndUpdate(
            {
              email: user.email,
            },
            {
              $set: {
                reset_token: random_number,
                reset_token_expire: today,
              },
            },
            {
              upsert: false,
            },
            function (err, user) {
              /*EMAIL SEND CODE + RESPONSE*/
              var emailData = {
                verification_link: `${process.env.ANGULAR_URL}verify-email?verifyToken=${random_number}&email=${email}`,
                name: `${user.first_name} ${user.last_name}`,
              }
              FUNC.sendMail(
                'verify_email',
                process.env.SITE_TITLE + ' Email Verification',
                user.email,
                emailData,
                function (err) {
                  if (err) {
                    console.log('error', DM.INVALID_EMAIL)
                  }
                  cb(err)
                },
              )
            },
          )
        } else {
          console.log('error', DM.INVALID_EMAIL)
          cb(DM.INVALID_EMAIL)
        }
      }
    },
  )
}
function uniqueUsername(generatedUsername, callback) {
  var numTries = 0
  function go(username) {
    async.waterfall(
      [
        function (next) {
          User.findOne({ username }, next)
        },
        function (exists) {
          if (!exists) {
            return callback(null, numTries ? username : generatedUsername)
          }
          username = generatedUsername + numTries.toString(32)
          numTries += 1
          go(username)
        },
      ],
      callback,
    )
  }

  go(generatedUsername)
}

function addNewUser(req, res, next) {
  var isRegister = req.originalUrl.toString().includes('/register')
  var form = new formidable.IncomingForm()
  form.parse(req, function (err, fields, files) {
    var errors = ''
    if (fields.password !== fields.confirm_password) {
      errors += DM.PASSWORD_MISMATCH + '\n'
    }
    if (errors == '') {
      var localData = {}
      //var fields = req.body;
      var files1 = [];
      var datafiles = files;
      async.waterfall([function (cb) {
        FUNC.generateUsername(fields.first_name + (fields.last_name ? fields.last_name.slice(0, 1) : ""), cb);
      }, function (username, cb) {
        uniqueUsername(username, cb);
      }], function (err, username) {
        if (!err)
          localData.username = username;
        localData.first_name = fields.first_name;
        localData.last_name = fields.last_name;
        localData.email = fields.email;
        localData.country_code = '+1';
        localData.country = 'United States';
        if (typeof fields.state != 'undefined') {
          localData.state = fields.state;
        }
        if (typeof fields.city != 'undefined') {
          localData.city = fields.city;
        }
        localData.mobile = fields.mobile;
        localData.gender = fields.gender;
        localData.email_verify = !isRegister;
        localData.status = isRegister ? true : fields.status;
        files1.push(files.picture);
        localData.password = fields.password;
        // localData.role = "user_basic";// fields.role;
        var authorCategpry = ['contributor', 'staff'];
        if (authorCategpry.indexOf(fields.role) > -1) {
          localData.role = 'author';
          localData.author_category = fields.role;
        }
        else {
          if (fields.role == 'author') {
            localData.role = "user_basic";
            localData.author_category = null;
          }
          else {
            localData.role = fields.role;
            localData.author_category = null;
          }
        }
        if (files && files1.length > 0 && files.picture && files.picture.size > 0) {
          var user = new User(localData);
          let fileArr = Object.keys(datafiles).map((file) => {
            datafiles[file].name = datafiles[file]?.name?.replace(/ /gi, '_') || datafiles[file].originalFilename?.replace(/ /gi, '_');
            datafiles[file].name = `${user._id}` + `${FUNC.randomString(16)}` + datafiles[file].name;
            user[file] = datafiles[file].name;
            return datafiles[file];
          });

          Promise.all(
            fileArr.map((file) => {
              FUNC.localFileUpload(375, 350, file.name, file.path || file.filepath)
            }),
          ).then((files) => {
            user.save(function (err, userData) {
              if (err) {
                var errMsg = []
                if (err.name === 'ValidationError') {
                  for (field in err.errors) {
                    errMsg.push({
                      name: field,
                      message: err.errors[field].message,
                    })
                  }
                  return res.json({
                    status: 'error',
                    messages: errMsg,
                    fmessage: '',
                  })
                } else if (err.name === 'MongoError') {
                  var ferrMsg =
                    'Unable to add User. Use different email id or contact no.'
                  return res.json({
                    status: 'error',
                    fmessage: ferrMsg,
                    messages: errMsg,
                  })
                } else {
                  var ferrMsg = 'Unable to add User.'
                  return res.json({
                    status: 'error',
                    fmessage: ferrMsg,
                    messages: errMsg,
                  })
                }
              } else {
                const user_id = userData._id
                var formData1 = {
                  user_id: user_id.toString(),
                  email: localData.email,
                  password: localData.password,
                  username: localData.username,
                  phone_number: localData.mobile,
                  gender: fields.gender,
                  city: fields.city,
                  state: fields.state,
                  country: localData.country,
                  first_name: localData.first_name,
                  last_name: localData.last_name,
                  image: userData.picture,
                  role: localData.role,
                }
                request.post(
                  {
                    url: WP_API_URL + '/wp-apis.php?type=register',
                    form: formData1,
                  },
                  function (err, httpResponse, body) { },
                )
                localData.picture = userData.picture
                localData.user_id = user_id.toString()
                UserPreferenceModel.findOneAndUpdate(
                  { userId: user_id.toString() },
                  { allow_message: true, is_deleted: false },
                  { upsert: true, new: true, runValidators: false },
                  function (err, result) {
                    if (err) {
                      console.log("Error: Unable to update  preference", err);
                      return res
                        .status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .json({ status: "error", message: err.message });
                    }

                  }
                );
                console.log('testing');
                createDefaultMediabooks(localData, function (err) {
                  if (err) {
                    console.log('Error in createDefaultMediabooks', err)
                  }
                  addNodeBBUser(localData)
                  sendEmailForEmailVerification(localData.email)
                  return res.json({
                    status: 'success',
                    message:
                      'User has been registered successfully. Please check your email for verification.',
                  })
                })
              }
            })
          })
        } else {
          var user = new User(localData)
          user.save(function (err, userData) {
            if (err) {
              var errMsg = []
              if (err.name === 'ValidationError') {
                for (field in err.errors) {
                  errMsg.push({
                    name: field,
                    message: err.errors[field].message,
                  })
                }
                return res.json({
                  status: 'error',
                  messages: errMsg,
                  fmessage: '',
                })
              } else if (err.name === 'MongoError') {
                var ferrMsg =
                  'Unable to add User. Use different email id or contact no.'
                return res.json({
                  status: 'error',
                  fmessage: ferrMsg,
                  messages: errMsg,
                })
              } else {
                var ferrMsg = 'Unable to add User.'
                return res.json({
                  status: 'error',
                  fmessage: ferrMsg,
                  messages: errMsg,
                })
              }
            } else {
              const user_id = userData._id
              var formData1 = {
                user_id: user_id.toString(),
                email: localData.email,
                password: localData.password,
                username: localData.username,
                phone_number: localData.mobile,
                gender: fields.gender,
                city: fields.city,
                state: fields.state,
                country: localData.country,
                first_name: localData.first_name,
                last_name: localData.last_name,
                image: userData.picture,
                role: localData.role,
                author_category: localData.author_category
              };
              request.post({
                url: WP_API_URL + '/wp-apis.php?type=register',
                form: formData1
              }, function (err, httpResponse, body) {
              });
              localData.picture = userData.picture;
              localData.user_id = user_id.toString();
              UserPreferenceModel.findOneAndUpdate(
                { userId: user_id.toString() },
                { allow_message: true, is_deleted: false },
                { upsert: true, new: true, runValidators: false },
                function (err, result) {
                  if (err) {
                    console.log("Error: Unable to update  preference", err);
                    return res
                      .status(HttpStatus.INTERNAL_SERVER_ERROR)
                      .json({ status: "error", message: err.message });
                  }

                }
              );
              createDefaultMediabooks(localData, function (err) {
                if (err) {
                  console.log('Error in createDefaultMediabooks', err)
                }
                addNodeBBUser(localData)
                sendEmailForEmailVerification(localData.email)
                return res.json({
                  status: 'success',
                  message: 'User has been registered successfully.',
                  user: { email: formData1.email },
                })
              })
            }
          })
        }
      },
      )
    } else {
      return res.json({ status: 'error', messages: [], fmessage: errors })
    }
  })
}

function delteWpUser(user_id) {
  var formData1 = {
    UID: user_id.toString(),
  }
  request.post(
    { url: WP_API_URL + '/wp-apis.php?type=delete_user', form: formData1 },
    function (err, httpResponse, body) { },
  )
}

function deleteBBUser(email) {
  var formData1 = {
    email: email,
  }

  var username = "abid";
  var password = "6=4sP!bRecRo";
  var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");



  request.post({
    url: BB_API_URL + '/delete_user', headers: {
      "Authorization": auth
    }, form: formData1
  }, function (
    err,
    httpResponse,
    body,
  ) { })
}

function updateWpUser(data, cb) {
  var formData1 = {
    user_id: data._id.toString(),
    email: data.email,
    phone_number: data.mobile,
    gender: data.gender,
    first_name: data.first_name,
    last_name: data.last_name,
    role: data.role,
    author_category: data.author_category,
    image: data.picture,
  }
  if (data.role == 'pro-basic' || data.role == 'pro-premium') {
    formData1.first_name = data.business ? data.business.name.name : 'Pro'
    formData1.last_name = ''
  }
  if (data.password) {
    formData1.password = data.password
  }
  if (typeof data.city != 'undefined') {
    formData1.city = data.city
  }
  if (typeof data.state != 'undefined') {
    formData1.state = data.state
  }
  if (typeof data.country != 'undefined') {
    formData1.country = data.country
  }
  request.post(
    { url: WP_API_URL + '/wp-apis.php?type=user_update', form: formData1 },
    function (err, httpResponse, body) {
      if (cb) {
        cb(err, body)
      }
    },
  )
}

function addNodeBBUser(data) {
  var fullname = data.first_name + ' ' + data.last_name
  var formData1 = {
    user_id: data.user_id,
    email: data.email,
    username: data.username,
    userrole: data.role,
    fullname: fullname,
    picture: data.picture,
  }
  if (data.password) {
    formData1.password = data.password
    formData1.password_confirm = data.password
  }
  var username = "abid";
  var password = "6=4sP!bRecRo";
  var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");


  request.post(
    {
      url: BB_API_URL + '/registerepam', headers: {
        "Authorization": auth
      }, form: formData1
    },
    function (err, httpResponse, body) { },
  )
}

function updateNodeBBUser(data, old_email = '', cb) {
  var formData1 = {
    ewo_id: data.user_id,
    email: data.email,
    password: data.password,
    first_name: data.first_name,
    last_name: data.last_name,
    userrole: data.role,
    author_category: data.author_category,
    //picture: data.picture_url,
    picture: data.picture,
    location: '',
    old_email: old_email,
  }
  if (data.role == 'pro-basic' || data.role == 'pro-premium') {
    formData1.first_name = data.business ? data.business.name.name : 'Pro'
    formData1.last_name = ' '
  }
  if (typeof data.city != 'undefined') {
    formData1.location += data.city
  }
  if (typeof data.state != 'undefined') {
    if (formData1.location == '') {
      formData1.location += data.state
    } else {
      formData1.location += ', ' + data.state
    }
  }
  if (data.cover_picture) {
    formData1['cover:url'] = data.cover_picture
  }

  var username = "abid";
  var password = "6=4sP!bRecRo";
  var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");

  request.post(
    {
      url: BB_API_URL + '/updateepamuser', headers: {
        "Authorization": auth
      }, form: formData1
    },
    function (err, httpResponse, body) {
      if (cb) {
        cb(err, body)
      }
    },
  )
}

router.post('/search',
  passport.authenticate('jwt', { session: false }),
  function (req, res, next) {
    // sample post data
    // {searchString: "ABC", page: 2}
    var { searchString, page, limit } = req.body
    searchString = searchString.replace(/\./g, '')
    console.log('searchString', searchString)
    if (
      searchString &&
      searchString.length > 0 &&
      typeof searchString == 'string'
    ) {
      var condition = {
        is_deleted: false,
        email_verify: true,
        status: true,
        //  role: { $nin: ['pro-basic', "pro-premium"] },
        $or: [
          {
            first_name: {
              // $regex: searchString,
              $regex: '^' + searchString,
              $options: 'i',
            },
          },
          {
            last_name: {
              //$regex: searchString,
              $regex: '^' + searchString,
              $options: 'i',
            },
          },
        ],
      },
        options = {
          page: page || 1,
          limit: limit || 30,
          select: {
            _id: 1,
            first_name: 1,
            last_name: 1,
            picture: 1,
            email: 1,
            status: 1,
            is_deleted: 1,
            role: 1,
            email_verify: 1,
            username: 1,
          },
        }
      User.paginate(condition, options, function (err, results) {
        if (err) {
          console.log('Search User API Error:', err)
          return res.json({ status: 'error', message: 'No user found' })
        }
        let docs = results.docs.map(function (d) {
          return {
            _id: d._id,
            email: d.email,
            picture_url: d.picture
              ? urljoin(process.env.IMAGE_THUMB_URL, d.picture)
              : '',
            first_name: d.first_name,
            status: d.status,
            is_deleted: d.is_deleted,
            role: d.role,
            email_verify: d.email_verify,
            username: d.username,
            slug: d.username,
            name:
              d.first_name.charAt(0).toUpperCase() +
              d.first_name.slice(1) +
              ' ' +
              d.last_name.charAt(0).toUpperCase() +
              '.',
          }
        })
        results.docs = docs
        res.json({ status: 'success', data: results })
      })
    } else
      res
        .status(HttpStatus.BAD_REQUEST)
        .json({
          error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
          message: 'Please check search content or try again with other word.',
        })
  },
)

router.get('/deleteAll/', FUNC.Auth, (req, res, next) => {
  let list = req.query.list.split(',')
  let length = list.length
  list.forEach((id, i) => {
    if (req.session.user.role == 'access') {
      User.findOne({ _id: id }, function (err, user) {
        if (user) {
          var localData = {}
          localData.is_deleted = true
          localData.email = 'deleted_' + user._id + user.email
          localData.mobile = 'deleted_' + user._id + user.mobile
          User.findOneAndUpdate(
            {
              _id: id,
            },
            {
              $set: localData,
            },
            function (err, data) {
              if (err) {
                return res.status(HttpStatus.BAD_REQUEST).send({
                  error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                  reply: 'Something went Wrong.',
                })
              } else {
                delteWpUser(id)
                deleteBBUser(user.email)
                if (length - 1 == i) {
                  res.redirect(303, req.get('referer'))
                }
              }
            },
          )
        } else {
          return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: 'Something went Wrong.',
          })
        }
      })
    } else {
      req.flash('error', 'Invalid Access')
      return res.redirect('/user')
    }
  })
})

router.get('/pros/deleteAll/', FUNC.Auth, (req, res, next) => {
  let list = req.query.list.split(',')
  let length = list.length

  list.forEach((id, i) => {
    if (req.session.user.role == 'access') {
      console.log(id);
      BusinessModel.findOne({ _id: id }, function (err, user) {
        if (user) {
          var localData = {}
          localData.is_deleted = true
          // localData.email = 'deleted_' + user._id + user.email
          // localData.mobile = 'deleted_' + user._id + user.mobile
          BusinessModel.findOneAndUpdate(
            {
              _id: id,
            },
            {
              $set: localData,
            },
            function (err, data) {
              if (err) {
                return res.status(HttpStatus.BAD_REQUEST).send({
                  error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                  reply: 'Something went Wrong.',
                })
              }
            },
          )
        } else {
          return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: 'Something went Wrong1.',
          })
        }
      })
    } else {
      req.flash('error', 'Invalid Access')
      return res.redirect('/user/pros')
    }
  })
  return res.redirect('/user/pros')
})

function createDefaultMediabooks(user, done) {
  if (user && user.user_id && user.role) {
    var defaultMediabooks = commonConfig.defaultMediabooks.map(function (
      mb,
      i,
    ) {
      return {
        name: mb,
        default: true,
        seq: i,
        created_by: user.user_id,
        roles: commonConfig.defaultMediabooksAccess.concat([user.role]),
      }
    })
    MediabookModel.insertMany(defaultMediabooks, function (err, docs) {
      if (err) {
        console.log(
          'Error: createDefaultMediabooks: While creating default Mediabooks for User',
          user.user_id,
          err,
        )
        return done()
      }
      console.log(
        'createDefaultMediabooks: default Mediabooks created for User',
        user.user_id,
      )
      done()
    })
  } else {
    console.log('createDefaultMediabooks: User data or user id is missing.')
    done()
  }
}

function emailExistCheck(req, res, next) {
  var { email } = req.body
  if (email && email != '') {
    User.findOne(
      { email: email },
      {
        email: 1,
        email_verify: 1,
        first_name: 1,
        last_name: 1,
        reset_token_expire: 1,
        role: 1,
      },
      function (err, user) {
        if (err) {
          console.log('Email check API Error:', err)
          return res
            .status(HttpStatus.UNPROCESSABLE_ENTITY)
            .json({
              status: 'error',
              message: 'Error while checking for email',
            })
        }
        if (user) {
          if (user.email_verify)
            res.json({
              status: 'success',
              message:
                'The email address you entered is already registered in the system.',
              data: user,
            })
          else
            res.json({
              status: 'success',
              message: 'Incomplete registration',
              data: user,
            })
        } else res.json({ status: 'success', message: 'No details found.' })
      },
    )
  } else
    res
      .status(HttpStatus.UNPROCESSABLE_ENTITY)
      .json({
        status: 'error',
        message:
          'Email address is missing. Please check the request and try again.',
      })
}

function removeIncompleteRegistration(req, res, next) {
  var { email } = req.body
  if (email && email != '') {
    User.findOne({ email: email, email_verify: false }, function (err, user) {
      if (err) {
        console.log('Incomplete registration remove API Error:', err)
        return res
          .status(HttpStatus.BAD_REQUEST)
          .json({
            status: 'error',
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            message: 'Something went wrong.',
          })
      }
      if (user) {
        User.remove({ email: email, email_verify: false }, function (
          err,
          data,
        ) {
          if (err) {
            console.log('Remove incomplete registration data Error:', err)
            return res
              .status(HttpStatus.BAD_REQUEST)
              .json({
                status: 'error',
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                message: 'Something went wrong.',
              })
          } else {
            delteWpUser(user._id)
            deleteBBUser(user.email)
            setTimeout(function () {
              res.json({
                status: 'success',
                message: "Incomplete registration's data removed successfully.",
              })
            }, 100)
          }
        })
      } else {
        return res
          .status(HttpStatus.BAD_REQUEST)
          .json({
            status: 'error',
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            message: 'Something went wrong.',
          })
      }
    })
  } else {
    res
      .status(HttpStatus.UNPROCESSABLE_ENTITY)
      .json({
        status: 'error',
        message:
          'Email address is missing. Please check the request and try again.',
      })
  }
}

/**
 * Forgot Password
 */
function forgotPassword(req, res, next) {
  async.waterfall(
    [
      function (done) {
        crypto.randomBytes(20, function (err, buf) {
          var token = buf.toString('hex')
          done(err, token)
        })
      },
      function (token, done) {
        User.findOne({ email: req.body.email }).exec(function (err, user) {
          if (!user) {
            return res
              .status(HttpStatus.BAD_REQUEST)
              .send({ message: 'No account with that email address exists.' })
          }
          done(null, user.role, token)
        })
      },
      // For users
      function (role, token, done) {
        if (role === 'pro-basic' || role === 'pro-premium') {
          return done(null, token, null)
        }
        User.findOne({ email: req.body.email })
          .populate({
            path: 'business',
            populate: [
              {
                path: 'name',
                model: 'BusinessNames',
                select: '_id, name',
              },
            ],
          })
          .exec(function (err, user) {
            if (!user) {
              return res
                .status(HttpStatus.BAD_REQUEST)
                .send({ message: 'No account with that email address exists.' })
            }

            user.rst_pswd_tkn = token
            user.rst_pswd_exp = Date.now() + 3600000 // 1 hour

            user.save(function (err) {
              if (err) console.log('ForgotPassword failed:', err)
              done(err, token, user)
            })
          })
      },
      // For pros
      function (token, user, done) {
        if (user) {
          return done(null, token, user)
        }
        ProviderModel.findOne({ email: req.body.email })
          .populate({
            path: 'business',
            populate: [
              {
                path: 'name',
                model: 'BusinessNames',
                select: '_id, name',
              },
            ],
          })
          .exec(function (err, user) {
            if (!user) {
              return res
                .status(HttpStatus.BAD_REQUEST)
                .send({ message: 'No account with that email address exists.' })
            }

            user.rst_pswd_tkn = token
            user.rst_pswd_exp = Date.now() + 3600000 // 1 hour

            user.save(function (err) {
              if (err) console.log('ForgotPassword failed:', err)
              done(err, token, user)
            })
          })
      },
      function (token, user, done) {
        var emailData = {
          reset_link: `${process.env.ANGULAR_URL}password/reset/${token}`,
        }
        if (['pro-basic', 'pro-premium'].indexOf(user.role) > -1) {
          if (user.business && user.business.name && user.business.name.name) {
            emailData['name'] = user.business.name.name
          } else {
            emailData['name'] = 'Pro'
          }
          emailData['bgColor'] = '#3AA757'
        } else {
          ; (emailData['name'] = `${user.first_name} ${user.last_name}`),
            (emailData['bgColor'] = '#3AA757')
        }
        FUNC.sendMail(
          'forgot_password',
          'Reset Password link',
          user.email,
          emailData,
          function (err) {
            if (err) {
              console.log('Error: forgot password mail sending', err)
            }
            done(err, user, token)
          },
        )
      },
    ],
    function (err, user, token) {
      if (err) {
        console.log('Error: forgot password error', err)
        return res
          .status(HttpStatus.BAD_REQUEST)
          .send({
            status: 'error',
            message: 'E-mail has not been sent to ' + user.email + '',
          })
      }
      res
        .status(200)
        .send({
          status: 'success',
          message:
            'An e-mail has been sent to ' +
            user.email +
            ' with further instructions. ',
        })
    },
  )
}


/**
 * Forgot Password
 */

function resetPassword(req, res, next) {
  async.waterfall(
    [
      function (done) {
        User.findOne({
          rst_pswd_tkn: req.params.token,
          rst_pswd_exp: { $gt: Date.now() },
        })
          .populate({
            path: 'business',
            populate: [
              {
                path: 'name',
                model: 'BusinessNames',
                select: '_id, name',
              },
            ],
          })
          .exec(function (err, user) {
            if (!user) {
              return res
                .status(HttpStatus.BAD_REQUEST)
                .send({
                  message: 'Password reset token is invalid or has expired.',
                })
            }
            user.comparePassword(req.body.password, function (err, isMatch) {
              if (err) return done(err)
              if (isMatch)
                return done(
                  'The password you entered matches your old password. To reset it, you must choose a different password.',
                )
              done(null, user)
            })
          })
      },
      function (user, done) {
        if (
          typeof req.body.password !== 'undefined' &&
          req.body.password !== ''
        ) {
          bcrypt.genSalt(10, function (err, salt) {
            if (err) return next(err)
            bcrypt.hash(req.body.password, salt, function (
              err,
              hashedPassword,
            ) {
              if (err) return next(err)
              done(null, user, hashedPassword)
            })
          })
        } else {
          done('Error: Password info not found.')
        }
      },
      function (user, hashedPassword, done) {
        if (user.role === 'user_basic' || user.role === 'user-premium') {
          User.findOneAndUpdate(
            { _id: user._id },
            {
              password: hashedPassword,
              rst_pswd_tkn: undefined,
              rst_pswd_exp: undefined,
            },
            { new: false },
            function (err, res) {
              if (err) {
                console.log('Could not reset password', err)
                return done('Could not reset password')
              }
              updateWpUser(user)
              updateNodeBBUser(user, user.email)
              return done(err, user)
            },
          )
        } else {
          ProviderModel.findOneAndUpdate(
            { _id: user._id },
            {
              password: hashedPassword,
              rst_pswd_tkn: undefined,
              rst_pswd_exp: undefined,
            },
            { new: false },
            function (err, res) {
              if (err) {
                console.log('Could not reset password', err)
                return done('Could not reset password')
              }
              updateWpUser(user)
              updateNodeBBUser(user, user.email)
              return done(err, user)
            },
          )
        }
      },
      function (user, done) {
        // send mail to user
        var emailData = {
          name: `${user.first_name} ${user.last_name}`,
          bgColor: '#3AA757',
        }
        if (['pro-basic', 'pro-premium'].indexOf(user.role) > -1) {
          emailData['name'] =
            user.business && user.business.name
              ? user.business.name.name
              : 'Pro'
          emailData['bgColor'] = '#3AA757'
        }
        FUNC.sendMail(
          'reset_password',
          'Password has reset successfully',
          user.email,
          emailData,
          function (err) {
            if (err) {
              console.log('Error: Reset password error', err)
              done('Error occured while sending confirmation mail.')
            }
            done(err)
          },
        )
      },
    ],
    function (err) {
      if (err) {
        return res
          .status(HttpStatus.BAD_REQUEST)
          .json({ status: 'error', message: err })
      }
      res.send({
        status: 'success',
        message: 'Success! Your password has been changed.',
      })
    },
  )
}
router.post('/dialog', passport.authenticate('jwt', { session: false }), function (req, res) {
  var localData = {}
  var { is_upload_dialog } = req.body

  localData.is_upload_dialog = is_upload_dialog;

  User.findOneAndUpdate(
    { _id: req.user._id },
    {
      $set: { is_upload_dialog: req.body.is_upload_dialog },
    },
    function (err, result) {
      if (err) return res
        .status(HttpStatus.BAD_REQUEST)
        .json({ status: 'error', message: err })
      if (result)
        res.status(200).json({
          message: `dialog updated successfully`,
        })
    },
  )
})
function resendConfirmationEmail(req, res, next) {
  var { email } = req.body,
    cb = function (err, resp) {
      if (err) {
        return res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .json({
            status: 'error',
            message: 'Error while re-sending verification email',
          })
      }
      res.json({
        status: 'success',
        message: 'We have sent verification email again.',
      })
    }
  if (!email) {
    return res
      .status(HttpStatus.BAD_REQUEST)
      .json({ status: 'error', message: 'Email address is missing.' })
  }
  User.findOne(
    { email: email },
    {
      email: 1,
      email_verify: 1,
      first_name: 1,
      last_name: 1,
      reset_token_expire: 1,
      role: 1,
    },
    function (err, user) {
      if (err) {
        console.log('Email check API Error:', err)
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: 'error', message: 'Error while checking for email' })
      }
      if (user) {
        if (user.email_verify)
          res.json({
            status: 'success',
            message:
              'The email address you entered is already registered in the system.',
            data: user,
          })
        else if (['pro-basic', 'pro-premium'].indexOf(user.role) > -1) {
          Provider.resendConfirmationEmail(email, cb)
        } else {
          sendEmailForEmailVerification(email, cb)
        }
      } else
        res
          .status(HttpStatus.BAD_REQUEST)
          .json({ status: 'success', message: 'No details found.' })
    },
  )
}

router.post('/check-email', emailExistCheck)
router.post('/reset-registration', removeIncompleteRegistration)
router.post('/resend-confirmation-email', resendConfirmationEmail)

router.post('/forgot', forgotPassword)
router.post('/reset/:token', resetPassword)

router.get('/my-reviews/',
  passport.authenticate('jwt', { session: false }),
  Provider.myReviews,
)

//Pro routes
router.get('/pro/list',
  /*passport.authenticate('jwt', {session: false}),*/ Provider.listProviders,
)
router.get('/pro/:id',
  /*passport.authenticate('jwt', {session: false}),*/ Provider.getProvider,
)
router.post('/pro/register', Provider.addProvider)
router.put('/pro/services',
  passport.authenticate('jwt', { session: false }),
  Provider.updateProServices,
)
router.put('/pro/conditions-treated',
  passport.authenticate('jwt', { session: false }),
  Provider.updateProConditionsTreated,
)
router.put('/pro/:id', Provider.updateProvider)
router.put('/pro/:id/location/:loc_id', Provider.updateProvider)
router.post('/pro/:id/reviews-requests', Provider.sendReviewsRequests)
router.post('/check-business-name', Provider.checkBusinessName)

//Business routes
router.get('/business/name/:searchStr?', BusinessConfig.getBusinessNames)
router.post('/business/name', BusinessConfig.addBusinessName)
router.get('/business/category/:searchStr?/:type?',
  BusinessConfig.getBusinessCategories,
)
router.get('/business/subcategory/:searchStr?/:type?',
  BusinessConfig.getBusinessSubCategories,
)

router.get('/business/catsubcat/:searchStr?/:stype?',
  BusinessConfig.getBusinessCatsubcategories,
)

router.get('/business/services/:searchStr?/:type?',
  BusinessConfig.getBusinessServices,
)
router.get('/business/conditions-treated/:searchStr?/:type?',
  BusinessConfig.getBusinessConditionsTreated,
)
router.post('/business/category', BusinessConfig.addBusinessCategory)
router.get('/business/types', BusinessConfig.getBusinessTypes)
router.get('/business/categoriesbyterm/:term',
  BusinessConfig.getBusinessCategoriesByTerm,
)

router.post(
  '/business/:id/testimonial',
  passport.authenticate('jwt', { session: false }),
  Provider.manageTestimonials,
)
router.post(
  '/business/:id/testimonial/:tstmnlId',
  passport.authenticate('jwt', { session: false }),
  Provider.manageTestimonials,
)
router.post(
  '/business/:id/recognition',
  passport.authenticate('jwt', { session: false }),
  Provider.manageRecognitions,
)
router.post(
  '/business/:id/recognition/:recogId',
  passport.authenticate('jwt', { session: false }),
  Provider.manageRecognitions,
)
router.delete(
  '/business/:id/testimonial/:tstmnlId',
  passport.authenticate('jwt', { session: false }),
  Provider.deleteTestimonial,
)
router.delete(
  '/business/:id/recognition/:recogId',
  passport.authenticate('jwt', { session: false }),
  Provider.deleteRecognition,
)
router.post(
  '/business/:businessId/location',
  passport.authenticate('jwt', { session: false }),
  Provider.addNewBusinessLocation,
)
router.get(
  '/business/:businessId/locations',
  passport.authenticate('jwt', { session: false }),
  Provider.listBusinessLocations,
)
router.put(
  '/business/:businessId/plan',
  passport.authenticate('jwt', { session: false }),
  Provider.updatePlan,
)
router.post(
  '/staff',
  passport.authenticate('jwt', { session: false }),
  Provider.manageBusinessStaff,
)

router.get(
  '/business/:id/location/:locId/reviews/overview',
  Provider.reviewsInfo,
)
router.get(
  '/business/:id/location/:locId/reviews',
  passport.authenticate('jwt', { session: false }),
  Provider.listReviews,
)
router.get(
  '/business/:id/location/:locId/questions',
  passport.authenticate('jwt', { session: false }),
  Provider.listQuestions,
)
router.get(
  '/reviews/:reviewId',
  passport.authenticate('jwt', { session: false }),
  Provider.listReviewsDetails,
)
router.post(
  '/reviews',
  passport.authenticate('jwt', { session: false }),
  Provider.addReview,
)
router.put(
  '/reviews/:reviewId',
  passport.authenticate('jwt', { session: false }),
  Provider.editReview,
)
router.post(
  '/questions',
  passport.authenticate('jwt', { session: false }),
  Provider.addQuestion,
)
router.put(
  '/questions/:questionId',
  passport.authenticate('jwt', { session: false }),
  Provider.editQuestion,
)
router.delete(
  '/reviews/:reviewId',
  passport.authenticate('jwt', { session: false }),
  Provider.deleteReview,
)
router.post(
  '/reviews/:reviewId/comment',
  passport.authenticate('jwt', { session: false }),
  Provider.addReviewComment,
)
router.put(
  '/reviews/:reviewId/flag',
  passport.authenticate('jwt', { session: false }),
  Provider.flagReviewNew,
)
router.put(
  '/reviews/:reviewId/comment/:commentId/flag',
  passport.authenticate('jwt', { session: false }),
  Provider.flagReviewComment,
)
router.post('/universal-search', Provider.universalSearch)
router.post('/proads-search', Provider.proadsSearch)
router.post('/update-pro-data', Provider.updateadsdata)
router.post('/update-story-ads-data', Provider.updatestoryadsdata)
router.post('/find-providers', Provider.findPros)
router.post(
  '/contact-provider',
  passport.authenticate('jwt', { session: false }),
  Provider.contactPro,
)
router.get('/locations', BusinessConfig.getLocations)
router.get(
  '/prosCategorizedSearch/:searchString',
  Provider.prosCategorizedSearch,
)

//Credentials routes
router.get('/get-credentials/', Provider.getCredentials)
router.post('/add-credentials/:id', Provider.addCredentials)
router.put('/update-credential', Provider.updateCredentials)

//Insurance Accepted add and remove
router.post(
  '/pro/:id/location/:locationId/insurance',
  passport.authenticate('jwt', { session: false }),
  Provider.saveInsuranceAccpetedList,
)
router.put(
  '/pro/:id/location/:locationId/insurance',
  passport.authenticate('jwt', { session: false }),
  Provider.removeFromInsuranceAccpeted,
)

router.post('/like-reviews', passport.authenticate('jwt', { session: false }), async function (req, res, next) {
  ReviewModel.update({
    _id: req.body.review_id
  },
    {
      $inc: { total_like: (req.body.is_like) ? 1 : -1 },
      $pull: { review_like: { user_id: req.body.user_id } }
    }, function (err, data) {

      if (req.body.is_like == true) {
        ReviewModel.findOneAndUpdate({
          _id: req.body.review_id
        },
          {
            $push: { review_like: { user_id: req.body.user_id } }
          }, function (err, data) {
            return res.json({ 'status': true, "message": 'Review liked successfully.' });
          })
      }
      else {
        return res.json({ 'status': true, "message": 'Review liked successfully.' });
      }
    })
});

router.get('/pros/delete/:id', FUNC.Auth, function (req, res, next) {
  if (req.session.user.role == 'access') {



    BusinessModel.findOne({ _id: req.params.id }, function (err, user) {
      if (err) {
        console.log('abid');
        console.log(err);
      }

      if (user) {
        var localData = {}
        localData.is_deleted = true
        // localData.email = 'deleted_' + user._id + user.email
        //localData.mobile = 'deleted_' + user._id + user.mobile
        User.findOneAndUpdate(
          {
            _id: user.user,
          },
          {
            $set: localData,
          },
          function (err, data) {
            if (err) {
              return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: 'Something went Wrong.',
              })
            } else {
              // delteWpUser(req.params.id)
              // deleteBBUser(user.email)
              BusinessModel.findOneAndUpdate({ _id: user._id, }, { 'is_deleted': true }, function (err, data) {
                res.redirect('/user/pros');
              });

            }
          },
        )
      } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
          error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
          reply: 'Something went Wrong.',
        })
      }
    })
  } else {
    req.flash('error', 'Invalid Access')
    return res.redirect('/user')
  }
})

router.post('/update-alert-status', async (req, res) => {
  try {
      console.log("Request Body:", req.body); // Debug request payload
      const { id, alertStatus } = req.body;

      if (!id  ) {
          return res.status(400).json({ error: "Missing parameters" });
      }

      const updatedDoc = await BusinessModel.findByIdAndUpdate(id, { alert: alertStatus }, { new: true });

      if (!updatedDoc) {
          return res.status(404).json({ error: "Document not found" });
      }

      res.json({ success: true, message: "Alert status updated", data: updatedDoc });

  } catch (error) {
      console.log("Error updating alert:", error);
      console.log('abid');
      res.status(500).json({ error: "Internal Server Error" });
  }
});


router.post('/add-notes/', FUNC.Auth, function(req, res, next) {
  var pro_id = req.body.pro_id;
  var notes = req.body.notes;
  var localData = {};
  var todayDate = new Date();
  todayDate =  moment(todayDate).format("YYYY-MM-DD hh:mm:ss a");
  if(notes != '') {
      localData.user_id = (req.session.user._id)?req.session.user._id:'';
      localData.author = (req.session.user.name)?req.session.user.name:'';
      localData.description = notes;
      localData.notes_date = todayDate;
      BusinessModel.findOneAndUpdate(
      { _id: pro_id },
      { $push: { notes: localData } }, {multi: true, new: true},
      function (error, success) {
        if (error) {
          console.error("Error updating notes:", error);
        } else {
          console.log("Update success:", success);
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
  var pro_id = req.body.pro_id;
  if(pro_id != '') {

    BusinessModel.findOne(
      { _id: pro_id, is_deleted:false },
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



router.get('/updateuid', async function (req, res, next) {
  try {
    // Fetch and process users by type
    const db = mongoose.connection.db;
    const users = await User.find({ UID: { $eq: "" }, is_deleted: false, role: { $nin: ['access', 'pro-premium', 'pro-basic'] } }); // Only process users without a UID

    for (const user of users) {
      try {
        // Determine the correct counter ID based on userType
        //const isPro = ['pro-basic', 'pro-premium'].includes(user.role); // Use user.role here
        //const counterId = isPro ? 'proUID' : 'userUID'; // Determine counter ID based on role
        const counterId = 'userUID';
        // Fetch and increment the UID
        const result = await db.collection('counters').findOneAndUpdate(
          { _id: counterId },
          { $inc: { seq: 1 } },
          { returnDocument: 'after', upsert: true }
        );

        const newUID = result?.value?.seq; // Ensure result.value exists
        if (newUID == null) {
          throw new Error(`Failed to fetch or update counter for ${counterId}`);
        }

        // Update the user with the new UID
        const prefix = 'U-'; // Determine prefix based on role
        user.UID = `${prefix}${newUID.toString().padStart(10, '0')}`; // Add prefix and pad sequence to 10 digits
        await user.save({ validateBeforeSave: false });


        console.log(`Updated ${user.userType} - ${user.name}: UID ${user.UID}`);
      } catch (err) {
        console.error(`Error processing user ${user.name}: ${err.message}`);
      }
    }

    res.send("UIDs updated successfully!");
  } catch (err) {
    next(err); // Pass error to the next middleware in case of failure
  }
})
module.exports = router
