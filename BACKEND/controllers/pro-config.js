const mongoose = require("mongoose");
const {IndGrpConfigSchema, IndConfigModel} = require('../models/Industry');
const {BusinessCategoriesModel, BusinessSubCategoriesModel, BusinessServicesModel, BusinessConditionsTreatedModel} = require('../models/Business');
const {Plan} = require('../models/Plan');
const {ProSearchLogsModel, SearchLogs} = require('../models/SearchLogs');
const {InsuranceCompany} = require('../models/InsuranceCompany');
const commonConfig = require('../config/common');
var formidable = require('formidable');

function proIndustriesGroupCategory(req,res,next) {
    if(req.method === 'GET'){
        IndGrpConfigSchema.find({type: 1}, function(err,data){
        res.send(data);
    })
    }else{
        IndGrpConfigSchema.find({title: req.body.title}).then((data) => {
            if(data.length){
                res.send("Title already exists")
            }else{
                var indGrpConfigSchema = new IndGrpConfigSchema()
                indGrpConfigSchema.status = req.body.status;
                indGrpConfigSchema.title = req.body.title;
                indGrpConfigSchema.industries = req.body.industries;

                indGrpConfigSchema.save((err, data) => {
                    res.json({status: 'success', data: data});
                })
            }
        })

    }


}
function updateProIndustriesGroupCategory(req,res,next) {
    var {id} = req.params;

    IndGrpConfigSchema.findOneAndUpdate({_id: id}, req.body, {new: true}, function (err, data) {
		if (err) {
			console.log("Error: While saving review: "+ err);
			return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Something went wrong. Couldn't update your review."});
		}
		res.json({status: 'success', data: data});
	});
}
function deleteProIndustriesGroupCategory(req,res,next) {
    var {id} = req.params;
    IndGrpConfigSchema.findByIdAndDelete({_id: id} , function (err, data) {
        if (err) {
            console.log("Error: While saving review: "+ err);
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Something went wrong. Couldn't update your review."});
        }
        res.json({status: 'success', message: 'Delete Success'});
    });
}

function getProIndustriesAjax(req,res,next) {
        var reqData = req.query;
        var searchString = reqData.search.value;
        var columnNo = (reqData.order[0] != undefined) ?parseInt(reqData.order[0].column):'';
        var sortOrder = reqData.order[0].dir=='desc'?-1:1;

        switch (columnNo) {
            case 1:
                var sortCond = { $sort: { "name": sortOrder } };
            break;
            case 2:
                var sortCond = { $sort: { "status": sortOrder } };
            break;
            case 3:
                var sortCond = { $sort: { "categories": sortOrder } };
            break;
            case 4:
                var sortCond = { $sort: { "created": sortOrder } };
            break;
            case 5:
                var sortCond = { $sort: { "updated": sortOrder } };
            break;
            default:
                var sortCond = { $sort: { "created": sortOrder } };
                break;
        }
        var project ={
            "$project": {
                "name": 1,
                "status": 1,
                "categories": 1,
                "created": 1,
                "updated": 1,
            }
        }
        var matchCond = { $match :{} };

        var queryAggregate = [
            matchCond,
            project,
            sortCond
        ];
        if( searchString!=undefined && searchString!="" ){
            searchString = searchString.replace("+", "");
            searchString = searchString.replace(/[()]/g, "");

            var matchCond = {
                    $match :
                    {
                        $or: [
                            {title: new RegExp((searchString).trim(), 'i') },
                            {'categories.name': new RegExp((searchString).trim(), 'i')},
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
        if(  reqData.draw !=undefined  ){
            response.draw = parseInt(reqData.draw) + 1;
        }
        response.recordsTotal= total;
        response.recordsFiltered= total;
        response.data	= new Array();
        var skip = parseInt(reqData.start);
        var serial_no = skip + 1;
        var limit = parseInt(reqData.length);
        async.waterfall([
            function checkTotalIndustries(callback) {
            IndConfigModel.aggregate(queryAggregate).cursor({}).exec()
            .on('data', record => {
                if(typeof record != "undefined" && record){
                    total = record.length;
					response.recordsTotal += 1;
					response.recordsFiltered += 1;
                }
            })
            .on('end', () => callback(null, total));
        },
        function getIndustriesData (totalIndustries,callback){
            IndConfigModel.aggregate([
                matchCond,
                {
                    $lookup: {
                      from: 'businesscategories',
                      localField: '_id',
                      foreignField: 'industry',
                      as: 'categories'
                    }
                  },
                project,
                sortCond,
                { $skip : skip },
                { $limit : limit }
            ]).cursor({}).exec()
            .on('data', industry => {
                if(typeof industry != "undefined" && industry) {

                        var actionHtml = '<a href="/pros/industries/edit/'+industry._id+'" class="dropdown-item" data-bs-toggle="tooltip" title="Edit" data-id="'+industry._id+'"  ><i class="ti-pencil"></i> Edit</a>';
                        var created = FUNC.date_formate_new(moment(industry.created).tz('America/Los_Angeles'))
                       // var updated = FUNC.date_formate(industry.updated);
                        var status = industry.status ? 'Active': 'Inactive';
                        var catLength = industry.categories.length;
                       
                        var categories = catLength? industry.categories.map(e=>' '+`${e.name}`).join() : 'NA'
                        var objectData = {
                            serial_no: serial_no,
                            name:"<div class='text-left'>"+`${industry.name}`+"</div>",
                            status: "<div class='text-left'>"+`${status}`+"</div>",
                            categories: "<div class='text-left'>"+`${categories}`+"</div>",
                            created_date:"<div class='text-left'><span style='white-space: pre;'>"+`${created}`+"</span></div>",
                           // updated_date: "<div class='text-left'>"+`${updated}`+"</div>",
                            action: actionHtml
                        };
                        response.data.push(objectData);
						serial_no++;
                }
            }).on('end', () => callback(null));
        }
    ], function(err) {
        if(err) { res.status(400).json( JSON.parse( JSON.stringify(response) ) ); }
        res.json( JSON.parse( JSON.stringify(response) ) );
    });
}
function createProIndustries(req,res,next) {
    var isRegister = req.originalUrl.toString().includes('/register');
        var form = new formidable.IncomingForm();
        form.parse(req, function (err, fields, files) {
            fields.categories = fields.categories.split(',').filter(e=> e!='');
            async.waterfall([
                function checkIndustryAlreadyExist(cb) {
                    IndConfigModel.find({name:fields.name},function(err,data) {
                        if(err || data.length) {
                            console.log("Industry already exist");
                            return cb('Industry already exist');
                        }
                        cb(null);
                    });
                },function getCategoriesDetails(cb) {
                    var categories = fields.categories;
                    var industry = {};
                    industry.categories = [];
                    async.eachSeries(categories,function (categoryId, callback){
                        BusinessCategoriesModel.findById(categoryId, function (err, categoryData) {
                            if(err || !categoryData) {
                                if(err){
                                    callback('Error occured in Category'+categoryId);
                                } else {
                                    callback(categoryId+'Category does not exist ');
                                }
                                console.log("Category does not exist",err?err:categoryId+'not found');
                            } else {
                                var cat = {
                                    name:categoryData.name,
                                    status:categoryData.status
                                };
                                industry.categories.push(cat);
                                callback();
                            }
                        });
                    },function(e){
                        if(e){
                            console.log('Error:',e);
                            cb(e);
                        } else {
                            industry.name = fields.name;
                            industry.status = fields.status;
                            cb(null,industry);
                        }
                    });
                },function saveNewIndystry(data, cb) {
                    var indConfigModel = new IndConfigModel(data)
                    indConfigModel.save((err, industry) => {
                        if(err) {
                            cb(err)
                        } else {
                            cb(null)
                        }
                    });
                }],function(err) {
                if(err) {
                    res.json({fmessage:err});
                }else {
                    res.json({status:'success'});
                }
            });
    })
}
function updateProIndustries(req,res,next) {
    var {id} = req.params;
    var isRegister = req.originalUrl.toString().includes('/register');
    var form = new formidable.IncomingForm();
    form.parse(req, function (err, fields, files) {

        fields.categories = fields.categories.split(',').filter(e=> e!='');
        async.waterfall([
            function checkIndustryAlreadyExist(cb) {
                IndConfigModel.find({name:fields.name},function(err,data) {
                    if(err || data.length>1) {
                        console.log("Industry already exist",err);
                        cb('Industry already exist');
                    } else {
                        cb(null);
                    }
                });
            },function getCategoriesDetails(cb) {
                var categories = fields.categories;
                var industry = {};
                industry.categories = [];
                async.eachSeries(categories,function (categoryId,callback){
                    BusinessCategoriesModel.findById(categoryId, function (err, categoryData) {
                        if(err || !categoryData) {
                            console.log("Category does not exist", err);
                            callback('Category does not exist');
                        } else {
                            var cat = {
                                name:categoryData.name,
                                status:categoryData.status
                            };
                            industry.categories.push(cat);
                            console.log(industry);

                        }
                        callback();
                    });
                },function (e){
                    if(e){
                        console.log('Error',e);
                        cb(e);
                    } else {
                        industry.name = fields.name;
                        industry.status = fields.status;
                        cb(null,industry);
                    }
                });
            },
            function updateIndystry(data, cb){
                IndConfigModel.findOneAndUpdate({_id: id}, data, {new: true}, function (err, data) {
                    if (err) {
                        console.log("Error: While updating: "+ err);
                        cb('Error: While updating');
                    }
                    cb(null)
                });
            }],function(err) {
                if(err) {
                    res.status(HttpStatus.INTERNAL_SERVER_ERROR).send(err);
                }else {
                    res.json({status:'success'});
                }
            });
    });
}
function deleteProIndustries(req,res,next) {
    var {id} = req.params;
    IndConfigModel.findById({_id: id} , function (err, data) {
        if(data){
            IndGrpConfigSchema.updateMany({"$pull":  {"industries": {"name": data.title}}},function(err , data){
                IndConfigModel.findByIdAndDelete({_id: id} , function (err, data){
                    if (err) {
                        console.log("Error: While saving review: "+ err);
                        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Something went wrong. Couldn't update your review."});
                    }
                    res.json({status: 'success', message: 'Delete Success'});
                });
            });
        } else{

            res.json({status: 'fail', message: 'No element found'});
        }

    });
}

function getProCategory(req,res,next) {
    BusinessCategoriesModel.find({name: {$exists: true, $ne: ""}}, {name: 1}).lean().exec(function(err,data){
        res.json(data);
    });
}

function getIndustriesCategory(req, res, next) {
  BusinessCategoriesModel.find({}, function (err, data) {
    if (err) {
      console.log('Error: get industries category: ', err);
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: 'Error: Something went wrong. Couldn\'t get industries category.'
      });
    }
    res.json(data);
  });
}

function getServiceGroups(req, res, next){
    IndConfigModel.aggregate(
        [
            { $match: { status: true } }, 
            {
                $lookup:{
                    from: "businessservicegroups",
                    localField: "_id",
                    foreignField: "industry",
                    as: "servicegroups",

                }
            },
            {
                $unwind: {
                  path: "$servicegroups",
                  // preserveNullAndEmptyArrays: true
                },
            },
            { $sort: { "servicegroups.name": 1 } }, // Sorting by serice group name name
            {
                $group: {
                    _id : "$_id",
                    name: { $first: "$name" },
                    service_groups: { 
                        $push: {
                            _id: "$servicegroups._id",
                            name: "$servicegroups.name",
                            image_url:"$servicegroups.image_url"
                        } 
                    },
                }
            },
            { $sort: { "name": 1 } }, // Sorting by industry name
            
            {
                $project: {
                    _id: 0,
                    industry_name: "$name", 
                    industry_id: "$_id",
                    service_groups: 1
                }
            }, 
        ]
    ).exec(function (err, results) {
        if(err){
            console.log('Something went wrong', err);
            res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: "error", message: "Something went wrong While fetching Industries/Categories/Services"});
        } 
        else {
            res.json({status: "success", data: results});
        }
    });
}

function getCompleteMapping(req, res, next) {
    IndConfigModel.aggregate(
        [
            { $match: { status: true } }, 
            {
                $lookup:{
                    from: "businesscategories",
                    localField: "_id",
                    foreignField: "industry",
                    as: "category",

                }
            },
            {
                $unwind: {
                  path: "$category",
                  // preserveNullAndEmptyArrays: true
                },
            },
            { $match: { "category.visible_to_users": true, "category.display_on_find_pro": true } },
            { $sort: { "category.seq_no": 1 } }, // Sorting by category name
            {
                $lookup:{
                    from: "businesses",
                    localField: "category._id",
                    foreignField: "category",
                    as: "business",
                }
            },
            { $match: {"business.category": { $exists: true } } }, // Filter out the categories where no pros under that category
            {
                $group: {
                    _id : "$_id",
                    name: { $first: "$name" },
                    categories: { 
                        $push: {
                            _id: "$category._id",
                            name: "$category.name",
                            image_url:"$category.image_url",
                            total_providers: { $size: "$business" }
                        } 
                    },
                }
            },
            { $sort: { "name": 1 } }, // Sorting by industry name
            {
                $project: {
                    _id: 0,
                    industry_name: "$name", 
                    industry_id: "$_id",
                    categories: 1,
                }
            }, 
        ]
    ).exec(function (err, results) {
        if(err){
            console.log('Something went wrong', err);
            res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: "error", message: "Something went wrong While fetching Industries/Categories/Services"});
        } else {
            res.json({status: "success", data: results});
        }
    });
}

function getPricePlans(req, res, next) {
    var {id} = req.params, condition = {status: true};
    if (id) {
        condition['_id'] = id;
    }
    Plan.find(condition, function (err, data){
        if (err) {
            console.log("Error: While fetching plans: "+ err);
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Something went wrong. Couldn't get price plans."});
        }
        res.json({status: 'success', data: data});
    });
}

function getInsuranceCompany(req, res, next) {
    var {state} = req.params, condition = {status: true};
    if (state && state.length == 2) {
        condition['state'] = state;
    }
    else {
        return res.status(HttpStatus.BAD_REQUEST).json({status: 'error', message: "Error: Bad request: State code is missing or invalid. Couldn't get insuarnce companies."});
    }
    InsuranceCompany.find(condition, {name: 1, state: 1}, function (err, data){
        if (err) {
            console.log("Error: While fetching insuarnce companies: "+ err);
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Something went wrong. Couldn't get insuarnce companies."});
        }
        res.json({status: 'success', data: data});
    });
}

function getServicesList(req, res, next) {
    var condition = {status: true};
    BusinessServicesModel.find(condition, {name: 1, created_by: 1}).populate({path: "created_by", select: commonConfig.UserDefaultFields}).lean().exec(function (err, data){
        if (err) {
            console.log("Error: While fetching services list: "+ err);
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Something went wrong. Couldn't get list of services."});
        }
        res.json({status: 'success', data: data});
    });
}

function addService(req, res, next) {
    var {name} = req.body, created_by = req.user && req.user._id? req.user._id : null;
    if (name && created_by) {
        var newservice = new BusinessServicesModel({name, created_by});
        newservice.save(function (err, data){
            if (err) {
                console.log("Error: While saving service data: "+ err);
                return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Something went wrong. Couldn't save the service data."});
            }
            res.json({status: 'success', data: data});
        });
    }
    else if(!created_by) {
        return res.status(HttpStatus.UNAUTHORIZED).json({status: 'error', message: "Error: UNAUTHORIZED: Seems you are not logged-in or your session is ended."});
    }
    else {
        return res.status(HttpStatus.BAD_REQUEST).json({status: 'error', message: "Error: Bad request: Service name is missing or invalid. Couldn't save the service data."});
    }
}

function getConditionsTreatedList(req, res, next) {
    var condition = {status: true};
    BusinessConditionsTreatedModel.find(condition, {name: 1, created_by: 1}).populate({path: "created_by", select: commonConfig.UserDefaultFields}).lean().exec(function (err, data){
        if (err) {
            console.log("Error: While fetching conditions treated list: "+ err);
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Something went wrong. Couldn't get list of conditions treated."});
        }
        res.json({status: 'success', data: data});
    });
}

function addConditionTreated(req, res, next) {
    var {name} = req.body, created_by = req.user && req.user._id? req.user._id : null;
    if (name && created_by) {
        var conditiontreated = new BusinessConditionsTreatedModel({name, created_by});
        conditiontreated.save(function (err, data){
            if (err) {
                console.log("Error: While saving condition treated data: "+ err);
                return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Something went wrong. Couldn't save the condition treated data."});
            }
            res.json({status: 'success', data: data});
        });
    }
    else if(!created_by) {
        return res.status(HttpStatus.UNAUTHORIZED).json({status: 'error', message: "Error: UNAUTHORIZED: Seems you are not logged-in or your session is ended."});
    }
    else {
        return res.status(HttpStatus.BAD_REQUEST).json({status: 'error', message: "Error: Bad request: Condition treated is missing or invalid. Couldn't save the condition treated data."});
    }
}

function createSearchLog(req, res, next) {
    var searchCategories = ['business', 'image', 'category', 'subcategory', 'services', 'conditions_treated', 'conversation', 'magazine'];
    var {search_str, category, slug, param} = req.body;
    var business = null;
    if(typeof search_str == 'undefined' || typeof category == 'undefined'){
        return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": 'String and category are required.'});
    }
    if(searchCategories.indexOf(category) < 0){
        return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": `Invalid input for category - ${category}`});
    }
    if( (category === 'services' || category === 'conditions_treated') && !param ){
        return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": `Missing input for param for services/conditions-treated`});
    }
    async.waterfall(
        [
            function(cb){
                if(category === 'subcategory') {
                    var condition = { _id: mongoose.Types.ObjectId(param.trim()) }
                    BusinessSubCategoriesModel.aggregate(
                        [
                            { $match: condition },
                            { $project: { name: 1, category: 1 } },
                            {
                                $lookup: {
                                    from: "businesscategories",
                                    localField: "category",
                                    foreignField: "_id",
                                    as: "category",
                                },
                            },
                            { $unwind: "$category" }
                        ]).exec(cb);
                }
                else if(category === 'services') {
                    var condition = { _id: mongoose.Types.ObjectId(param.trim()) }
                    BusinessServicesModel.aggregate(
                        [
                            { $match: condition },
                            { $project: { name: 1, category: 1, subcategory: 1 } },
                            {
                                $lookup: {
                                    from: "businesscategories",
                                    localField: "category",
                                    foreignField: "_id",
                                    as: "category",
                                },
                            },
                            { $unwind: "$category" },
                            {
                                $lookup: {
                                    from: "businesssubcategories",
                                    localField: "subcategory",
                                    foreignField: "_id",
                                    as: "subcategory",
                                },
                            },
                            {
                                $unwind: {
                                    path: "$subcategory",
                                    preserveNullAndEmptyArrays: true
                                }
                            },
                        ]).exec(cb);
                }
                else if(category === 'conditions_treated') {
                    var condition = { _id: mongoose.Types.ObjectId(param.trim()) }
                    BusinessConditionsTreatedModel.aggregate(
                        [
                            { $match: condition },
                            { $project: { name: 1, category: 1, subcategory: 1 } },
                            {
                                $lookup: {
                                    from: "businesscategories",
                                    localField: "category",
                                    foreignField: "_id",
                                    as: "category",
                                },
                            },
                            { $unwind: "$category" },
                            {
                                $lookup: {
                                    from: "businesssubcategories",
                                    localField: "subcategory",
                                    foreignField: "_id",
                                    as: "subcategory",
                                },
                            },
                            {
                                $unwind: {
                                    path: "$subcategory",
                                    preserveNullAndEmptyArrays: true
                                }
                            },

                        ]).exec(cb);
                }
                else{
                    cb(null, null);
                }
            },
            function(result, cb){
                if(result && result.length > 0){
                    business = _.pick(result[0], ['category._id', 'category.name', 'subcategory._id', 'subcategory.name']);
                }


                //Todo -  @Abid, Please remove the below hardcoded industry data in the query.

                IndConfigModel.findOne({name:"Mental Health"},function(err,data) {
                    if(data) {
                        var searchlogs = new SearchLogs({search_str, category, slug, param, business,  industry: { _id: data._id, name: data.name }}); 
                        searchlogs.save(cb);    
                    }
                    else
                    {
                        var searchlogs = new SearchLogs({search_str, category, slug, param, business}); 
                    searchlogs.save(cb);
                    }
                });
                
            }
        ],
        function(err, logdata) {
            if (err) {
                console.log("Error: While saving pro search logs", err);
                res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({"status" :"error" ,"message": 'Unable to save logs.' }); 
            } else {
                res.json({"status" :"success" ,"data": logdata});  
            }
        }
    );

    // var searchlogs = new ProSearchLogsModel({search_str, category, slug, param}); 
    // searchlogs.save(function(err, logdata) {
    //     if (err) {
    //         console.log("Error: While saving pro search logs", err);
    //         res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({"status" :"error" ,"message": 'Unable to save logs.' }); 
    //     } else {
    //         res.json({"status" :"success" ,"data": logdata});  
    //     }
    // });
    
}

function getTrendingSearch(req, res, next) {
    ProSearchLogsModel.aggregate([
        { "$match": {"is_deleted" : false} }, 
        { "$group": { "_id": { "search_str": "$search_str", "category" : "$category", "slug": "$slug", "param": "$param" }, 'search_count': { $sum: 1 } } },
        { "$sort": { "search_count": -1 } },
        { "$group": { "_id": "$_id.category", "searches": { $push: {"text" : "$_id.search_str", "slug": "$_id.slug", "param": "$_id.param", 'count': "$search_count"}}, 'count': { $sum: "$search_count" } } },
        { "$sort": { "count": -1 } },
        { "$limit": 5 },
        { "$project": {_id: 0, "category": "$_id", "searches": {$slice: ["$searches", 5]}, "count": 1 }  } 
    ])
    .exec( function (err, data) {
        if (err) {
            console.log("Error: fetching pros trending search", err);
            res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Some error occured while fetching trending search details"});
        }
        else {
            res.json({status:'success', data: data});
        }
    })
}

function trendingSearch(req, res, next) {
    SearchLogs.aggregate([
        { $match: {is_deleted : false, param: {$exists: true, $ne: ''} } }, 
        { $group: 
            { 
                _id: { search_str: "$search_str", category : "$category" }, 
                business : { $first: "$business"}, 
                slug: {$first: "$slug" }, 
                param: {$first: "$param" }, 
                industry: {$first: "$industry" }, 
                search_count: { $sum: 1 } 
            } 
        },
        { $sort: { search_count: -1 } },
        { $group: 
            { 
                _id: "$_id.category", 
                searches: { $push: {text: "$_id.search_str", business: "$business", slug: "$slug", param: "$param", count: "$search_count", industry: "$industry"}}, 
                count: { $sum: "$search_count" } 
            } 
        },
        { $sort: { count: -1 } },
       // { "$limit": 5 },
        { $project: {_id: 0, category: "$_id", searches: { $slice: ["$searches", 5]}, "count": 1 }  } 
    ])
    .exec( function (err, data) {
        if (err) {
            console.log("Error: fetching pros trending search", err);
            res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Some error occured while fetching trending search details"});
        }
        else {
            res.json({status:'success', data: data});
        }
    })
};


exports.ProIndustriesCategory = {
	proIndustriesGroupCategory: proIndustriesGroupCategory,
    updateProIndustriesGroupCategory: updateProIndustriesGroupCategory,
    deleteProIndustriesGroupCategory: deleteProIndustriesGroupCategory,
    getProIndustriesAjax :getProIndustriesAjax,
    createProIndustries: createProIndustries,
    updateProIndustries: updateProIndustries,
    deleteProIndustries: deleteProIndustries,
    getProCategory: getProCategory,
    getIndustriesCategory: getIndustriesCategory,
    getCompleteMapping: getCompleteMapping,
    getServiceGroups: getServiceGroups
    // updateProCategory: updateProCategory,
    // deleteProCategory: deleteProCategory
}

exports.ProConfigCtrl = {
    getPricePlans: getPricePlans,
    getInsuranceCompany: getInsuranceCompany,
    getServicesList: getServicesList,
    addService: addService,
    getConditionsTreatedList: getConditionsTreatedList,
    addConditionTreated: addConditionTreated
}

exports.ProSearchLog = {
    createSearchLog: createSearchLog,
    trendingSearch: trendingSearch,
    getTrendingSearch: getTrendingSearch
}