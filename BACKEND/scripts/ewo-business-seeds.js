var async = require("async"),
	csv = require("fast-csv"),
	fs = require("fs"),
	_ = require("lodash"),
	moment = require("moment");

var {IndConfigModel} = require("../models/Industry");

const commonConfig = require('../config/common');
const Pro = require('../controllers/users').Provider;
const api = require('../controllers/users').api;

var importBusinessMetaData = function (cb) {
	console.log("Start");
	var csvData = [];
	var csvStream = csv.parse({
		headers: true,
		trim: true
	});
	fs.createReadStream('data/ewo_business_metadata.csv')
		.pipe(csvStream)
		.on("error", function(error){
			console.error(error);
		})
		.on("data", function(data){
			csvData.push(data)
		})
		.on("end", function(){
			if (csvData.length) {
				processBusinessesMetaData(csvData, cb);
			}
			else {
                console.log("No data found");
				cb();
			}
		});

}

function processBusinessesMetaData(businessesData, cb) {
	async.eachOfSeries(businessesData, 
		function (business, index, next) {
        	var regEx;
			async.waterfall(
				[
					function(cb){
						api.addIndustry(business.industry, cb);
					},
					function(industry, cb){
						if(!industry){
							console.log("--- Industry Not Fount ---");
							next("ADD_INDUSTRY_ERROR");
						}
						else {
							api.addCategory(business.category, industry._id, cb);
						}
					},
					function(category, cb){
						if(!category){
							console.log("--- Category Not Fount ---");
							next("ADD_CATEGORY_ERROR");
						}
						api.addSubCategory(business.subcategory, category._id, function(err, subcategory){
							cb(err, category, subcategory);
						});
					},
					function(category, subcategory, cb) {
						var services = business.services.split(/[\n]/).map((service) => service.trim()).filter((service) => service != '');
						async.each(services, 
							function(service, next){
								api.addService(service, category._id, subcategory && subcategory._id, next);
							}, 
							function(err){
								cb(err, category, subcategory);
							}
						);
					},
					function(category, subcategory, cb) {
						var conditions_treated = business.conditions_treated.split(/[\n]/).map((ct) => ct.trim()).filter((ct) => ct != '');
						async.each(conditions_treated, 
							function(ct, next){
								api.addConditionTreated(ct, category._id, subcategory && subcategory._id, next);
							}, 
							cb
						);
					}
				], 
				next
			);
		}, 
		function (err) {
			if (err) {
				console.log("Error - Import EWO Metadata", err);
				return cb(err, "Some error occurred");
			}
			cb(null, "EWO business metadata imported successfully");
		}
	);
}

module.exports = {
    importBusinessMetaData: importBusinessMetaData
}