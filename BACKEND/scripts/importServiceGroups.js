var async = require("async"),
	csv = require("fast-csv"),
	fs = require("fs"),
	_ = require("lodash"),
	moment = require("moment"),
	mongoose = require('mongoose');

const commonConfig = require('../config/common');
const api = require('../controllers/users').api;

var importServiceGroups = function (req, res) {
	console.log("--- Start importing service groups ---");
	var skip = req.body.skip ? parseInt(req.body.skip) : 0;
	var csvData = [];
	var csvStream = csv.parse({
		headers: true,
		trim: true,
		skipRows: skip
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
		.on("end", function(){
			console.log(csvData);
			if (csvData.length) {
				processServiceGroups(csvData, function (err, message) {
					res.json({message: message});
				});
			}
			else {
				res.json({message: message});
			}
		});

}

function processServiceGroups(serviceGroups, cb) {
    var counter = 0;
	async.eachOfSeries(serviceGroups, 
        function (data, index, next) {
            if(data.industry.trim() === '' || data.service_group.trim() === '') {
                next();
            }
            else {
                async.waterfall(
                    [
                        function(cb){
                            api.addIndustry(data.industry, cb);
                        },
                        function(industry, cb){
                            if(!industry){
                                console.log("--- Industry Not Fount ---");
                                next("ADD_INDUSTRY_ERROR");
                            }
                            else {
                                api.addServiceGroup(data.service_group, industry._id, cb);
                            }
                        },
                        function(serviceGroup, cb) {
                            var services = data.services.split(/[\n]/).map((service) => service.trim()).filter((service) => service != '');
                            api.mapServiceToServiceGroup(services, serviceGroup._id, cb);
                            // async.eachSeries(services, 
                            //     function(service, next){
                            //         console.log(">>>>> ", counter++, serviceGroup.name, serviceGroup._id, service);
                            //         //next();
                            //         api.mapServiceToServiceGroup(service, serviceGroup._id, next);
                            //     }, 
                            //     cb
                            // );
                        },
                    ], 
                    next
                );
            }
        }, 
        function (err) {
            if (err) {
                console.log("Some error occurred", err);
                return cb(err, "Some error occurred");
            }
            console.log("--- All service group data are imported successfully ---");
            cb(null, "All service group data are imported successfully");
        }
    )
}

module.exports = function (app) {
	app.post("/import-service-groups", importServiceGroups);
	return app;
};