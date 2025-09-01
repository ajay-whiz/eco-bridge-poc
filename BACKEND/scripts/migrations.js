var async = require("async");
var {BusinessNamesModel, BusinessLocationsModel, BusinessModel} = require("../models/Business");
var {User} = require("../models/User");
var {InsuranceCompany} = require("../models/InsuranceCompany");
var {Zips} = require("../models/Zip");

var states = [{
	"name" : "Alabama",
	"code" : "AL"
}, {
	"name" : "Alaska",
	"code" : "AK"
}, {
	"name" : "Arizona",
	"code" : "AZ"
}, {
	"name" : "Arkansas",
	"code" : "AR"
}, {
	"name" : "California",
	"code" : "CA"
}, {
	"name" : "Colorado",
	"code" : "CO"
}, {
	"name" : "Connecticut",
	"code" : "CT"
}, {
	"name" : "Delaware",
	"code" : "DE"
}, {
	"name" : "District Of Columbia",
	"code" : "DC"
}, {
	"name" : "Florida",
	"code" : "FL"
}, {
	"name" : "Georgia",
	"code" : "GA"
}, {
	"name" : "Hawaii",
	"code" : "HI"
}, {
	"name" : "Idaho",
	"code" : "ID"
}, {
	"name" : "Illinois",
	"code" : "IL"
}, {
	"name" : "Indiana",
	"code" : "IN"
}, {
	"name" : "Iowa",
	"code" : "IA"
}, {
	"name" : "Kansas",
	"code" : "KS"
}, {
	"name" : "Kentucky",
	"code" : "KY"
}, {
	"name" : "Louisiana",
	"code" : "LA"
}, {
	"name" : "Maine",
	"code" : "ME"
}, {
	"name" : "Maryland",
	"code" : "MD"
}, {
	"name" : "Massachusetts",
	"code" : "MA"
}, {
	"name" : "Michigan",
	"code" : "MI"
}, {
	"name" : "Minnesota",
	"code" : "MN"
}, {
	"name" : "Mississippi",
	"code" : "MS"
}, {
	"name" : "Missouri",
	"code" : "MO"
}, {
	"name" : "Montana",
	"code" : "MT"
}, {
	"name" : "Nebraska",
	"code" : "NE"
}, {
	"name" : "Nevada",
	"code" : "NV"
}, {
	"name" : "New Hampshire",
	"code" : "NH"
}, {
	"name" : "New Jersey",
	"code" : "NJ"
}, {
	"name" : "New Mexico",
	"code" : "NM"
}, {
	"name" : "New York",
	"code" : "NY"
}, {
	"name" : "North Carolina",
	"code" : "NC"
}, {
	"name" : "North Dakota",
	"code" : "ND"
}, {
	"name" : "Ohio",
	"code" : "OH"
}, {
	"name" : "Oklahoma",
	"code" : "OK"
}, {
	"name" : "Oregon",
	"code" : "OR"
}, {
	"name" : "Pennsylvania",
	"code" : "PA"
}, {
	"name" : "Rhode Island",
	"code" : "RI"
}, {
	"name" : "South Carolina",
	"code" : "SC"
}, {
	"name" : "South Dakota",
	"code" : "SD"
}, {
	"name" : "Tennessee",
	"code" : "TN"
}, {
	"name" : "Texas",
	"code" : "TX"
}, {
	"name" : "Utah",
	"code" : "UT"
}, {
	"name" : "Vermont",
	"code" : "VT"
}, {
	"name" : "Virginia",
	"code" : "VA"
}, {
	"name" : "Washington",
	"code" : "WA"
}, {
	"name" : "West Virginia",
	"code" : "WV"
}, {
	"name" : "Wisconsin",
	"code" : "WI"
}];

function updateShortNames() {
	async.eachSeries(states, function (state, next) {
		async.waterfall([function (cb) {
			//business location
			BusinessLocationsModel.update({state: state.name, st: {$exists: false}}, {st: state.code}, {multi: true}, function (err, locations) {
				if (err) {
					console.log("locations not updated", err);
				}
				else
					console.log(`Locations for ${state.name} updated`);
				cb();
			});
		}, function (cb) {
			//business name
			BusinessNamesModel.update({locations: {$elemMatch: {state: state.name, st: {$exists: false}}}}, {"locations.$.st": state.code}, {multi: true}, function (err, locations) {
				if (err) {
					console.log("Business name not updated", err);
				}
				else
					console.log(`Business name updated for ${state.name}`);
				cb();
			});
		}], function (err, results) {
			// next
			next();
		});
	}, function (err) {
		// final message
		BusinessLocationsModel.find({}, function (err, locations) {
			if (err) {
				console.log("Location Names not fetched", err);
			}
			else {
				async.each(locations, function (location, next) {
					if (!location.st) {
						return next();
					}
					BusinessLocationsModel.findOneAndUpdate({_id: location._id}, {name: location.city +"-"+ location.st }, function (err, updated) {
						if (err) {
							console.log("Location Names not updated", err);
						}
						next();
					});
				}, function (err) {
					console.log("All locations are updated");
				})
			}
		});
	})
}

function updateRatings() {
	BusinessLocationsModel.update({ratings: {$exists: false}}, {ratings: 0, review_count: 0}, {multi: true}, function (err, businesses) {
		if (err) {
			console.log("Error:", err);
		}
		else
			console.log("Businesses ratings updated successfully");
	});
}

function removeProUserTerm() {
	User.find({role: {$in:['pro-basic', 'pro-premium']}, is_deleted: false, first_name: 'Pro'}, function (err, providers) {
		if (err) {
			console.log("Error:", err);
		}
		else {
			async.eachSeries(providers, function(provider, nextPro){
				async.waterfall([function(cb){
					if(!provider || !provider.business)
						return nextPro();

					BusinessModel.findOne({_id: provider.business}, function(err, business){
						if (err) {
							console.log("Error:", err);
							cb(err);
						}
						else {
							cb(null, business);
						}
					})
				}, function(business, cb){
					if(!business || !business.name)
						return nextPro();

					BusinessNamesModel.findOne({_id: business.name}, function (err, businessName) {
						if (err) {
							console.log("Business name not fetched", err);
							cb(err);
						}
						else {
							cb(null, businessName);
						}
					});
				}], function(error, businessName){
					if (err) {
						console.log("Error:", err);
						nextPro();
					}
					else {
						if(!businessName || !businessName.name)
							return nextPro();
						
						User.update({_id: provider._id},{ first_name: businessName.name, last_name: ""}, function(err, updatedUser){
							if(err){
								console.log("Error: Provider name not updated", err);
							}
							nextPro();
						});
					}

				})
			}, function(err){
				console.log("Pro User term is removed from all provider accounts.");
			});
		}
	});
}

var insuranceData = [
	{state: 'WA', name: "BridgeSpan Health Company"},
	{state: 'WA', name: "Community Health Network of Washington"},
	{state: 'WA', name: "Coordinated Care Corporation"},
	{state: 'WA', name: "Kaiser Foundation Health Plan of the Northwest"},
	{state: 'WA', name: "Kaiser Foundation Health Plan of Washington"},
	{state: 'WA', name: "LifeWise Health Plan of Washington"},
	{state: 'WA', name: "Molina Healthcare of Washington"},
	{state: 'WA', name: "PacificSource Health Plans"},
	{state: 'WA', name: "Premera Blue Cross"},
	{state: 'WA', name: "Regence BlueCross BlueShield of Oregon"},
	{state: 'WA', name: "Regence BlueShield"},
	{state: 'WA', name: "UnitedHealthcare of Oregon"},
	{state: 'WA', name: "Asuris Northwest"},
	{state: 'WA', name: "Health Alliance Northwest"},
	{state: 'WA', name: "Providence Health Plan"},
	{state: 'CA', name: "Anthem Blue Cross of California"},
	{state: 'CA', name: "Blue Shield of California"},
	{state: 'CA', name: "Chinese Community Health Plan"},
	{state: 'CA', name: "Health Net"},
	{state: 'CA', name: "Kaiser Permanente"},
	{state: 'CA', name: "L.A. Care Health Plan"},
	{state: 'CA', name: "Molina Healthcare"},
	{state: 'CA', name: "Oscar Health Plan of California"},
	{state: 'CA', name: "Sharp Health Plan"},
	{state: 'CA', name: "Valley Health Plan"},
	{state: 'CA', name: "Western Health Advantage"},
	{state: 'OR', name: "BridgeSpan"},
	{state: 'OR', name: "Kaiser"},
	{state: 'OR', name: "Moda"},
	{state: 'OR', name: "PacificSource"},
	{state: 'OR', name: "Providence"},
	{state: 'OR', name: "Regence"}
]

function seedInsuranceCompaniesData() {
	InsuranceCompany.find({}, function (err, data) {
		if (err) {
			console.log('Error: Insurace companies couldn\'t be fetched');
		}
		if (data && data.length == 0) {
			InsuranceCompany.insertMany(insuranceData, function (err, companies) {
				if (err) {
					console.log("Insurance companies not imported", err);
				}
				else
					console.log("All insurance companies imported");
			});
		}
	});
}
var zipcodesWALoc = [
	{zip: 98001, lat: 47.3142466, long: -122.2730548},
	{zip: 98002, lat: 47.3020789, long: -122.2160935},
	{zip: 98003, lat: 47.3195234, long: -122.313057},
	{zip: 98004, lat: 47.6175889, long: -122.2030535},
	{zip: 98005, lat: 47.6120868, long: -122.1664396},
	{zip: 98006, lat: 47.5587051, long: -122.1508895},
	{zip: 98007, lat: 47.6184837, long: -122.1432701},
	{zip: 98008, lat: 47.6120739, long: -122.1178322},
	{zip: 98010, lat: 47.3222152, long: -122.0196658},
	{zip: 98011, lat: 47.7509587, long: -122.2031019},
	{zip: 98012, lat: 47.8426694, long: -122.2044646},
	{zip: 98014, lat: 47.6631493, long: -121.9093464},
	{zip: 98019, lat: 47.7358219, long: -121.9513045},
	{zip: 98020, lat: 47.800827, long: -122.3693841},
	{zip: 98021, lat: 47.7919327, long: -122.2142587},
	{zip: 98022, lat: 47.2125401, long: -121.9860953},
	{zip: 98023, lat: 47.3070902, long: -122.360712},
	{zip: 98024, lat: 47.5685147, long: -121.9104471},
	{zip: 98026, lat: 47.8243799, long: -122.3337407},
	{zip: 98027, lat: 47.5238836, long: -122.0481386},
	{zip: 98028, lat: 47.7554918, long: -122.2455168},
	{zip: 98029, lat: 47.5600349, long: -122.0115804},
	{zip: 98030, lat: 47.3708954, long: -122.1942699},
	{zip: 98031, lat: 47.4030047, long: -122.1930521},
	{zip: 98032, lat: 47.3812595, long: -122.2678803},
	{zip: 98033, lat: 47.6786194, long: -122.1901377},
	{zip: 98034, lat: 47.7174892, long: -122.198448},
	{zip: 98036, lat: 47.8121363, long: -122.2851918},
	{zip: 98037, lat: 47.8390399, long: -122.2868969},
	{zip: 98038, lat: 47.3764776, long: -122.0311182},
	{zip: 98039, lat: 47.6254473, long: -122.2329201},
	{zip: 98040, lat: 47.5652067, long: -122.2275189},
	{zip: 98042, lat: 47.3632836, long: -122.1179414},
	{zip: 98043, lat: 47.7933948, long: -122.3037857},
	{zip: 98045, lat: 47.4764593, long: -121.7607255},
	{zip: 98047, lat: 47.2653621, long: -122.2452946},
	{zip: 98050, lat: 47.5446308, long: -121.9364748},
	{zip: 98051, lat: 47.3530659, long: -121.9305191},
	{zip: 98052, lat: 47.6759461, long: -122.119613},
	{zip: 98053, lat: 47.6758819, long: -122.0267371},
	{zip: 98055, lat: 47.447714, long: -122.2006994},
	{zip: 98056, lat: 47.50655, long: -122.1836949},
	{zip: 98057, lat: 47.4818454, long: -122.2141864},
	{zip: 98058, lat: 47.4472202, long: -122.14892},
	{zip: 98059, lat: 47.4957556, long: -122.1401755},
	{zip: 98065, lat: 47.5332875, long: -121.8550657},
	{zip: 98068, lat: 47.4171093, long: -121.4315592},
	{zip: 98070, lat: 47.4220327, long: -122.4668061},
	{zip: 98072, lat: 47.7571573, long: -122.1365917},
	{zip: 98074, lat: 47.6240741, long: -122.0414209},
	{zip: 98075, lat: 47.5867611, long: -122.0237245},
	{zip: 98077, lat: 47.7490592, long: -122.0621722},
	{zip: 98087, lat: 47.8620761, long: -122.2712111},
	{zip: 98092, lat: 47.2954177, long: -122.1738999},
	{zip: 98101, lat: 47.611421, long: -122.3332996},
	{zip: 98102, lat: 47.6303566, long: -122.3229519},
	{zip: 98103, lat: 47.6731747, long: -122.34434},
	{zip: 98104, lat: 47.602897, long: -122.3269012},
	{zip: 98105, lat: 47.6632128, long: -122.3042915},
	{zip: 98106, lat: 47.5338931, long: -122.3560333},
	{zip: 98107, lat: 47.6696792, long: -122.3773395},
	{zip: 98108, lat: 47.5469053, long: -122.307582},
	{zip: 98109, lat: 47.6310509, long: -122.3476298},
	{zip: 98110, lat: 47.6433861, long: -122.5329212},
	{zip: 98112, lat: 47.6293084, long: -122.2992055},
	{zip: 98115, lat: 47.6849595, long: -122.2992557},
	{zip: 98116, lat: 47.5739526, long: -122.3943666},
	{zip: 98117, lat: 47.6868816, long: -122.378841},
	{zip: 98118, lat: 47.539973, long: -122.2763214},
	{zip: 98119, lat: 47.6378542, long: -122.3660364},
	{zip: 98121, lat: 47.6154556, long: -122.3470805},
	{zip: 98122, lat: 47.6111728, long: -122.3082421},
	{zip: 98125, lat: 47.71689, long: -122.3035006},
	{zip: 98126, lat: 47.5459157, long: -122.3748346},
	{zip: 98133, lat: 47.7367894, long: -122.3446233},
	{zip: 98134, lat: 47.5844667, long: -122.328452},
	{zip: 98136, lat: 47.5399528, long: -122.3887135},
	{zip: 98144, lat: 47.5852249, long: -122.3022123},
	{zip: 98146, lat: 47.5004673, long: -122.3549155},
	{zip: 98148, lat: 47.4473151, long: -122.3294323},
	{zip: 98154, lat: 47.6062106, long: -122.3337924},
	{zip: 98155, lat: 47.7564554, long: -122.3043899},
	{zip: 98158, lat: 47.4511034, long: -122.3006853},
	{zip: 98164, lat: 47.6059615, long: -122.3320293},
	{zip: 98166, lat: 47.458347, long: -122.3493328},
	{zip: 98168, lat: 47.4880696, long: -122.3034504},
	{zip: 98174, lat: 47.604569, long: -122.3353595},
	{zip: 98177, lat: 47.7446648, long: -122.369951},
	{zip: 98178, lat: 47.4970401, long: -122.2483405},
	{zip: 98188, lat: 47.4506943, long: -122.2812973},
	{zip: 98195, lat: 47.6496988, long: -122.3097533},
	{zip: 98198, lat: 47.3960225, long: -122.3097472},
	{zip: 98199, lat: 47.6485393, long: -122.3970407},
	{zip: 98201, lat: 47.9884914, long: -122.2022196},
	{zip: 98203, lat: 47.9425995, long: -122.2263571},
	{zip: 98204, lat: 47.8993378, long: -122.2491908},
	{zip: 98205, lat: 47.982065, long: -122.107561},
	{zip: 98207, lat: 47.9925716, long: -122.2188103},
	{zip: 98208, lat: 47.8933382, long: -122.1969891},
	{zip: 98220, lat: 48.6892378, long: -122.1991543},
	{zip: 98221, lat: 48.4913783, long: -122.6318276},
	{zip: 98222, lat: 48.5639963, long: -122.8089031},
	{zip: 98223, lat: 48.1801284, long: -122.1155676},
	{zip: 98224, lat: 47.7302962, long: -121.4851546},
	{zip: 98225, lat: 48.7481787, long: -122.4902575},
	{zip: 98226, lat: 48.7920199, long: -122.4623525},
	{zip: 98229, lat: 48.7304919, long: -122.4213858},
	{zip: 98230, lat: 48.9552551, long: -122.7390297},
	{zip: 98232, lat: 48.5601908, long: -122.4201565},
	{zip: 98233, lat: 48.4803822, long: -122.3350655},
	{zip: 98235, lat: 48.4644811, long: -122.2331613},
	{zip: 98236, lat: 47.959632, long: -122.400116},
	{zip: 98237, lat: 48.5339316, long: -121.7823482},
	{zip: 98238, lat: 48.3399772, long: -122.3443689},
	{zip: 98239, lat: 48.1958153, long: -122.6586406},
	{zip: 98240, lat: 48.9444946, long: -122.6305674},
	{zip: 98241, lat: 48.2587576, long: -121.5751953},
	{zip: 98243, lat: 48.6242683, long: -123.0071555},
	{zip: 98244, lat: 48.8372007, long: -122.1211555},
	{zip: 98245, lat: 48.6818241, long: -122.906955},
	{zip: 98247, lat: 48.9090205, long: -122.3399524},
	{zip: 98248, lat: 48.8629567, long: -122.6047991},
	{zip: 98249, lat: 48.0174429, long: -122.5392237},
	{zip: 98250, lat: 48.5410918, long: -123.0622091},
	{zip: 98251, lat: 47.8523098, long: -121.672833},
	{zip: 98252, lat: 48.0822868, long: -121.9523763},
	{zip: 98253, lat: 48.0836276, long: -122.5779021},
	{zip: 98255, lat: 48.5226393, long: -121.98945},
	{zip: 98256, lat: 47.8186212, long: -121.538116},
	{zip: 98257, lat: 48.393217, long: -122.512743},
	{zip: 98258, lat: 48.0179082, long: -122.0806966},
	{zip: 98260, lat: 48.0330037, long: -122.4456034},
	{zip: 98261, lat: 48.4943619, long: -122.8872366},
	{zip: 98262, lat: 48.7080414, long: -122.6791402},
	{zip: 98263, lat: 48.5237217, long: -122.0653204},
	{zip: 98264, lat: 48.9420819, long: -122.4582901},
	{zip: 98266, lat: 48.9441735, long: -122.1396632},
	{zip: 98267, lat: 48.5322784, long: -121.411335},
	{zip: 98270, lat: 48.0615874, long: -122.1483385},
	{zip: 98271, lat: 48.1025918, long: -122.2055581},
	{zip: 98272, lat: 47.8570112, long: -121.9613017},
	{zip: 98273, lat: 48.4274995, long: -122.3265441},
	{zip: 98274, lat: 48.3955251, long: -122.2879661},
	{zip: 98275, lat: 47.9076034, long: -122.3043054},
	{zip: 98276, lat: 48.9265111, long: -122.3259954},
	{zip: 98277, lat: 48.3022886, long: -122.6494933},
	{zip: 98278, lat: 48.3415101, long: -122.6734038},
	{zip: 98279, lat: 48.6401973, long: -122.8164257},
	{zip: 98280, lat: 48.6067459, long: -122.9155962},
	{zip: 98281, lat: 48.9888636, long: -123.0553268},
	{zip: 98282, lat: 48.1863631, long: -122.4782565},
	{zip: 98283, lat: 48.6038943, long: -121.3904053},
	{zip: 98284, lat: 48.5350677, long: -122.2246394},
	{zip: 98286, lat: 48.5765915, long: -122.9625407},
	{zip: 98288, lat: 47.6924596, long: -121.3030979},
	{zip: 98290, lat: 47.9349975, long: -122.0453552},
	{zip: 98292, lat: 48.2126368, long: -122.3194143},
	{zip: 98294, lat: 47.8681593, long: -121.7943796},
	{zip: 98295, lat: 48.9872097, long: -122.2534488},
	{zip: 98296, lat: 47.8461541, long: -122.1250659},
	{zip: 98297, lat: 48.7004146, long: -123.0305905},
	{zip: 98303, lat: 47.1602253, long: -122.6947944},
	{zip: 98304, lat: 46.772419, long: -121.9709754},
	{zip: 98305, lat: 48.0583841, long: -124.3582874},
	{zip: 98310, lat: 47.5901284, long: -122.6244952},
	{zip: 98311, lat: 47.6295613, long: -122.6353236},
	{zip: 98312, lat: 47.5797787, long: -122.704313},
	{zip: 98314, lat: 47.5612833, long: -122.6405016},
	{zip: 98315, lat: 47.7028192, long: -122.7150031},
	{zip: 98320, lat: 47.6830599, long: -122.9333415},
	{zip: 98321, lat: 47.1563194, long: -122.0778112},
	{zip: 98323, lat: 47.0687407, long: -122.0273209},
	{zip: 98325, lat: 47.987632, long: -122.7797187},
	{zip: 98326, lat: 48.2320461, long: -124.303507},
	{zip: 98327, lat: 47.098098, long: -122.6549052},
	{zip: 98328, lat: 46.8990941, long: -122.3038536},
	{zip: 98329, lat: 47.3774708, long: -122.707355},
	{zip: 98330, lat: 46.7629177, long: -122.168398},
	{zip: 98331, lat: 47.9056738, long: -124.3394738},
	{zip: 98332, lat: 47.3648194, long: -122.5995534},
	{zip: 98333, lat: 47.2470757, long: -122.6250669},
	{zip: 98335, lat: 47.3004555, long: -122.6084197},
	{zip: 98336, lat: 46.5345717, long: -122.1298819},
	{zip: 98337, lat: 47.5694867, long: -122.6359317},
	{zip: 98338, lat: 47.0369541, long: -122.2950704},
	{zip: 98339, lat: 48.0332915, long: -122.7661589},
	{zip: 98340, lat: 47.9063264, long: -122.5695272},
	{zip: 98342, lat: 47.7514656, long: -122.5261133},
	{zip: 98345, lat: 47.7021515, long: -122.6261807},
	{zip: 98346, lat: 47.8078807, long: -122.5236666},
	{zip: 98349, lat: 47.2613518, long: -122.7818903},
	{zip: 98350, lat: 47.902004, long: -124.622067},
	{zip: 98351, lat: 47.200581, long: -122.7669588},
	{zip: 98353, lat: 47.5402377, long: -122.4908902},
	{zip: 98354, lat: 47.2508224, long: -122.3106711},
	{zip: 98355, lat: 46.7215377, long: -122.1604254},
	{zip: 98356, lat: 46.5599249, long: -122.2910929},
	{zip: 98357, lat: 48.3595441, long: -124.6247112},
	{zip: 98358, lat: 48.0481467, long: -122.6935681},
	{zip: 98359, lat: 47.4279924, long: -122.5767287},
	{zip: 98360, lat: 47.0946124, long: -122.1971512},
	{zip: 98361, lat: 46.6287887, long: -121.6519571},
	{zip: 98362, lat: 48.0986936, long: -123.3845008},
	{zip: 98363, lat: 48.1161147, long: -123.5475371},
	{zip: 98364, lat: 47.8522695, long: -122.5863738},
	{zip: 98365, lat: 47.912638, long: -122.6878702},
	{zip: 98366, lat: 47.5298368, long: -122.5991759},
	{zip: 98367, lat: 47.4700445, long: -122.6474532},
	{zip: 98368, lat: 48.1008622, long: -122.8010485},
	{zip: 98370, lat: 47.7443557, long: -122.6330447},
	{zip: 98371, lat: 47.1931243, long: -122.3188252},
	{zip: 98372, lat: 47.2004303, long: -122.2724447},
	{zip: 98373, lat: 47.1482252, long: -122.3231816},
	{zip: 98374, lat: 47.1336244, long: -122.2682089},
	{zip: 98375, lat: 47.1022787, long: -122.3176477},
	{zip: 98376, lat: 47.8321257, long: -122.8579843},
	{zip: 98377, lat: 46.5231964, long: -121.9314265},
	{zip: 98380, lat: 47.5999152, long: -122.8699339},
	{zip: 98381, lat: 48.2723348, long: -124.3534938},
	{zip: 98382, lat: 48.0861084, long: -123.1165137},
	{zip: 98383, lat: 47.6633883, long: -122.6961303},
	{zip: 98385, lat: 47.1378242, long: -122.0940016},
	{zip: 98387, lat: 47.0748828, long: -122.3878926},
	{zip: 98388, lat: 47.1776314, long: -122.6106626},
	{zip: 98390, lat: 47.2009314, long: -122.2285035},
	{zip: 98391, lat: 47.1821322, long: -122.1684525},
	{zip: 98392, lat: 47.7331953, long: -122.5601929},
	{zip: 98394, lat: 47.3211394, long: -122.7772146},
	{zip: 98396, lat: 47.103779, long: -122.049559},
	{zip: 98402, lat: 47.2537612, long: -122.4426287},
	{zip: 98403, lat: 47.2644449, long: -122.4593321},
	{zip: 98404, lat: 47.2093252, long: -122.4136238},
	{zip: 98405, lat: 47.2478762, long: -122.4662003},
	{zip: 98406, lat: 47.2623867, long: -122.5037205},
	{zip: 98407, lat: 47.2828826, long: -122.506926},
	{zip: 98408, lat: 47.1986998, long: -122.4450929},
	{zip: 98409, lat: 47.2083507, long: -122.4839796},
	{zip: 98416, lat: 47.2624462, long: -122.4810666},
	{zip: 98418, lat: 47.2225942, long: -122.4464286},
	{zip: 98421, lat: 47.2481022, long: -122.4232128},
	{zip: 98422, lat: 47.2924441, long: -122.3939672},
	{zip: 98424, lat: 47.2331688, long: -122.3480947},
	{zip: 98430, lat: 47.1170558, long: -122.5683802},
	{zip: 98433, lat: 47.1035908, long: -122.583978},
	{zip: 98438, lat: 47.1289769, long: -122.4910527},
	{zip: 98439, lat: 47.1259317, long: -122.5300853},
	{zip: 98443, lat: 47.2019493, long: -122.3725575},
	{zip: 98444, lat: 47.158665, long: -122.4505175},
	{zip: 98445, lat: 47.1378029, long: -122.4119667},
	{zip: 98446, lat: 47.1310659, long: -122.3752669},
	{zip: 98447, lat: 47.1440866, long: -122.4434272},
	{zip: 98465, lat: 47.2487258, long: -122.5281151},
	{zip: 98466, lat: 47.2277058, long: -122.5358872},
	{zip: 98467, lat: 47.205401, long: -122.5321281},
	{zip: 98498, lat: 47.164868, long: -122.5565747},
	{zip: 98499, lat: 47.1661368, long: -122.5063038},
	{zip: 98501, lat: 47.007064, long: -122.8722602},
	{zip: 98502, lat: 47.0696352, long: -122.9523128},
	{zip: 98503, lat: 47.0244892, long: -122.803307},
	{zip: 98506, lat: 47.0729586, long: -122.867687},
	{zip: 98512, lat: 46.9796249, long: -122.9644418},
	{zip: 98513, lat: 47.0101642, long: -122.7664684},
	{zip: 98516, lat: 47.0845509, long: -122.7805003},
	{zip: 98520, lat: 46.969818, long: -123.8211255},
	{zip: 98524, lat: 47.3775386, long: -122.8405086},
	{zip: 98526, lat: 47.4657657, long: -123.9240115},
	{zip: 98527, lat: 46.6169144, long: -123.9475407},
	{zip: 98528, lat: 47.4361411, long: -122.8692922},
	{zip: 98530, lat: 46.7976534, long: -122.8679861},
	{zip: 98531, lat: 46.7298077, long: -122.9696658},
	{zip: 98532, lat: 46.6271588, long: -122.96281},
	{zip: 98533, lat: 46.5928927, long: -122.5213815},
	{zip: 98535, lat: 47.11116, long: -124.1571719},
	{zip: 98536, lat: 47.1752635, long: -124.1340617},
	{zip: 98537, lat: 46.9255578, long: -123.7427622},
	{zip: 98538, lat: 46.521487, long: -123.1399008},
	{zip: 98541, lat: 47.0259914, long: -123.4009846},
	{zip: 98542, lat: 46.5273402, long: -122.723816},
	{zip: 98544, lat: 46.7411918, long: -123.0277316},
	{zip: 98546, lat: 47.3133277, long: -122.9185723},
	{zip: 98547, lat: 46.7974272, long: -124.084612},
	{zip: 98548, lat: 47.4193644, long: -123.1964865},
	{zip: 98550, lat: 47.0056394, long: -123.9025031},
	{zip: 98552, lat: 47.3165469, long: -123.9183117},
	{zip: 98555, lat: 47.5222311, long: -123.068233},
	{zip: 98557, lat: 47.0545463, long: -123.2742072},
	{zip: 98558, lat: 46.9349892, long: -122.5579944},
	{zip: 98559, lat: 46.9587349, long: -123.3273311},
	{zip: 98560, lat: 47.2681766, long: -123.4319263},
	{zip: 98562, lat: 47.2357738, long: -124.2119996},
	{zip: 98563, lat: 46.9985938, long: -123.6015606},
	{zip: 98564, lat: 46.5168564, long: -122.4876549},
	{zip: 98565, lat: 46.5789952, long: -122.9063385},
	{zip: 98568, lat: 46.8454385, long: -123.2547072},
	{zip: 98569, lat: 46.9820223, long: -124.1534427},
	{zip: 98570, lat: 46.5797299, long: -122.6898741},
	{zip: 98571, lat: 47.2066489, long: -124.196301},
	{zip: 98572, lat: 46.570125, long: -123.3017698},
	{zip: 98575, lat: 47.4488453, long: -123.8271224},
	{zip: 98576, lat: 46.8799765, long: -122.6760825},
	{zip: 98577, lat: 46.6651069, long: -123.7024164},
	{zip: 98579, lat: 46.8218517, long: -123.0499438},
	{zip: 98580, lat: 46.9616469, long: -122.4828765},
	{zip: 98581, lat: 46.374627, long: -123.0449927},
	{zip: 98582, lat: 46.5261376, long: -122.627285},
	{zip: 98583, lat: 47.0013375, long: -123.4846804},
	{zip: 98584, lat: 47.2226624, long: -123.0826599},
	{zip: 98585, lat: 46.545683, long: -122.5415338},
	{zip: 98586, lat: 46.6475806, long: -123.8184393},
	{zip: 98587, lat: 47.3326261, long: -124.2778222},
	{zip: 98588, lat: 47.432262, long: -123.0045548},
	{zip: 98589, lat: 46.858722, long: -122.8540412},
	{zip: 98590, lat: 46.7145287, long: -123.9996394},
	{zip: 98591, lat: 46.4466028, long: -122.8189998},
	{zip: 98592, lat: 47.3382863, long: -123.0794176},
	{zip: 98593, lat: 46.4009847, long: -122.9631494},
	{zip: 98595, lat: 46.8802599, long: -124.1076949},
	{zip: 98596, lat: 46.4984613, long: -122.9320128},
	{zip: 98597, lat: 46.9075771, long: -122.5743331},
	{zip: 98601, lat: 45.922022, long: -122.453152},
	{zip: 98602, lat: 45.8445223, long: -121.282397},
	{zip: 98603, lat: 46.0046427, long: -122.4306819},
	{zip: 98604, lat: 45.7889102, long: -122.5322187},
	{zip: 98605, lat: 45.7326794, long: -121.5397245},
	{zip: 98606, lat: 45.7336772, long: -122.4749662},
	{zip: 98607, lat: 45.6061242, long: -122.4244844},
	{zip: 98610, lat: 45.7507349, long: -121.8436425},
	{zip: 98611, lat: 46.2851039, long: -122.9044306},
	{zip: 98612, lat: 46.1986229, long: -123.363232},
	{zip: 98613, lat: 45.7474022, long: -120.9383481},
	{zip: 98614, lat: 46.2784418, long: -123.9208159},
	{zip: 98616, lat: 46.0861841, long: -122.1989512},
	{zip: 98617, lat: 45.6244212, long: -121.177425},
	{zip: 98619, lat: 45.9991574, long: -121.2881985},
	{zip: 98620, lat: 45.842608, long: -120.8117751},
	{zip: 98621, lat: 46.356851, long: -123.5834822},
	{zip: 98624, lat: 46.30822, long: -124.0161444},
	{zip: 98625, lat: 46.0076039, long: -122.8121732},
	{zip: 98626, lat: 46.1496544, long: -122.8851062},
	{zip: 98628, lat: 45.818482, long: -121.1497995},
	{zip: 98629, lat: 45.8756414, long: -122.6284671},
	{zip: 98631, lat: 46.377454, long: -124.0465313},
	{zip: 98632, lat: 46.1547283, long: -122.9702319},
	{zip: 98635, lat: 45.7217798, long: -121.2394957},
	{zip: 98638, lat: 46.3726408, long: -123.7679538},
	{zip: 98639, lat: 45.640232, long: -121.9754145},
	{zip: 98640, lat: 46.496204, long: -124.0446429},
	{zip: 98641, lat: 46.5466808, long: -124.0299389},
	{zip: 98642, lat: 45.7894702, long: -122.6898577},
	{zip: 98643, lat: 46.3126315, long: -123.6494135},
	{zip: 98644, lat: 46.330127, long: -124.0539526},
	{zip: 98645, lat: 46.3132227, long: -122.7773629},
	{zip: 98647, lat: 46.2982123, long: -123.4335471},
	{zip: 98648, lat: 45.6855881, long: -121.9121985},
	{zip: 98649, lat: 46.3185014, long: -122.6720111},
	{zip: 98650, lat: 45.9818431, long: -121.5189826},
	{zip: 98651, lat: 45.736045, long: -121.5598806},
	{zip: 98660, lat: 45.6410012, long: -122.6809947},
	{zip: 98661, lat: 45.6449788, long: -122.6230845},
	{zip: 98662, lat: 45.6742161, long: -122.5769147},
	{zip: 98663, lat: 45.6518397, long: -122.6617054},
	{zip: 98664, lat: 45.6228492, long: -122.576513},
	{zip: 98665, lat: 45.6827294, long: -122.6596873},
	{zip: 98670, lat: 45.8587602, long: -121.1322344},
	{zip: 98671, lat: 45.5957728, long: -122.3178349},
	{zip: 98672, lat: 45.76081, long: -121.4842111},
	{zip: 98673, lat: 45.6583643, long: -120.987141},
	{zip: 98674, lat: 45.9237086, long: -122.7115746},
	{zip: 98675, lat: 45.8608558, long: -122.4198448},
	{zip: 98682, lat: 45.6666425, long: -122.5233413},
	{zip: 98683, lat: 45.6057111, long: -122.5123266},
	{zip: 98684, lat: 45.6305468, long: -122.5193471},
	{zip: 98685, lat: 45.7117876, long: -122.6851876},
	{zip: 98686, lat: 45.7123058, long: -122.6328761},
	{zip: 98801, lat: 47.4246068, long: -120.3289556},
	{zip: 98802, lat: 47.423873, long: -120.270465},
	{zip: 98811, lat: 47.7315565, long: -120.3659596},
	{zip: 98812, lat: 48.1128026, long: -119.7663294},
	{zip: 98813, lat: 48.0157375, long: -119.6701197},
	{zip: 98814, lat: 48.2347559, long: -120.108866},
	{zip: 98815, lat: 47.5181111, long: -120.4854802},
	{zip: 98816, lat: 47.8579999, long: -120.0447837},
	{zip: 98817, lat: 47.7986477, long: -119.9897797},
	{zip: 98819, lat: 48.5747485, long: -119.7629814},
	{zip: 98821, lat: 47.5456127, long: -120.5627366},
	{zip: 98822, lat: 47.7122972, long: -120.2774786},
	{zip: 98823, lat: 47.3000226, long: -119.5635706},
	{zip: 98824, lat: 47.077563, long: -119.8590186},
	{zip: 98826, lat: 47.6595492, long: -120.6799914},
	{zip: 98827, lat: 48.8558134, long: -119.6664004},
	{zip: 98828, lat: 47.3576982, long: -120.2066935},
	{zip: 98829, lat: 48.2887244, long: -119.7344927},
	{zip: 98830, lat: 47.8438466, long: -119.6113338},
	{zip: 98831, lat: 47.8973263, long: -120.1507057},
	{zip: 98832, lat: 47.3485436, long: -119.0083842},
	{zip: 98833, lat: 48.6402284, long: -120.5030703},
	{zip: 98834, lat: 48.1303457, long: -120.0465287},
	{zip: 98836, lat: 47.4866116, long: -120.4260311},
	{zip: 98837, lat: 47.1361518, long: -119.2962553},
	{zip: 98840, lat: 48.3541846, long: -119.5988872},
	{zip: 98841, lat: 48.4139464, long: -119.4988755},
	{zip: 98843, lat: 47.729434, long: -120.1516261},
	{zip: 98844, lat: 48.9190307, long: -119.3855401},
	{zip: 98845, lat: 47.4008542, long: -119.927109},
	{zip: 98846, lat: 48.049474, long: -119.9224595},
	{zip: 98847, lat: 47.5378049, long: -120.6165061},
	{zip: 98848, lat: 47.2014954, long: -119.8533229},
	{zip: 98849, lat: 48.5121795, long: -119.4786815},
	{zip: 98850, lat: 47.365299, long: -120.1409067},
	{zip: 98851, lat: 47.3837193, long: -119.4752141},
	{zip: 98852, lat: 48.3305993, long: -120.6995186},
	{zip: 98853, lat: 47.4451431, long: -119.2543821},
	{zip: 98855, lat: 48.698397, long: -119.3778223},
	{zip: 98856, lat: 48.3575093, long: -120.1236297},
	{zip: 98857, lat: 46.9756758, long: -119.0526067},
	{zip: 98858, lat: 47.6542244, long: -120.02548},
	{zip: 98859, lat: 48.8043899, long: -118.9281626},
	{zip: 98860, lat: 47.4317958, long: -119.1339335},
	{zip: 98862, lat: 48.4932238, long: -120.2199383},
	{zip: 98901, lat: 46.6061581, long: -120.4730441},
	{zip: 98902, lat: 46.5938373, long: -120.5317859},
	{zip: 98903, lat: 46.556851, long: -120.5754436},
	{zip: 98908, lat: 46.6012691, long: -120.6111068},
	{zip: 98921, lat: 46.4302653, long: -120.3172842},
	{zip: 98922, lat: 47.1929423, long: -120.9269643},
	{zip: 98923, lat: 46.6670982, long: -120.7121914},
	{zip: 98925, lat: 47.2560649, long: -121.2015491},
	{zip: 98926, lat: 47.0040437, long: -120.5286657},
	{zip: 98929, lat: 46.8895468, long: -121.2713814},
	{zip: 98930, lat: 46.2536703, long: -119.9101333},
	{zip: 98932, lat: 46.3480053, long: -120.1846441},
	{zip: 98933, lat: 46.4050822, long: -120.5792104},
	{zip: 98934, lat: 46.9856697, long: -120.4198946},
	{zip: 98935, lat: 46.2139228, long: -119.998609},
	{zip: 98936, lat: 46.5501456, long: -120.3588025},
	{zip: 98937, lat: 46.7380284, long: -120.7672378},
	{zip: 98938, lat: 46.3492636, long: -120.0974251},
	{zip: 98939, lat: 46.5022395, long: -120.468273},
	{zip: 98940, lat: 47.2618614, long: -121.0409837},
	{zip: 98941, lat: 47.2225003, long: -120.9950517},
	{zip: 98942, lat: 46.6806316, long: -120.5442693},
	{zip: 98943, lat: 47.186867, long: -120.951785},
	{zip: 98944, lat: 46.3237012, long: -120.0078732},
	{zip: 98946, lat: 47.0712202, long: -120.6920673},
	{zip: 98947, lat: 46.7025525, long: -120.7509282},
	{zip: 98948, lat: 46.3743515, long: -120.3231698},
	{zip: 98950, lat: 46.8707971, long: -119.9742469},
	{zip: 98951, lat: 46.4438187, long: -120.4491484},
	{zip: 98952, lat: 46.3706273, long: -120.7211892},
	{zip: 98953, lat: 46.4141854, long: -120.2646522},
	{zip: 99001, lat: 47.6476674, long: -117.5858142},
	{zip: 99003, lat: 47.9222642, long: -117.3193198},
	{zip: 99004, lat: 47.5034376, long: -117.5817104},
	{zip: 99005, lat: 47.8313099, long: -117.3727351},
	{zip: 99006, lat: 47.9499482, long: -117.473985},
	{zip: 99008, lat: 47.5117821, long: -117.8822245},
	{zip: 99009, lat: 48.0207218, long: -117.2823148},
	{zip: 99011, lat: 47.6327814, long: -117.6526891},
	{zip: 99012, lat: 47.3857975, long: -117.1863573},
	{zip: 99013, lat: 47.8767322, long: -117.8250544},
	{zip: 99016, lat: 47.6542616, long: -117.1576116},
	{zip: 99017, lat: 47.1912687, long: -117.8862445},
	{zip: 99018, lat: 47.284144, long: -117.1554544},
	{zip: 99019, lat: 47.6621855, long: -117.0889066},
	{zip: 99020, lat: 47.56366, long: -117.4965029},
	{zip: 99021, lat: 47.7938346, long: -117.3213445},
	{zip: 99022, lat: 47.5911395, long: -117.6771703},
	{zip: 99023, lat: 47.5569673, long: -117.1923557},
	{zip: 99025, lat: 47.7325098, long: -117.0715273},
	{zip: 99026, lat: 47.8100932, long: -117.5974044},
	{zip: 99027, lat: 47.7007026, long: -117.1177486},
	{zip: 99029, lat: 47.6884938, long: -117.8417916},
	{zip: 99030, lat: 47.4749665, long: -117.1238999},
	{zip: 99031, lat: 47.4486451, long: -117.3802681},
	{zip: 99032, lat: 47.3083585, long: -117.9966989},
	{zip: 99033, lat: 47.2249769, long: -117.0752904},
	{zip: 99034, lat: 47.8886457, long: -117.7479692},
	{zip: 99036, lat: 47.5351467, long: -117.2618118},
	{zip: 99037, lat: 47.642139, long: -117.198668},
	{zip: 99039, lat: 47.3433155, long: -117.2362559},
	{zip: 99040, lat: 47.8874874, long: -117.9839259},
	{zip: 99101, lat: 48.3384458, long: -117.9156639},
	{zip: 99102, lat: 46.7923006, long: -117.2499004},
	{zip: 99103, lat: 47.7348403, long: -118.9426294},
	{zip: 99105, lat: 46.9075993, long: -118.116387},
	{zip: 99109, lat: 48.2795458, long: -117.7266213},
	{zip: 99110, lat: 48.0021651, long: -117.5727253},
	{zip: 99111, lat: 46.880691, long: -117.3730013},
	{zip: 99113, lat: 46.5844285, long: -117.1492248},
	{zip: 99114, lat: 48.5630356, long: -117.8664326},
	{zip: 99115, lat: 47.6224798, long: -119.3322345},
	{zip: 99116, lat: 47.9794621, long: -118.9673933},
	{zip: 99117, lat: 47.7594531, long: -118.5003056},
	{zip: 99118, lat: 48.9072651, long: -118.6658774},
	{zip: 99119, lat: 48.4632177, long: -117.3204973},
	{zip: 99121, lat: 48.972504, long: -118.5140743},
	{zip: 99122, lat: 47.7120367, long: -118.1732114},
	{zip: 99123, lat: 47.9241858, long: -119.0427899},
	{zip: 99124, lat: 47.999756, long: -118.9528299},
	{zip: 99125, lat: 46.9310305, long: -117.7091452},
	{zip: 99126, lat: 48.719281, long: -117.9873422},
	{zip: 99128, lat: 47.0942825, long: -117.0550308},
	{zip: 99129, lat: 47.9839113, long: -118.2143908},
	{zip: 99130, lat: 47.0029379, long: -117.1556128},
	{zip: 99131, lat: 48.2877142, long: -118.1140726},
	{zip: 99133, lat: 47.9424873, long: -118.9992032},
	{zip: 99134, lat: 47.4651773, long: -118.2739591},
	{zip: 99135, lat: 47.6775502, long: -119.1072745},
	{zip: 99136, lat: 46.6681449, long: -117.9587774},
	{zip: 99137, lat: 48.1513486, long: -118.1374816},
	{zip: 99138, lat: 48.2910626, long: -118.2728128},
	{zip: 99139, lat: 48.7258827, long: -117.4095741},
	{zip: 99140, lat: 48.1087475, long: -118.6998099},
	{zip: 99141, lat: 48.6442281, long: -118.0933011},
	{zip: 99143, lat: 46.7833507, long: -117.8350523},
	{zip: 99144, lat: 47.3611025, long: -118.4955488},
	{zip: 99146, lat: 48.9735382, long: -118.2449096},
	{zip: 99147, lat: 47.8402674, long: -118.4399338},
	{zip: 99148, lat: 48.0828908, long: -117.61772},
	{zip: 99149, lat: 47.2276763, long: -117.472063},
	{zip: 99150, lat: 48.805513, long: -118.6077213},
	{zip: 99151, lat: 48.6643151, long: -118.0650063},
	{zip: 99152, lat: 48.8525058, long: -117.3895542},
	{zip: 99153, lat: 48.8682355, long: -117.3224872},
	{zip: 99154, lat: 47.390456, long: -118.3600533},
	{zip: 99155, lat: 48.1891414, long: -118.957348},
	{zip: 99156, lat: 48.1640168, long: -117.1489519},
	{zip: 99157, lat: 48.9021609, long: -117.8131133},
	{zip: 99158, lat: 47.1321347, long: -117.2446767},
	{zip: 99159, lat: 47.3277212, long: -118.7033668},
	{zip: 99160, lat: 48.8641392, long: -118.2399583},
	{zip: 99161, lat: 46.9082562, long: -117.088301},
	{zip: 99163, lat: 46.7346392, long: -117.1733111},
	{zip: 99164, lat: 46.7308152, long: -117.1520222},
	{zip: 99166, lat: 48.6693658, long: -118.6998791},
	{zip: 99167, lat: 48.4130643, long: -118.1220601},
	{zip: 99169, lat: 47.1244315, long: -118.3939284},
	{zip: 99170, lat: 47.2423679, long: -117.3899843},
	{zip: 99171, lat: 47.0972664, long: -117.619136},
	{zip: 99173, lat: 48.0394313, long: -117.7876752},
	{zip: 99174, lat: 47.0075072, long: -117.356836},
	{zip: 99176, lat: 47.1005271, long: -117.4132742},
	{zip: 99179, lat: 46.5237361, long: -117.0940742},
	{zip: 99180, lat: 48.2884214, long: -117.2884084},
	{zip: 99181, lat: 48.1543862, long: -117.7486642},
	{zip: 99185, lat: 47.7685273, long: -118.7065499},
	{zip: 99201, lat: 47.6625873, long: -117.4377549},
	{zip: 99202, lat: 47.6559361, long: -117.3837668},
	{zip: 99203, lat: 47.6294329, long: -117.4035762},
	{zip: 99204, lat: 47.6473382, long: -117.4286255},
	{zip: 99205, lat: 47.6965826, long: -117.4410338},
	{zip: 99206, lat: 47.650604, long: -117.2569939},
	{zip: 99207, lat: 47.690065, long: -117.3890192},
	{zip: 99208, lat: 47.7372696, long: -117.4326088},
	{zip: 99212, lat: 47.6695115, long: -117.3063229},
	{zip: 99216, lat: 47.6665098, long: -117.2209772},
	{zip: 99217, lat: 47.7095313, long: -117.3397861},
	{zip: 99218, lat: 47.7570053, long: -117.4129356},
	{zip: 99223, lat: 47.6132825, long: -117.3617868},
	{zip: 99224, lat: 47.6279646, long: -117.4870717},
	{zip: 99301, lat: 46.2575692, long: -119.1387987},
	{zip: 99320, lat: 46.2730752, long: -119.4762654},
	{zip: 99321, lat: 46.8421028, long: -119.9293183},
	{zip: 99322, lat: 45.9818867, long: -120.2684981},
	{zip: 99323, lat: 46.2019943, long: -118.9785033},
	{zip: 99324, lat: 46.0447682, long: -118.3841975},
	{zip: 99326, lat: 46.6713955, long: -118.8691076},
	{zip: 99328, lat: 46.3149963, long: -117.966694},
	{zip: 99329, lat: 46.1418705, long: -118.1536142},
	{zip: 99330, lat: 46.4723927, long: -119.0796951},
	{zip: 99333, lat: 46.7354874, long: -118.1421114},
	{zip: 99335, lat: 46.6470351, long: -118.5330176},
	{zip: 99336, lat: 46.2102928, long: -119.1752832},
	{zip: 99337, lat: 46.1780116, long: -119.1181031},
	{zip: 99338, lat: 46.1923572, long: -119.2400847},
	{zip: 99341, lat: 46.944268, long: -118.6290518},
	{zip: 99343, lat: 46.5780673, long: -119.1304162},
	{zip: 99344, lat: 46.8179767, long: -119.1938101},
	{zip: 99345, lat: 45.9112519, long: -119.7164458},
	{zip: 99346, lat: 45.9520867, long: -119.3425892},
	{zip: 99347, lat: 46.474911, long: -117.5904845},
	{zip: 99348, lat: 46.3336989, long: -118.5266588},
	{zip: 99349, lat: 46.726108, long: -119.892251},
	{zip: 99350, lat: 46.2099426, long: -119.7652616},
	{zip: 99352, lat: 46.245302, long: -119.2796246},
	{zip: 99353, lat: 46.2873057, long: -119.3553176},
	{zip: 99354, lat: 46.3014111, long: -119.2859615},
	{zip: 99356, lat: 45.7889576, long: -120.271039},
	{zip: 99357, lat: 46.9069488, long: -119.6418356},
	{zip: 99359, lat: 46.5342758, long: -118.1327109},
	{zip: 99360, lat: 46.0385309, long: -118.6367016},
	{zip: 99361, lat: 46.2398022, long: -118.1466191},
	{zip: 99362, lat: 46.0600765, long: -118.3341596},
	{zip: 99363, lat: 46.0814738, long: -118.9017738},
	{zip: 99371, lat: 46.7760876, long: -118.3200024},
	{zip: 99401, lat: 46.108846, long: -117.201263},
	{zip: 99402, lat: 46.3035104, long: -117.0588073},
	{zip: 99403, lat: 46.4003324, long: -117.0680555}
]

function seedZipLatLong() {
	async.eachSeries(zipcodesWALoc, (zipcodeLoc, next)=>{
		Zips.findOne({zip: zipcodeLoc.zip}, function (err, data) {
			if (err) {
				console.log('Error: Zip code details couldn\'t be fetched');
			}
			if (data && !data.location) {
				Zips.update({zip: zipcodeLoc.zip}, {location: {type: 'Point', coordinates:[zipcodeLoc.long, zipcodeLoc.lat]}}, function (err, zipdetails) {
					if (err) {
						console.log("Zipcode point location update", err);
					}
					else
						console.log("Zipcode location details updated");
					next();
				});
			}
			else
				next();
		});
	}, (err)=>{
		console.log('All zipcodes are updated');
	});
}

module.exports = function () {
	setTimeout(updateShortNames, Math.random()*5000);
	setTimeout(updateRatings, Math.random()*5000);
	setTimeout(removeProUserTerm, Math.random()*5000);
	setTimeout(seedInsuranceCompaniesData, Math.random()*5000);
	// setTimeout(seedZipLatLong, Math.random()*5000);
}