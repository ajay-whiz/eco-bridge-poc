const async = require('async');
var formidable = require('formidable');
const commonConfig = require('../config/common');
const {CampaignModel, CampaignStatsModel} = require('../models/Campaign.js');
const {Gallery} = require('../models/Gallery.js');
var dummyCampaign = { 
	status: 1,
	prem: false,
	name: "Simulated Gallery Campaign",
	clks: 50,
	views: 200,
	contents: [],
	st_dt: new Date().toISOString(),
	end_dt: new Date()
}
function listCampaigns(req, res, next) {
	if (["all", "active"].indexOf(req.params.fltr) == -1) {
		return res.status(HttpStatus.BAD_REQUEST).json({"status" :"error" ,"message": "Bad request"});
	}
	var condition = {}, statsProject = "-cmpn", activeOnly = (req.params.fltr && req.params.fltr == "active")? true: false;
	if (activeOnly) {
		// condition.status = 1;
		condition['$or'] = [{status: 1}, {st_dt:{$lte: new Date()}, end_dt: {$gt: new Date()}}];
		statsProject += " -_id -cmp_on -last_act -actvts"
	}
	async.waterfall([function (cb) {
		CampaignModel.find(condition).populate({path: "stats", select: statsProject}).populate({path: "contents.content", select: 'title link picture'}).lean().exec(function (err, results) {
			if(err){
				console.log("List Campaign API Error:", err);
				return res.status(HttpStatus.NO_CONTENT).json({"status" :"error" ,"message": "No Campaign found"});
			}
			cb(null, results);
		});
	}, function (campaigns, cb) {
		if (activeOnly && (!campaigns || campaigns.length < 5)) {
			Gallery.find({is_deleted: false}, {image_id: 1, title: 1, picture: 1}).limit(20).sort({seq: -1}).populate({path: "image_id", select: 'title picture'}).exec(function (err, galleries) {
				if(err){
					console.log("List Campaign API Error:", err);
					return res.status(HttpStatus.NO_CONTENT).json({"status" :"error" ,"message": "No Campaign found"});
				}
				cb(null, campaigns, galleries);
			});
		}
		else {
			cb(null, campaigns, null);
		}
	}, function (campaigns, galleries, cb) {
		if (galleries && galleries.length) {
			var simulatedCampaigns = [], uniq = [];
			var end_dt = new Date().setDate(new Date().getDate()+1);
			async.eachSeries(galleries, function (gallery, nextGal) {
				if (gallery && gallery._id &&gallery.image_id && uniq.indexOf(gallery._id) == -1 ) {
					var contents = [];
					contents.push({content: gallery.image_id, url: "/image-gallery/"+ gallery.image_id._id});
					var endDate = new Date(end_dt).toISOString();
					var cmp = Object.assign({}, dummyCampaign, {_id: gallery._id, contents: contents, end_dt: endDate});
					simulatedCampaigns.push(cmp);
					uniq.push(gallery._id);
				}
				nextGal();
			}, function (err) {
				cb(null, campaigns, simulatedCampaigns);
			});
		}
		else
			cb(null, campaigns, null);
	}], function (err, data, simulated) {
		res.json({status :"success", data, simulated, paths:{
			picture_url: process.env.IMAGE_URL,
			picture_thumb_url: process.env.AWS_IMAGE_URL_375,
			picture_1500_url: process.env.AWS_IMAGE_URL_1500,
			picture_458_url: process.env.AWS_IMAGE_URL_458,
			picture_800_url: process.env.AWS_IMAGE_URL_800
		}});
	})
}

function addCampaignProcess(req, res, reqData) {
	var userId = (req.user && req.user._id)? req.user._id: "5ec29f77c94c832836b2e132";
	if (reqData && !reqData.contents || reqData.contents.length == 0 ) {
		return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Contents/Image details are missing."});
	}
	if (reqData && !reqData.created_by) {
		reqData.created_by = userId;
	}
	if (reqData && reqData.st_dt) {
		if (reqData.st_dt == "auto") {
			reqData.st_dt = new Date();
		}
		if (new Date(reqData.st_dt) < new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) {
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Not a valid start date"});
		}
	}
	if (reqData && reqData.end_dt) {
		if (reqData.end_dt == "auto") {
			var stDt = new Date(reqData.st_dt);
			reqData.end_dt = new Date().setDate(stDt.getDate() + 10); 
		}
		if (new Date(reqData.end_dt) < new Date()) {
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Not a valid end date"});
		}
	}
	if (reqData.targets && reqData.targets.zips) {
		reqData.targets.zips = reqData.targets.zips.split(",").map(function (z) {
			return z.trim();
		})
	}
	async.waterfall([function (cb) {
		// check for already with same name
		CampaignModel.findOne({name: reqData.name, created_by: userId, status: {$in: [0, 1, 2]}}, function (err, campaign) {
			if(err){
				console.log("Fetch Campaign Access Error:", err);
			}
			if (campaign && campaign._id) {
				return cb("You already have campaign with same name.");
			}
			cb(err);
		})
	}, function (cb) {
		reqData.contents = reqData.contents.map(function (c) {
			c.url = "/image-gallery/" + c.content;
			return c;
		})
		var campaign = new CampaignModel(reqData);
		campaign.save(function (err, cmpn) {
			if(err){
				console.log("Create Campaign API Error:", err);
				return cb("Error while creating Campaign");
			}
			cb(null, cmpn)
		})
	}, function (cmpn, cb) {
		var campaignStats = new CampaignStatsModel({cmpn: cmpn._id});
		campaignStats.save(function (err, cmpnStats) {
			if(err){
				console.log("Create Campaign API Error:", err);
				// Just try to rollback
				CampaignModel.remove({_id: cmpn._id});
				return cb("Error while setting up Campaign");
			}
			cb(null, cmpn, cmpnStats)
		});
	}, function (cmpn, stats, cb) {
		CampaignModel.findOneAndUpdate({_id: cmpn._id}, {stats: stats._id}, {new: true}, function (err, cmpn) {
			if(err){
				console.log("Create Campaign API Error:", err);
				return cb("Error while creating Campaign");
			}
			cb(null, cmpn)
		});
	}], function (err, cmpn) {
		if(err)
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": err});
		res.json({status :"success", data: cmpn });
	});
}

function createCampaign(req, res, next) {
	var reqData = req.body, userId = "5ec29f77c94c832836b2e132"; //req.user._id;
	addCampaignProcess(req, res, reqData);
}

function addCampaign(req, res, next) {
	var reqData = req.body, userId = "5ec29f77c94c832836b2e132"; //req.user._id;
    var form = new formidable.IncomingForm(); 
    form.parse(req, function(err, fields, files) {
    	// console.log("addCampaign fields", fields);
    	var stDate = fields.st_dt.split("-");
    	var endDate = fields.end_dt.split("-");
    	addCampaignProcess(req, res, {
    		name: fields.name,
    		business: fields.business,
    		clks: fields.clks,
    		views: fields.views,
    		ctgry: fields.ctgry,
    		st_dt: new Date(stDate[2], stDate[1]-1, stDate[0]),
    		end_dt: new Date(endDate[2], endDate[1]-1, endDate[0]),
    		contents: [{content: fields.images}],
    		targets: {
    			age_range: fields.age,
    			zips: fields.zips,
    			gender: fields.gender
    		}
    	});
    });
}

function updateCampaign(req, res, next) {
	var reqData = req.body, campaignId = req.params.id;

	if (reqData.contents && reqData.contents.length) {
		reqData.contents = reqData.contents.map(function (c) {
			c.url = "/image-gallery/" + c.content;
			return c;
		});
	}
	
	CampaignModel.findOneAndUpdate({_id: campaignId}, reqData, {new: true}, function (err, cmpn) {
		if(err){
			console.log("Update Campaign API Error:", err);
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Error while updating Campaign"});
		}
		res.json({status :"success", data: cmpn });
	});

}

function updateCampaignProcess(req, res, reqData) {
	var campaignId = req.params.id;
	if (reqData && reqData.st_dt) {
		if (reqData.st_dt == "auto") {
			reqData.st_dt = new Date();
		}
		if (new Date(reqData.st_dt) < new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) {
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Not a valid start date"});
		}
	}
	if (reqData && reqData.end_dt) {
		if (reqData.end_dt == "auto") {
			var stDt = new Date(reqData.st_dt);
			reqData.end_dt = new Date().setDate(stDt.getDate() + 10); 
		}
		if (new Date(reqData.end_dt) < new Date()) {
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Not a valid end date"});
		}
	}

	if (reqData.targets && reqData.targets.zips) {
		reqData.targets.zips = reqData.targets.zips.split(",").map(function (z) {
			return z.trim();
		})
	}

	if (reqData.contents && reqData.contents.length) {
		reqData.contents = reqData.contents.map(function (c) {
			c.url = "/image-gallery/" + c.content;
			return c;
		});
	}
	
	CampaignModel.findOneAndUpdate({_id: campaignId}, reqData, {new: true}, function (err, cmpn) {
		if(err){
			console.log("Update Campaign API Error:", err);
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Error while updating Campaign"});
		}
		res.json({status :"success", data: cmpn });
	});

}

function editCampaign(req, res, next) {
	var reqData = req.body, campaignId = req.params.id;
    var form = new formidable.IncomingForm(); 
    form.parse(req, function(err, fields, files) {
    	// console.log("editCampaign fields", fields);
    	var stDate = fields.st_dt.split("-");
    	var endDate = fields.end_dt.split("-");
    	updateCampaignProcess(req, res, {
    		clks: fields.clks,
    		views: fields.views,
    		ctgry: fields.ctgry,
    		st_dt: new Date(stDate[2], stDate[1]-1, stDate[0]),
    		end_dt: new Date(endDate[2], endDate[1]-1, endDate[0]),
    		contents: [{content: fields.images}],
    		targets: {
    			age_range: fields.age,
    			zips: fields.zips,
    			gender: fields.gender
    		}
    	});
    });
}

function updateCampaignStatus(req, res, next) {
	var campaignId = req.params.id, {status} = req.body;
	async.waterfall([function (cb) {
		// Get campaign details and check for active campaign
		CampaignModel.findOne({_id: campaignId, status: {$in: [0, 1, 2, 3]}}, {name: 1, status: 1}, function (err, campaign) {
			if(err){
				console.log("Fetch Campaign Error:", err);
				return cb("Error: While fetching campaign activity details");
			}
			cb(null, campaign);
		})
	}, function (campaign, cb) {
		if (campaign.status == status) {
			return cb("Campaign is already in" + (status == 1? "Live": "Pause")  + " status");
		}
		CampaignModel.findOneAndUpdate({_id: campaignId}, {status: status}, {new: true}, function (err, cmpn) {
			if(err){
				console.log("Update campaign status Error:", err);
				return cb("Error while updating Campaign status");
			}
			cb(null, cmpn);
		});
	}], function (err, results) {
		if(err)
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": err});
		res.json({status :"success", data: results });
	});
	
}

function listCampaignActivity(req, res, next) {
	var condition = {}, statsProject = "-cmpn";
	if (req.params.fltr && req.params.fltr == "active") {
		condition.status = 1;
		statsProject += " -_id -cmp_on -last_act -actvts"
	}
	CampaignModel.find(condition).populate({path: stats, select: statsProject}).lean().exec(function (err, results) {
		if(err){
			console.log("List Campaign API Error:", err);
			return res.status(HttpStatus.NO_CONTENT).json({"status" :"error" ,"message": "No Campaign found"});
		}
		res.json({status :"success", data: results });
	});
	var campaignId = req.params.id;
	async.waterfall([function (cb) {
		// Get campaign details and check for active campaign
		CampaignModel.findOne({_id: campaignId, status: {$in: [0, 1, 2, 3]}}, {name: 1, status: 1}, function (err, campaign) {
			if(err){
				console.log("Fetch Campaign Error:", err);
				return cb("Error: While fetching campaign activity details");
			}
			cb(null, campaign);
		})
	}, function (campaign, cb) {
		CampaignStatsModel.findOne({cmpn: campaignId}, {_id: 0, cmpn: 0}, function (err, stats) {
			if(err){
				console.log("Fetch Campaign Activity Error:", err);
				return cb("Error while fetching Campaign activity stats");
			}
			if (campaign && stats) {
				return cb(null, Object.assign({}, campaign, stats)); 
			}
			cb(null, {});
		});
	}], function (err, results) {
		if(err)
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": err});
		res.json({status :"success", data: results });
	});
}

function addCampaignActivity(req, res, next) {
	var reqData = req.body, campaignId = req.params.id, update = {};
	if (isNaN(reqData.act) || !reqData.url) {
		return res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "Url or activity type is missing."});
	}
	if (reqData.act == 0) {
		update = {
			$inc: {
				views: 1
			},
			$push: {
				actvts: {
					act: "View", 
					url: reqData.url
				}
			}
		}
	}
	if (reqData.act == 1) {
		update = {
			$inc: {
				clks: 1
			},
			$push: {
				actvts: {
					act: "Click", 
					url: reqData.url
				}
			}
		}
	}
	async.waterfall([function (cb) {
		// Get campaign details and check for active campaign
		CampaignModel.findOne({_id: campaignId, status: {$in: [0, 1, 2, 3]}}, function (err, campaign) {
			if(err){
				console.log("Fetch Active Campaign Error:", err);
				return cb("Error: While fetching active campaign details");
			}
			if (!campaign || campaign.status !== 1) {
				return cb("This campaign is not active.");
			}
			cb();
		})
	}, function (cb) {
		CampaignStatsModel.findOneAndUpdate({cmpn: campaignId}, update, {new: true}, function (err, cmpn) {
			if(err){
				console.log("Update Campaign Active Error:", err);
				return cb("Error while updating Campaign activity");
			}
			cb()
		});
	}], function (err) {
		if(err)
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": err});
		res.json({status :"success", message: "Activity updated successfully" });
	});
}

function searchCampaigns(req, res, next) {
	
}

function syncCampaignActivities(req, res, next) {
	var reqData = req.body;
	var activityData = reqData.data;
	async.eachSeries(activityData, function (campaignActivity, nextCampaign) {
		var campaignId = campaignActivity.campaign_id;
		async.waterfall([function (cb) {
			CampaignModel.findOne({_id: campaignId}, function (err, cmpn) {
				if(err) {
					console.log("Error: while fetching campaign for campaign activity check", err);
					return cb("Couldn't fetch campaign for activity update.");
				}
				cb(null, cmpn);
			})
		}, function (cmpn, cb) {
			var viewsData = [], clicksData = [], update = {};
			if (new Date(cmpn.last_act) < new Date(campaignActivity.updated_at*1000) && (campaignActivity.click || campaignActivity.impression)) {
				if(campaignActivity.impression) {
					var viewsData = campaignActivity.impression_data.filter(function (a) {
						if (new Date(cmpn.last_act) < new Date(a.updated_at*1000)) {
							return true;
						}
						return false;
					}).map(function (a) {
						return {
							image: a.image_id,
							user: a.UID !== ""? a.UID: undefined,
							vst_on: new Date(a.updated_at *1000)
						}
					});
				}
				if(campaignActivity.click) {
					var viewsData = campaignActivity.click_data.filter(function (a) {
						if (new Date(cmpn.last_act) < new Date(a.updated_at*1000)) {
							return true;
						}
						return false;
					}).map(function (a) {
						return {
							act: "Click",
							image: a.image_id,
							user: a.UID !== ""? a.UID: undefined,
							vst_on: new Date(a.updated_at *1000)
						}
					});
				}
				if (viewsData.length) {
					update.views = {$inc: viewsData.length};
				}
				if (clicksData.length) {
					update.clks = {$inc: clicksData.length};
				}
				if (viewsData.length || clicksData.length) {
					update["$addToSet"] = {actvts:{$each: viewsData.concat(clicksData).sort(function (a, b) {
						return a.vst_on > b.vst_on;
					})}}
				}
				if (Object.keys(update).length > 0) {
					CampaignStatsModel.update({cmpn: campaignId}, update, {new: true}, function(err, campaignStats){
						if (err) {
							console.log("Error: while updating campaign for campaign activity", err);
							return cb("Couldn't update campaign for activity updates.");
						}
						cb(null, campaignStats);
					});
				}
				else {
					cb(null, cmpn);
				}
			}
			else {
				cb(null, cmpn);
			}
		}], function (err, results) {
			if (err) {
				return req.status(HttpStatus.UNPROCESSABLE_ENTITY).json({status: "error", message: err});
			}
			nextCampaign();
		});
	}, function (err) {
		res.json({status :"success", message: "Activity updated successfully" });
	});
}

function renderCampaigns(req, res, next) {
	return res.render('campaigns/index');
}

function addCampaignPage(req, res, next) {
	return res.render('campaigns/add');
}

function editCampaignPage(req, res, next) {
	var campaignId = req.params.id;
	CampaignModel.findOne({_id: campaignId}, function (err, data) {
		if (err) {
			return res.status(HttpStatus.NOT_FOUND).json({status: 'error', message: "Something went wrong."})
		}
		return res.render('campaigns/edit', {data: data});
	});
}

function loadCampaigns(req, res, next) {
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
			var sortCond = { $sort: { "clks": sortOrder } };
		break;
		case 4:
			var sortCond = { $sort: { "views": sortOrder } };
		break;
		case 5:
			var sortCond = { $sort: { "st_dt": sortOrder } };
		break;
		case 6:
			var sortCond = { $sort: { "end_dt": sortOrder } };
		break;
		case 7:
			var sortCond = { $sort: { "created": sortOrder } };
		break;
		default:
			var sortCond = { $sort: { "created": sortOrder } };
			break;
	}
	var project = { 
		$project: {
			"name": 1,
			"status": 1,
			"ctgry": 1,
			"clks": 1,
			"views": 1,
			"st_dt": 1,
			"end_dt": 1,
			"created": 1,
			"contents": 1,
			"stats": 1
		}
	}
	var statsLookupCond = {
		$lookup:{
			from: "campaignstats",
			localField: "stats",
			foreignField: "_id",
			as: "stats"
		}
	};
	var matchCond = {
		$match : {}
	};


	if( searchString!=undefined && searchString!="" ){
		searchString = searchString.replace("+", "");
		searchString = searchString.replace(/[()]/g, "");

		matchCond = {
			$match: {
				name: new RegExp((searchString).trim(), 'i') 
			}
		};
	}

	var queryAggregate = [
		statsLookupCond,
		matchCond,
		project,
		sortCond
	];

	var total = 0;
	var response = {};
	response.draw = 0;
	if (reqData.draw !=undefined) {
		response.draw = parseInt(reqData.draw) + 1;
	}
	response.recordsTotal= total;
	response.recordsFiltered= total;
	response.data	= new Array();
	var skip = parseInt(reqData.start);
	var serial_no =skip + 1;
	var limit = parseInt(reqData.length);
	async.waterfall([
		function (callback){
			CampaignModel.aggregate(queryAggregate).cursor({}).exec()
			.on('data', record => {
				if(typeof record != "undefined" && record){
					total = record.length;
					response.recordsTotal += 1;
					response.recordsFiltered += 1;
				}
			})
			.on('end', () => callback(null, total));
		},
		function (totalCampigns, callback){
			CampaignModel.aggregate([
				matchCond,
				statsLookupCond,
				project,
				sortCond,
				{ $skip : skip },
				{ $limit : limit }
			]).cursor({}).exec()
			.on('data', campaign => {
				if(typeof campaign != "undefined" && campaign){
					// console.log("campaign", campaign);
					var value = campaign;
					var statusText = "Live";
					if(value.status != 2 && new Date(value.st_dt) > new Date()){ 
						statusText = "Scheduled";
					}
					if(value.status == 2 && new Date(value.st_dt) < new Date() && new Date(value.end) > new Date()){ 
						statusText = "Paused";
					}
					if(value.status != 2 && new Date(value.end_dt) < new Date()){ 
						statusText = "Expired";
					}
					if(value.stats[0].clks >= value.clks && value.stats[0].views >= value.views){ 
						statusText = "Expired";
					}
					if(req.session.user.role == 'access') {
						var actionHtml = '<div class="dropdown"><button class="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> Action </button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton"><a href="/campaign/edit/'+value._id+'" class="dropdown-item" data-toggle="tooltip" title="Edit" data-id="'+value._id+'"  ><i class="ti-pencil"></i> Edit</a><a href="/campaign/'+value._id+'/report" class="dropdown-item" data-toggle="tooltip" title="Download Report" data-id="'+value._id+'"  ><i class="ti-download"></i> Report</a></div></div>';
					} else {
						var actionHtml = '<div class="dropdown"><button class="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> Action </button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton"></div></div>';
					}
					var created_date = FUNC.date_formate(value.created);
					var objectData = {
						serial_no: serial_no,
						name: "<div class='text-left'>"+`${value.name}`+"</div>",
						status: "<div class='text-left'>"+`${statusText}`+"</div>",
						ctgry: value.ctgry,
						clks: value.clks,
						views: value.views,
						st_dt: "<div class='text-center'>"+ moment(value.st_dt).format("DD/MM/YYYY") +"</div>",
						end_dt: "<div class='text-center'>"+ moment(value.end_dt).format("DD/MM/YYYY") +"</div>",
						created: "<div class='text-center'>"+ moment(value.created).format("DD/MM/YYYY") +"</div>",
						stats_clks: value.stats[0].clks,
						stats_views: value.stats[0].views,
						action: actionHtml,
						LABEL_MANUFACTURE_DATE:DM.LABEL_MANUFACTURE_DATE,
					};
					response.data.push(objectData);
					serial_no++;
				}
			})
			.on('end', () => callback(null));
		}
	], function(err) {
		if(err) { res.status(400).json( JSON.parse( JSON.stringify(response) ) ); }
		res.json( JSON.parse( JSON.stringify(response) ) );
	})
}

function downloadCampaignReport(req, res, next) { 
	var campaignId = req.params.id, condition = {cmpn: mongoose.Types.ObjectId(campaignId)};
    var reportData = [];
    reportData.push(["Campaign Name", "Start Date", "End Date", "Target Clicks", "Target Views", "Started On", "Completed On", "Activity Type", "Image", "User", "Time"]);

	CampaignStatsModel.aggregate([
		{$match: condition},
		{$project: {
			cmpn: 1,
			clks: 1,
			views: 1,
			strt_on: 1,
			cmp_on: 1,
			last_act: 1,
			actvts: 1
		}},
		{$lookup: {
			from: "campaigns",
			localField: "cmpn",
			foreignField: "_id",
			as: "campaign"
		}},
		{$unwind: "$campaign"},
		{$unwind: "$actvts"},
		{$lookup: {
			from: "images",
			localField: "actvts.image",
			foreignField: "_id",
			as: "actvts.image"
		}},
		{$unwind: "$actvts.image"},
		{$lookup: {
			from: "users",
			localField: "actvts.user",
			foreignField: "_id",
			as: "actvts.user"
		}},
		{$unwind: "$actvts.user"}
	]).exec(function (err, stats) {
		console.log(err, stats);
		if (err || !stats.length) {
			console.log("Error: while fetching campaign for campaign activity", err);
			return res.json({status: "error", message: "Couldn't get campaign activity details."});
		}
		async.eachSeries(stats, function (record, nextRecord) {
			if (record && record.campaign) {
				reportData.push([record.campaign.name, record.campaign.st_dt, record.campaign.end_dt, record.campaign.clks, record.campaign.views, record.strt_on, record.cmp_on, record.actvts.act, (record.actvts.image && record.actvts.image.title)? record.actvts.image.title : "", (record.actvts.user && record.actvts.user.first_name)? record.actvts.user.first_name + " " + record.actvts.user.last_name : "", record.actvts.vst_on]);
			}
			nextRecord();
		}, function (err) {
			if(err) {
				return res.json({"status": "error", "message": err});
			}
			else {
				var fileName = "campaign_report_" + new Date().getTime() + ".csv";
				csv.writeToStream(fs.createWriteStream(process.env.DOWNLOADS+ fileName), reportData, {headers: true}).on("finish", function (){
					var file = process.env.DOWNLOADS+ fileName;
					res.download(file);
				});
			} 
		});
	});
}

exports.Campaign = {
	listCampaigns: listCampaigns,
	createCampaign: createCampaign,
	updateCampaign: updateCampaign,
	updateCampaignStatus: updateCampaignStatus,
	listCampaignActivity: listCampaignActivity,
	addCampaignActivity: addCampaignActivity,
	searchCampaigns: searchCampaigns,
	syncCampaignActivities: syncCampaignActivities,
	renderCampaigns: renderCampaigns,
	loadCampaigns: loadCampaigns,
	addCampaignPage: addCampaignPage,
	addCampaign: addCampaign,
	editCampaignPage: editCampaignPage,
	editCampaign: editCampaign,
	downloadCampaignReport: downloadCampaignReport
}
