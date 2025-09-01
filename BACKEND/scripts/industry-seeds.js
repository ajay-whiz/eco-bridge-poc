var async = require("async"),
	csv = require("fast-csv"),
	fs = require("fs"),
    _ = require("lodash"),
	csvStream = csv.parse({
		headers: true
	});
var {IndConfigModel} = require("../models/Industry");

var importIndustries = function() {
	console.log("Start importing Industry seeds.....");
	var csvData = [];
	fs.createReadStream("data/industries.csv")
		.pipe(csvStream)
		.on("error", function(error){
			console.error(error);
		})
		.on("data", function(data){
			csvData.push(data)
		})
		.on("end", function(){
			if (csvData.length) {
				processIndustries(csvData, function (err, message) {
                    if(err) {
                        console.log("---------- Failed to import industries data ----------");
					    console.log(err);
                    }
                    else {
                        console.log(" ----- IMPORT INDUSTRY SEEDS SUCCESSFULLY -----");
                    }
				});
			}
			else {
				console.log("No data to import.");
			}
		});
}

async function processIndustries(industryList, cb) {
    async.waterfall(
        [
            function(cb){
                IndConfigModel.find({}, {name:1}, cb);
            },
            function(industries, cb){
                var index, regEx;
                async.eachSeries(
                    industryList,
                    function(industry, next){
                        index = _.findIndex(industries, function(item) { 
                            regEx = new RegExp("^\\s?" + item.name.trim() + "\\s?$", "i");
                            return regEx.test(industry.name);
                        });
                        if(index > -1){
                            console.log('The industry "' + industry.name + '" is already exists');
                            next();
                        }
                        else{
                            var newIndustry = new IndConfigModel({
                                name: industry.name,
                                status: true
                            });
                            newIndustry.save(next);
                        }
                    },
                    cb
                );
            }
        ],
        cb
    );
}

module.exports = function (app) {
	setTimeout(importIndustries, 1000);
};