const async = require("async");
const _ = require("lodash");
const { IndConfigModel} = require('../models/Industry');
const {
    BusinessLocationsModel,
    BusinessNamesModel,
    BusinessCategoriesModel,
    BusinessSubCategoriesModel,
    BusinessServicesModel,
    BusinessConditionsTreatedModel,
    BusinessServiceGroupsModel,
} = require("../models/Business");


function _getCategoryMapByServiceGroup(serviceGroupId, next) {
    var matchBusiness = { "business.is_deleted": false, "business.is_complete": true, "business.is_published": true, "business.category": { $exists: true } };
    async.waterfall(
        [
            function(cb) {
                BusinessServiceGroupsModel.findOne({_id:mongoose.Types.ObjectId(serviceGroupId)}, cb);
            },
            function(serviceGroup, cb){
                if(!serviceGroup || serviceGroup.length == 0) {
                    return cb("No service group found.");
                }
                var serviceIds = _.map(serviceGroup.services, (service) => mongoose.Types.ObjectId(service));
                BusinessServicesModel.aggregate([
                    { $match: { _id: {$in: serviceIds}, status: true } },
                    {
                        $lookup:{
                            from: "businesscategories",
                            localField: "category",
                            foreignField: "_id",
                            as: "category",
                        }
                    },
                    { $unwind: "$category" },
                    {
                        $lookup:{
                            from: "businesssubcategories",
                            localField: "subcategory",
                            foreignField: "_id",
                            as: "subcategory",
                        }
                    },
                    { $unwind: {path: "$subcategory", preserveNullAndEmptyArrays: true } },
                    {
                        $lookup:{
                            from: "industries",
                            localField: "category.industry",
                            foreignField: "_id",
                            as: "industry",
                        }
                    },
                    { $unwind: "$industry" },
                    {
                        $lookup:{
                            from: "businesses",
                            localField: "category._id",
                            foreignField: "category",
                            as: "business",
                        }
                    },
                    { $match: matchBusiness }, // Filter out the categories where no pros under that category
                    {
                        $project: {
                            _id: 0,
                            industry: "$industry.name",
                            industry_id: "$industry._id",
                            category: "$category.name",
                            category_id: "$category._id",
                            subcategory: "$subcategory.name",
                            subcategory_id: "$subcategory._id",
                            total_providers: { $size: "$business" }
                        }
                    },
                ])
                .exec(function(err, result){
                    if(err) {
                        cb(err);
                    }
                    else {
                        result = _.unionWith(result, _.isEqual);
                        cb(null, result);
                    }
                });
            }
        ],
        next
    );
}

function getCategoryMap (req, res, next) {
    var { searchStr, service_group,searchType } = req.query;
    if(searchStr) {
        _getCategoryMapBySearchKey(searchStr, function(err, results){
            if (err) {
                console.log("Error: Unable to fetch category map: ", err);
                return res
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .json({ status: "error", message: err.message });
            }
            else {
                if(searchType=='procategory'){
                    results = _.unionWith( results.getMatchesFromSubcategories, results.getMatchesFromCategories, _.isEqual);
               
                }else if(searchType=='services'){
                    // results = results.getMatchFromServices;
                     results = _.unionWith( results.getMatchFromServices, {}, _.isEqual);
                
                 }else if (searchType=='conditions'){
                    // results = results.getMatchFromConditionsTreated;
                     results = _.unionWith( results.getMatchFromConditionsTreated, {}, _.isEqual);
                
                 }
                else
                {
                    results = _.unionWith(results.getMatchFromServices, results.getMatchFromConditionsTreated, results.getMatchesFromSubcategories, results.getMatchesFromCategories, _.isEqual);
               
                }

                const sortedData = results.sort((a, b) => {
                    const aValue = a.subcategory ? a.subcategory : a.category;
                    const bValue = b.subcategory ? b.subcategory : b.category;
                
                    // Compare the values alphabetically
                    return aValue.localeCompare(bValue);
                });
                
                

                
                res.json({
                    status:'success', 
                    data: sortedData  //_.sortBy(results, ['category'])
                });
            }
        });
    }
    else if(service_group) {
        _getCategoryMapByServiceGroup(service_group, function(err, result){
            if (err) {
                console.log("Error: Unable to fetch category map: ", err);
                return res
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .json({ status: "error", message: err });
            }
            else {
                res.json({
                    status:'success', 
                    data: result
                });
            }
        });
    }
    else {
        res.json({
            status:'Invalid request', 
            data: []
        });
    }
}

function _getCategoryMapBySearchKey(searchStr, cb) {
    if (searchStr) {
        //searchStr = searchStr.trim().split(' ').join('|');
       // searchStr = new RegExp(searchStr, 'i');  //new RegExp( '^(.*?)(\\b' + searchStr + '\\b)(.*)$', 'i');
        searchStr=searchStr.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        searchStr=new RegExp(searchStr.trim(), "i");
    }
    var matchBusiness = { "business.is_deleted": false, "business.is_complete": true, "business.is_published": true, "business.category": { $exists: true } };
    async.parallel(
        {
            getMatchesFromCategories: function(cb) {
                BusinessCategoriesModel.aggregate([
                    { $match: { status: true, name: searchStr } },
                    { $project: { name: 1, industry: 1 } },
                    {
                        $lookup:{
                            from: "industries",
                            localField: "industry",
                            foreignField: "_id",
                            as: "industry",
                        }
                    },
                    {
                        $lookup:{
                            from: "businesses",
                            localField: "_id",
                            foreignField: "category",
                            as: "business",
                        }
                    },
                    { $match: matchBusiness}, // Filter out the categories where no pros under that category
                    {
                        $project: {
                            _id: 0,
                            industry: { $arrayElemAt: ['$industry.name',0] },
                            industry_id: { $arrayElemAt: ['$industry._id',0] },
                            category: "$name",
                            category_id: "$_id",
                            total_providers: { $size: "$business" }
                        }
                    },
                ]).exec(cb);
            },
            getMatchesFromSubcategories: function(cb) {
                BusinessSubCategoriesModel.aggregate([
                    { $match: { name: searchStr, status: true } },
                    {
                        $lookup:{
                            from: "businesscategories",
                            localField: "category",
                            foreignField: "_id",
                            as: "category",
                        }
                    },
                    { $unwind: "$category" },
                    {
                        $lookup:{
                            from: "industries",
                            localField: "category.industry",
                            foreignField: "_id",
                            as: "industry",
                        }
                    },
                    { $unwind: "$industry" },
                    {
                        $lookup:{
                            from: "businesses",
                            localField: "category._id",
                            foreignField: "category",
                            as: "business",
                        }
                    },
                    { $match: matchBusiness }, // Filter out the categories where no pros under that category
                    {
                        $project: {
                            _id: 0,
                            industry: "$industry.name",
                            industry_id: "$industry._id",
                            category: "$category.name",
                            category_id: "$category._id",
                            subcategory: "$name",
                            subcategory_id: "$_id",
                            total_providers: { $size: "$business" }
                        }
                    },
                ]).exec(cb);
            },
            getMatchFromServices: function(cb) {
                BusinessServicesModel.aggregate([
                    { $match: { name: searchStr, status: true } },
                    {
                        $lookup:{
                            from: "businesscategories",
                            localField: "category",
                            foreignField: "_id",
                            as: "category",
                        }
                    },
                    { $unwind: "$category" },
                    {
                        $lookup:{
                            from: "businesssubcategories",
                            localField: "subcategory",
                            foreignField: "_id",
                            as: "subcategory",
                        }
                    },
                    { $unwind: {path: "$subcategory", preserveNullAndEmptyArrays: true } },
                    {
                        $lookup:{
                            from: "industries",
                            localField: "category.industry",
                            foreignField: "_id",
                            as: "industry",
                        }
                    },
                    { $unwind: "$industry" },
                    {
                        $lookup:{
                            from: "businesses",
                            localField: "category._id",
                            foreignField: "category",
                            as: "business",
                        }
                    },
                    { $match: matchBusiness }, // Filter out the categories where no pros under that category
                    {
                        $project: {
                            _id: 0,
                            industry: "$industry.name",
                            industry_id: "$industry._id",
                            category: "$category.name",
                            category_id: "$category._id",
                            subcategory: "$subcategory.name",
                            subcategory_id: "$subcategory._id",
                            total_providers: { $size: "$business" }
                        }
                    },
                ]).exec(cb);
            },
            getMatchFromConditionsTreated: function(cb){
                BusinessConditionsTreatedModel.aggregate([
                    { $match: { name: searchStr, status: true } },
                    {
                        $lookup:{
                            from: "businesscategories",
                            localField: "category",
                            foreignField: "_id",
                            as: "category",
                        }
                    },
                    { $unwind: "$category" },
                    {
                        $lookup:{
                            from: "businesssubcategories",
                            localField: "subcategory",
                            foreignField: "_id",
                            as: "subcategory",
                        }
                    },
                    { $unwind: {path: "$subcategory", preserveNullAndEmptyArrays: true } },
                    {
                        $lookup:{
                            from: "industries",
                            localField: "category.industry",
                            foreignField: "_id",
                            as: "industry",
                        }
                    },
                    { $unwind: "$industry" },
                    {
                        $lookup:{
                            from: "businesses",
                            localField: "category._id",
                            foreignField: "category",
                            as: "business",
                        }
                    },
                    { $match: matchBusiness }, // Filter out the categories where no pros under that category
                    {
                        $project: {
                            _id: 0,
                            industry: "$industry.name",
                            industry_id: "$industry._id",
                            category: "$category.name",
                            category_id: "$category._id",
                            subcategory: "$subcategory.name",
                            subcategory_id: "$subcategory._id",
                            total_providers: { $size: "$business" }
                        }
                    },
                ]).exec(cb);
            }
        }, 
        cb
    );
};

function getAllProviders(req, res, next){
    var locIds = [];
    var prolist = [];

    async.waterfall(
        [
            function(cb){
                BusinessNamesModel.aggregate([
                    { $match: { status: true } },
                    { $project: { name: 1, business:1} },
                    {
                        $lookup: {
                            from: "businesses",
                            localField: "_id",
                            foreignField: "name",
                            as: "business",
                        },
                    },
                    { $unwind: "$business"},
                    {
                        $project: {
                            _id: 0,
                            provider_name: "$name",
                            provider_id: "$_id",
                            locations: "$business.locations",
                            //locations: "$locations"
                        }
                    },
                    {$sort: { provider_name: 1 }}
                ]).exec(cb)
            },
            function(results, cb){
                async.eachSeries(results, 
                    function(item, next){
                        locIds = _.map(item.locations, 'location');
                        BusinessLocationsModel.find({_id: locIds}, {is_default:1, is_published:1, city:1, state:1, zip:1, description:1, address:1, address2:1}, function(err, locs){
                            _.forEach(locs, function(obj, key){
                                prolist.push({
                                    provider_name: item.provider_name,
                                    descrption: obj.description,
                                    address: obj.address,
                                    suite: obj.address2,
                                    city: obj.city,
                                    state: obj.state,
                                    zip: obj.zip,
                                    is_default: obj.is_default,
                                    is_published: obj.is_published
                                });
                            });
                            next();
                        });
                    },
                    function(err){
                        cb(err, results);
                    }
                );
            }
        ],
        function(err, result){
            if (err) {
                console.log("Error: Unable to fetch category map: ", err);
                return res
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .json({ status: "error", message: err.message });
            }
            else {
                res.json({
                    data: prolist
                });
            }
        }
    );
};


function processDictionaryWords(result){
    // var regEx = /[\(\)\[\]\*\+\?\-\"_]/g;
    // result = _.map(result, function(item){
    //     return item.name.replace(regEx, '').trim().toLowerCase().split(/[\s&,\/]+/);
    // });
    // return _.flatten(result);

    result = _.map(result, function(item){
        return item.name.trim();
    });
    return result;
}

function getEWODictionary(req, res, next) {
    async.parallel(
        {
            industries: function(cb){
                IndConfigModel.find({name:{$exists:true, $nin:[null, '']}}, {name:1, _id:0}, function(err, result){
                    return cb(null, processDictionaryWords(result));
                });
            },
            categories: function(cb){
                BusinessCategoriesModel.find({name:{$exists:true, $nin:[null, '']}}, {name:1, _id:0}, function(err, result){
                    return cb(null, processDictionaryWords(result));
                });
            },
            subcategories: function(cb){
                BusinessSubCategoriesModel.find({name:{$exists:true, $nin:[null, '']}}, {name:1, _id:0}, function(err, result){
                    return cb(null, processDictionaryWords(result));
                });
            },
            services: function(cb){
                BusinessServicesModel.find({name:{$exists:true, $nin:[null, '']}}, {name:1, _id:0}, function(err, result){
                    return cb(null, processDictionaryWords(result));
                });
            },
            conditionsTreated: function(cb){
                BusinessConditionsTreatedModel.find({name:{$exists:true, $nin:[null, '']}}, {name:1, _id:0}, function(err, result){
                    return cb(null, processDictionaryWords(result));
                });
            }
        },
        function(err, results){
            if (err) {
                console.log("Error: Unable to fetch category map: ", err);
                return res
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .json({ status: "error", message: err.message });
            }
            else {
                results = _.union(results.industries, results.categories, 
                                results.subcategories, results.services, results.conditionsTreated);
                results = _.uniq(results);
                results = _.sortBy(results);
                _.pull(results, '');
                res.json({
                    status:'success', 
                    data: results
                });
            }
        }
    );
};

module.exports = {
	getCategoryMap: getCategoryMap,
    getAllProviders: getAllProviders,
    getEWODictionary: getEWODictionary
}