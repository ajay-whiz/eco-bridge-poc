var async = require("async"),
	csv = require("fast-csv"),
	fs = require("fs"),
	_ = require("lodash"),
	moment = require("moment"),
	mongoose = require('mongoose');

const commonConfig = require('../config/common');
const Pro = require('../controllers/users').Provider;

var importBusiness = function (req, res) {
	console.log("Start");
	var skip = req.body.skip ? parseInt(req.body.skip) : 0;
	var csvData = [];
	var csvStream = csv.parse({
		headers: true,
		trim: true,
		skipRows: skip
	});
	// fs.createReadStream("BusinessesList.csv") // very old one
	// fs.createReadStream("MentalHealthProProfilesv1.2.csv") // created by Kapil
	fs.createReadStream(`data/${req.body.filename}`)
		.on("error", function(error){
			console.error(error);
			return res.json({message: "Invalid CSV file format", error: error.message});
		})
		.pipe(csvStream)
		.on("data", function(data){
			csvData.push(data)
		})
		.on("end", function(){
			console.log(csvData);
			if (csvData.length) {
				processBusinesses(csvData, function (err, message) {
					res.json({message: message});
				});
			}
			else {
				res.json({message: message});
			}
		});

}

function processBusinesses(businessesData, cb) {
	// var businessIndex = parseInt(new Date().getTime()/100000, 10);
	async.eachOfSeries(businessesData, function (business, index, next) {
		if(business.business_name.trim() === ''){ // Skip business with empty name
			next();
		}
		else {
			business.email = "pro-"+ (index+500+1) +"@yopmail.com";
			business.password = "Pro1234!";
			business.launch_date = moment().set({year:2001, month:2, date:5}); // Mar-05-2001
			console.log("Process business:", business);
			Pro.importProAccount(business, function (err, resp) {
				if (err) {
					console.log("Error: ", err);
				}
				console.log("New business:", resp.user);
				next();
			});
		}
	}, function (err) {
		if (err) {
			console.log("Some error occurred", err);
			return cb(err, "Some error occurred");
		}
		console.log("--- All providers data are imported successfully ---");
		cb(null, "All providers data are imported successfully");
	})
}

var deleteProAccounts = function (req, res) {
	console.log("---------- Start Deleting ----------");
	var skip = req.body.skip ? parseInt(req.body.skip) : 0;
	var csvData = [];
	var csvStream = csv.parse({
		headers: true,
		trim: true
	});
	fs.createReadStream(`data/${req.body.filename}`)
		.on("error", function(error){
			console.error(error);
			return res.json({message: "Invalid CSV file format", error: error.message});
		})
		.pipe(csvStream)
		.on("data", function(data){
			csvData.push(data)
		})
		.on("close", function(){
			console.log("-closed-");
		})
		.on("end", function(){
			var businessNames = [];
			if (csvData.length) {
				_.forEach(csvData, function(data, index) {
					// Create array of regex for searching business name with or without trailing spaces
					if(index >= skip) {
						businessNames.push( new RegExp("^\\s?" + data.business_name.trim() + "\\s?$", "i") );
					}
				});
				Pro.deleteProAccounts(businessNames, function (err, result) {
					if(err){
						console.log("Delete failed: ", err);
						res.json(err);
					}
					else{
						console.log("---------- End Deleting ----------");
						res.json(result);
					}
				});
			}
			else {
				res.json({message: "No data found in the csv file"});
			}
		});
}

module.exports = function (app) {
	app.post("/importBusiness", importBusiness);
	app.post("/deleteProviders", deleteProAccounts);
	return app;
};