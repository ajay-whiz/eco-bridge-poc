var async = require("async"),
	csv = require("fast-csv"),
	fs = require("fs"),
    _ = require("lodash"),
	csvStream = csv.parse({
		headers: true
	});
var {Zips} = require("../models/Zip");

var importZipcodes = function(cb) {
	var csvData = [];
	fs.createReadStream("data/zip_code_new.csv")
		.pipe(csvStream)
		.on("error", function(error){
			// console.error(error);
		})
		.on("data", function(data){
			csvData.push(data)
		})
		.on("end", function(){
			if (csvData.length) {
				processZipcodes(csvData, cb);
			}
			else {
				console.log("--- No data to import ---");
                cb();
			}
		});
}

var processZipcodes = function(zipcodeList, cb) {
    var trendings = ["New York", "Chicago", "San Francisco", "Los Angeles", "Washington", "Seattle", "Miami"];
    var collectionCount = 0, insertedCount = 0;
    // await Zips.deleteMany({});
    var area_land, area_water, population;
	async.eachSeries(zipcodeList, 
        function (zipInfo, next) {
            collectionCount++;
            area_land = _.parseInt(zipInfo.area_land);
            area_water = _.parseInt(zipInfo.area_water);
            population = _.parseInt(zipInfo.population_count);
            var zipData = { 
                country: zipInfo.country,
                state: zipInfo.state_name,
                st: zipInfo.state,
                trending: trendings.indexOf(zipInfo.primary_city) > -1,
                city: zipInfo.primary_city,
                zip: parseInt(zipInfo.zip).toString(),
                location: {type: 'Point', coordinates:[zipInfo.approximate_longitude, zipInfo.approximate_latitude]},
                area_land: (_.isNumber(area_land) && !_.isNaN(area_land)) ? area_land : null,
                area_water: (_.isNumber(area_water) && !_.isNaN(area_water)) ? area_water : null,
                population: (_.isNumber(population) && !_.isNaN(population)) ? population : null,
                status: true
            };
            Zips.findOneAndUpdate(
                {city: zipData.city, zip: zipData.zip}, 
                zipData,
                { upsert: true },
                function (err, data) {
                    if (err) {
                        console.log(err);
                        return;
                    }
                    insertedCount++;
                    next();
                }
            );
        }, 
        function (err) {
            if (err) {
                console.log("Some error occurred", err);
                return cb(err, "Some error occurred");
            }
            console.log("Collection Count: ", collectionCount);
            console.log("Import Count    : ", insertedCount);
            cb(null, "Zipcode metadata imported successfully");
	    }
    );
}

module.exports = {
    importZipcodes: importZipcodes
}