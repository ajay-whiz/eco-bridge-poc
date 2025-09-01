const async = require('async');
const _ = require('lodash');
const commonConfig = require('../config/common');
const {MediabookModel, MediabookItemModel} = require('../models/Mediabook.js');
const {MailingModel} = require('../models/Mailing.js');
const {Image} = require('../models/Image');
const ImageCtrl = require('./images.js');
const Gallery = require('../models/Gallery').Gallery;
const ObjectID = require('mongodb').ObjectID;
const mongoose = require("mongoose");
const User = require('../models/User').User;
const {BusinessModel} = require('../models/Business');
const Mediabook = require('../models/Mediabook.js');
const Provider = require('../models/User').Provider;


function listMediabooks(req, res, next) {
	console.log('listMediabooks :>>>> ');
	var id = req.params.id, page = req.params.page || 1, other = req.query.other,mbtype = req.query.mbtype, mediabooks = [];
	var condition = {active: true};
	if (other && parseInt(other, 10) == 1) {
		// condition['$or'] = [{
		// 	created_by: id,
		// 	private : false
		// }, {
		// 	created_by: id
		// }];
		condition['created_by'] = id;
		condition['private'] = false;
	}else if(mbtype && mbtype!==undefined && mbtype!="")
	{
		if(mbtype=="public")
		{
			condition['private'] = false;
			condition['$or'] = [{
				created_by: req.user._id
			}, {
				"sharing.user": req.user._id
			}];
		}
		if(mbtype=="private")
		{
			condition['private'] = true;
			condition['$or'] = [{
				created_by: req.user._id
			}, {
				"sharing.user": req.user._id
			}];
		}
		if(mbtype=="others")
		{
			condition['sharing.user'] = req.user._id;
		}
		if(mbtype=="you")
		{
			condition['created_by'] = req.user._id;
		}
	}else {
		condition['$or'] = [{
			created_by: req.user._id
		}, {
			"sharing.user": req.user._id
		}];
	} 
	if (!other && id && id !== "0" && !mbtype) {
		condition['_id'] = id;
		 condition['$or'] = [{private: false},{private: true}];
	}
	MediabookModel.find(condition, {notes: 1, desc: 1, default: 1, private: 1, seq: 1, name: 1, sharing: 1, shares: 1, social_sharing:1, created: 1, updated: 1, created_by: 1})
					.skip(commonConfig.listMediabooksPerPage * (page - 1))
				//	.limit(commonConfig.listMediabooksPerPage)
					.populate({path: "sharing.user", select: commonConfig.UserDefaultFields})
					.populate({path: "created_by", select: commonConfig.UserDefaultFields}).lean().exec(function (err, results) {
		if(err){
			console.log("List Mediabook API Error:", err);
			return res.status(HttpStatus.NO_CONTENT).json({"status" :"error" ,"message": "No Mediabook found"});
		}
		async.eachSeries(results, function (mb, nextMb) {
			var newMb = {};
			if (mb.sharing && mb.sharing.length > 0) {
				mb.sharing = mb.sharing.filter((o) => o.user).map((o) => {
					o.user.picture_url = o.user.picture !== undefined && o.user.picture !== '' && o.user.picture !== null ? urljoin(process.env.IMAGE_THUMB_URL, o.user.picture) : '';
					return o;
				});
			}
			if (mb.shares && mb.shares.length > 0) {
				mb.shares = mb.shares.filter((o) => {
					if (new Date(o.exp_on).getTime() > new Date().getTime())
						return o;
				});
			}
			if (!mb.created_by || mb.created_by.is_deleted) {
				return nextMb();
			}
			async.parallel([function (cb) {
				MediabookItemModel.findOne({mediabook: mb._id, type: {$in: ['IMG', 'XP','PRO']}, active: true}, {ref_id: 1, image_url: 1,type:1}).sort({seq:1 }).lean().exec(async function (err, item) {
					if (err) {
						return cb(err);
					}

					if(item && item.image_url && item.image_url) {
						//newMb.image_url = item.image_url;
						newMb.image_url = item.image_url.replace(process.env.AWS_IMAGE_URL,process.env.AWS_IMAGE_URL_1500).replace("thumb/800X800/","").replace("thumb/458X280/","").replace("thumb/375X250/","");
						newMb.coverId = item['ref_id'];
					}
					if(item?.type == 'PRO'){
						const user = await User.aggregate([
							{
								'$match': {
									'_id': mongoose.Types.ObjectId(item.ref_id)
								}
							}, {
								'$lookup': {
									'from': 'mediabooks',
									'localField': '_id',
									'foreignField': 'created_by',
									'as': 'result'
								}
							}, {
								'$project': {
									'_id': 1,
									'result': {
										'$filter': {
											'input': '$result',
											'cond': {
												'$eq': [
													'$$mediabook.name', 'About Us'
												]
											},
											'as': 'mediabook'
										}
									}
								}
							}, {
								'$project': {
									'mediaBook': {
										'$arrayElemAt': [
											'$result._id', 0
										]
									}
								}
							}, {
								'$lookup': {
									'from': 'mediabookitems',
									'localField': 'mediaBook',
									'foreignField': 'mediabook',
									'as': 'result'
								}
							}, {
								'$project': {
									'result': {
										'$filter': {
											'input': '$result',
											'cond': {
												'$eq': [
													'$$mediabookitem.active', true
												]
											},
											'as': 'mediabookitem'
										}
									}
								}
							},{
								$project: {
								  result: {
									$filter: {
									  input: "$result",
									  as: "num",
									  cond: {
										$eq: ["$$num.seq", 1],
									  },
									},
								  },
								},
							  },
						]).exec();
						newMb.image_url = user[0]?.result[0]?.image_url;
						newMb.coverId = user[0]?.result[0]?.ref_id;
					}
					cb();
				});
				}, function (cb) {
				var role =  mb.created_by.role;
				if(role === 'pro-basic' || role === 'pro-premium'){
					Provider.findOne({_id: mb.created_by._id})
					.populate({
						path: "business",
						model: "Business",
						populate: [
							{
							  path: "name",
							  model: "BusinessNames",
							  select: "name"
							},
						  ]
					  })
					  .lean().exec(function (err, result) {
						if(err){
							console.log("List Mediabook Items API Mediabook check access Error:", err);
							return res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "Error occured: No Mediabook Items found"});
						}
						else{
 							mb.display_name = result && result.business && result.business.name.name;
							 
						}
						cb();
					});
				}
				else {
					mb.display_name = mb.created_by.first_name + ' ' + mb.created_by.last_name.charAt(0).toUpperCase() + '.';
					cb();
				}
			}, function (cb) {
				var role =  mb.created_by.role;
				if(role === 'pro-basic' || role === 'pro-premium'){
					Provider.findOne({_id: mb.created_by._id})
					.populate({
						path: "business",
						model: "Business",
						populate: [
							{
							  path: "name",
							  model: "BusinessNames",
							  select: "name"
							},
						  ]
					  })
					  .lean().exec(function (err, result) {
						if(err){
							console.log("List Mediabook Items API Mediabook check access Error:", err);
							return res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "Error occured: No Mediabook Items found"});
						}
						else{
 							mb.display_name = result && result.business && result.business.name.name;
							 
						}
						cb();
					});
				}
				else {
					mb.display_name = mb.created_by.first_name + ' ' + mb.created_by.last_name.charAt(0).toUpperCase() + '.';
					cb();
				}
				
			}, function (cb) {
				MediabookItemModel.countDocuments({mediabook: mb._id, active: true}).exec(function (err, cnts) {
				//MediabookItemModel.find({mediabook: mb._id, active: true}).exec(function (err, items) {
					if (err) {
						return cb(err);
					}
					newMb.saved_items = cnts;
					newMb.published_items = 0;
					cb();
					/*newMb.saved_items = items.length;
					var ImageIds = _.map(items, item => mongoose.Types.ObjectId(item.ref_id));
					Image.countDocuments({_id:{$in:ImageIds}, image_status: {$in:['Published', 'Private']}}, function(err, cnt){
						if (err) {
							return cb(err);
						}
						newMb.published_items = cnt;
						cb();
					});*/
				});
			}], function (err) {
				if (err) {
					return nextMb(err);
				}
				//console.log("List Mediabook API Success: 100001>>>>> ", mb , " fsdfdsf : >>>>", newMb)
				mediabooks.push({...mb, ...newMb});
				nextMb();
			})
		}, function (err) {
			if (err) {
				console.log("List Mediabook API Error (Image):", err);
				return res.status(HttpStatus.NO_CONTENT).json({"status" :"error" ,"message": "No Mediabook found"});
			}
			//console.log("List Mediabook API Success: 100001>>>>> ", mediabooks);
			res.json({status :"success", data: mediabooks });
		});
	});
}

function createMediabook(req, res, next) {
	var reqData = req.body;
	reqData.name = reqData.name.trim();
	if (reqData && !reqData.created_by) {
		reqData.created_by = req.user._id;
	}
	if (reqData && !reqData.roles) {
		reqData.roles = commonConfig.defaultMediabooksAccess.concat([req.user.role]);
	}
	async.waterfall([function (cb) {
		// check for already with same name
		var caseInsensitiveName = new RegExp('^' + reqData.name + '$', 'i');
		MediabookModel.findOne({name: caseInsensitiveName, created_by: req.user._id, active: true}, function (err, mediabook) {
			if(err){
				console.log("Fetch Mediabook Access Error:", err);
			}
			if (mediabook && mediabook._id) {
				return cb("Duplicate found. Please choose a different name.");
			}
			cb(err);
		})
	}, function (cb) {
		var mediabook = new MediabookModel(reqData);
		mediabook.save(function (err, mb) {
			if(err){
				console.log("Create Mediabook API Error:", err);
				return cb("Error while creating Mediabook");
			}
			cb(null, mb)
		})
	}], function (err, mb) {
		if(err)
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": err});
		res.json({status :"success", data: mb });
	});
}

function updateMediabook(req, res, next) {
	var {name, desc, private, notes} = req.body, mediabookId = req.params.id, update = {};
	async.waterfall([function (cb) {
		MediabookModel.findOne({_id: mediabookId, $or: [{created_by: req.user._id}, {sharing : {$elemMatch: {user: req.user._id, access: 1}}}], active: true}, function (err, mediabook) {
			if(err){
				console.log("Fetch Mediabook Access Error:", err);
				return cb("Error: No Mediabook found", HttpStatus.BAD_REQUEST);
			}
			if (mediabook){
				if(!mediabook.default) {
					if (name) {
						update["name"] = name.trim();
					}
					if (private !== undefined) {
						update["private"] = private;
					}
				}
				if (desc !== undefined && desc !== mediabook.desc ) {
					update["desc"] = desc;
				}
				if (notes !== undefined && notes !== mediabook.desc ) {
					update["notes"] = notes;
				}
				if(mediabook.default && mediabook.seq == 2 && private !== undefined) {
					update["private"] = private;
				}
				cb(null, mediabook.default);
			}
			else
				cb("You don't have access to update this Mediabook.", HttpStatus.FORBIDDEN);
		});
	}, function (isDefault, cb) {
		if (isDefault) {
			return cb();
		}
		else if(!name){
			return cb();
		}
		// check for already with same name
		var caseInsensitiveName = new RegExp('^' + name.trim() + '$', 'i');
		MediabookModel.findOne({_id: {$ne: mediabookId}, name: caseInsensitiveName, created_by: req.user._id, active: true}, function (err, mediabook) {
			if(err){
				console.log("Fetch Mediabook Access Error:", err);
			}
			if (mediabook && mediabook._id) {
				return cb("Duplicate found. Please choose a different name.", HttpStatus.BAD_REQUEST);
			}
			cb();
		});
		//new function to update image status if public to private of private to public 
	}, function(cb) {
		var cond = {mediabook: mediabookId};
		MediabookItemModel.find(cond, {_id: 1, ref_id: 1}, cb);
	}, function(mbitems, cb){
		var imageIds = mbitems.map(function(mbi){ return mongoose.Types.ObjectId(mbi.ref_id) });
		var imagemb_status="Public";
		if (private !== undefined && private==true) {
			imagemb_status="Private";
		}
		 
		Image.update({ _id:{ $in:imageIds } }, {image_mb_status: imagemb_status}, {multi: true}, function (err, docs) {
			if(err){
				cb(err);
			}
			else {
				cb();
			}
		});
	}, function (cb) {
		if (Object.keys(update).length > 0) {
			MediabookModel.updateOne({_id: mediabookId, active: true}, update, function (err, docs) {
				if(err){
					console.log("Update Mediabook API Error:", err);
					return cb("Error while updating Mediabook", HttpStatus.UNPROCESSABLE_ENTITY);
				}
				cb();
			});
		}
		else
			cb("Mediabook is not updated. Parameters are missing, please check the request.", HttpStatus.BAD_REQUEST);
	}], function (err, statusCode) {
		if (err) {
			return res.status(statusCode).json({ status :"error", message: err});
		}
		res.json({status :"success", message: "Mediabook updated successfully." });
	});
}

function deleteMediabook(req, res, next) {
	if (!req.params.id) {
		return res.status(HttpStatus.BAD_REQUEST).json({ status :"error", message: "Mediabook id is missing"});
	}
	var mediabookIds = req.params.id.split(",").map((id)=> id.trim()).filter((id)=> id !== "");
	if (mediabookIds.length == 0) {
		return res.status(HttpStatus.BAD_REQUEST).json({ status :"error", message: "Mediabook id(s) are missing or invalid."});
	}
	async.waterfall([function (cb) {
		MediabookModel.update({_id: {$in: mediabookIds}, created_by: req.user._id, default: false}, {active: false}, {multi: true}, function (err, mb) {
			if(err){
				console.log("Delete Mediabook API Error:", err);
				return cb("Error while delete Mediabook", HttpStatus.UNPROCESSABLE_ENTITY);
			}
			cb();
		});
	}, function (cb) {
		MediabookItemModel.update({mediabook:{$in: mediabookIds}}, {active: false}, {multi: true}, function (err, docs) {
			if(err){
				console.log("Delete Mediabook API Items removing error:", err);
				return cb("Items are not deleted.", HttpStatus.UNPROCESSABLE_ENTITY);
			}
			cb();
		});
	}], function (err, statusCode) {
		if (err) {
			return res.status(statusCode).json({status:'error', message: err});
		}
		res.json({status :"success", message: "Mediabook(s) removed."});
	});
}

function searchMediabooks(req, res, next) {
	var {searchString, page} = req.params, {mbs} = req.query, condition = {active: true}, mediabooks = [], mediabookIds = [];
	page = page || 1;
	if (mbs)
		mediabookIds = mbs.split(",").map((id) => id.trim()).filter((id) => id !== "");

	async.parallel(
		[
			function (cb) {
				var mbCond = Object.assign({}, {$and: [condition, {$or: [{created_by: req.user._id}, {"sharing.user": req.user._id}]}]});
				if (searchString && typeof searchString == "string") {
					mbCond = Object.assign({}, mbCond, {
						"$or": [{
							notes: { $regex: searchString, $options: 'i' }
						},
						{
							name: { $regex: searchString, $options: 'i' }
						},
						{
							desc: { $regex: searchString, $options: 'i' }
						}]
					});
				}
				if (mediabookIds.length > 0) {
					mbCond = Object.assign({}, mbCond, {
						_id: {
							$in: mediabookIds
						}
					});
				}
				MediabookModel.find(mbCond, {notes: 1, desc: 1, default: 1, private: 1, seq: 1, name: 1, sharing: 1, shares: 1, created: 1, updated: 1, created_by: 1}).populate({path: "sharing.user", select: commonConfig.UserDefaultFields}).populate({path: "created_by", select: commonConfig.UserDefaultFields}).skip(commonConfig.searchMediabooksPerPage * (page - 1)).limit(commonConfig.searchMediabooksPerPage).sort({seq: 1}).lean().exec(function (err, results) {
					if(err){
						console.log("Search Mediabook API Error:", err);
					}
					async.eachSeries(results, function (mb, nextMb) {
						if (mb.sharing && mb.sharing.length > 0) {
							mb.sharing = mb.sharing.filter((o) => o.user).map((o) => {
								o.user.picture_url = o.user.picture !== undefined && o.user.picture !== '' && o.user.picture !== null ? urljoin(process.env.IMAGE_THUMB_URL, o.user.picture) : '';
								return o;
							});
						}
						if (mb.shares && mb.shares.length > 0) {
							mb.shares = mb.shares.filter((o) => {
								if (new Date(o.exp_on).getTime() > new Date().getTime())
									return o;
							});
						}
						var newMb = {};
						async.parallel([function (cb) {
							MediabookItemModel.findOne({mediabook: mb._id, type: {$in: ['IMG', 'XP', 'PRO']}, active: true}, {_id: 0, image_url: 1}).sort({type: 1, created: -1}).lean().exec(function (err, item) {
								if (err) {
									return cb(err);
								}
								if(item && item.image_url)
									newMb.image_url = item.image_url;

								cb();
							});
						}, function (cb) {

							var role =  mb.created_by.role;
							if(role === 'pro-basic' || role === 'pro-premium'){
								Provider.findOne({_id: mb.created_by._id})
								.populate({
									path: "business",
									model: "Business",
									populate: [
										{
										path: "name",
										model: "BusinessNames",
										select: "name"
										},
									]
								})
								.lean().exec(function (err, result) {
									if(err){
										console.log("List Mediabook Items API Mediabook check access Error:", err);
										return res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "Error occured: No Mediabook Items found"});
									}
									else{
										newMb.display_name = result && result.business && result.business.name.name;
										
									}
									cb();
								});
							}
							else {
								newMb.display_name = mb.created_by.first_name + ' ' + mb.created_by.last_name.charAt(0).toUpperCase();
								cb();
							}
						}, function (cb) {
							MediabookItemModel.countDocuments({mediabook: mb._id, active: true}).exec(function (err, cnts) {
								if (err) {
									return cb(err);
								}
								newMb.saved_items = cnts;
								cb();
							});
						}], function (err) {
							if (err) {
								return nextMb(err);
							}
							mediabooks.push({...mb, ...newMb});
							nextMb()
						})
					}, function (err) {
						if (err) {
							console.log("List Mediabook API Error (Image):", err);
							return res.status(HttpStatus.NO_CONTENT).json({"status" :"error" ,"message": "No Mediabook found"});
						}
						cb(err, {Mediabooks: mediabooks});
					})
				});
			}, 
			function (cb) {
				MediabookModel.find({'$or':[{created_by: req.user._id}, {"sharing.user": req.user._id}],active: true}, {_id:1}).exec((err,result) => {
					if(err){
						console.log("Search Mediabook API Error:", err);
					}
					result = result.map((value)=> new mongoose.Types.ObjectId( value._id))
					var itemsCond = Object.assign({},condition, {mediabook:{$in:result}});
					if (searchString && typeof searchString == "string") {
						itemsCond = Object.assign({}, itemsCond, {
							"$or": [{
								notes: { $regex: searchString, $options: 'i' }
							},
							{
								subject: { $regex: searchString, $options: 'i' }
							},
							{
								desc: { $regex: searchString, $options: 'i' }
							}]
						});
					}
					if (mediabookIds.length > 0) {
						itemsCond = Object.assign({}, itemsCond, {
							mediabook: {
								$in: mediabookIds
							}
						});
					}
					MediabookItemModel.find(itemsCond, {content: 1, image_url: 1, notes: 1, type: 1, subject: 1, desc: 1, uploaded: 1, seq: 1, shared_by: 1, mediabook: 1, sharing: 1, shares: 1, created: 1, updated: 1, ref_id: 1, link: 1}).populate('mediabook').skip(commonConfig.searchMediabookItemsPerPage * (page - 1)).limit(commonConfig.searchMediabookItemsPerPage).sort({created: -1}).exec(function (err, items) {
						if(err){
							console.log("Search Mediabook Items API Error:", err);
						}
						cb(err, {MediabookItems: items});
					});
				})
			}
		], 
		function (err, results) {
			if(err){
				return res.status(HttpStatus.NO_CONTENT).json({"status" :"error" ,"message": "No Mediabook Item found"});
			}
			res.json({status :"success" , data: results });
		}
	);
}

function socialShareMediabook(req, res, next){
	var mediabookId = req.params.id, reqData = req.body;
	var mediabook = null;
	async.waterfall([
			function (cb) {
				// check for already access
				MediabookModel.findOne({_id: mediabookId}, {social_sharing: 1}, function (err, mediabook) {
					if(err){
						console.log("Fetch Mediabook Access Error:", err);
						cb(err)
					}
					if(!mediabook){
						cb("Mediabook Not Found")
					}
					else{
						cb(err, mediabook.social_sharing);
					}
				})
			},
			function (socialData, cb) {
				MediabookModel.findOneAndUpdate({_id: mediabookId}, 
												{social_sharing: reqData.social},
												{new: true}).populate({path: "sharing.user", select: commonConfig.UserDefaultFields}).populate({path: "created_by", select: commonConfig.UserDefaultFields}).exec(function (err, result) {
					if(err){
						console.log("Error while updating Mediabook Access Error:", err);
						return cb(err);
					}
					cb(null, result);
				});
			}
		], 
		function (err, results) {
			if (err) {
				return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({status: "error", message: "Access to Mediabook not updated"});
			}
			res.json({status :"success", data: results });
		}
	);
}

function shareMediabook(req, res, next) {
	var mediabookId = req.params.id, reqData = req.body;
	var reqAccess = reqData.reduce(function (ac, a) {
		ac[a.user] = a.access;
		return ac;
	}, {}), revokeAccess = [];
	async.waterfall([function (cb) {
		// check for already access
		MediabookModel.findOne({_id: mediabookId}, {sharing: 1}, function (err, mediabook) {
			if(err){
				console.log("Fetch Mediabook Access Error:", err);
			}
			cb(err, mediabook.sharing || []);
		})
	}, function (accessData, cb) {
		// add/edit access
		var updateAccessData = accessData.map(function (u, i) {
			if(reqAccess[u.user] != undefined) {
				u.access = reqAccess[u.user];
				delete reqAccess[u.user];
			}
			else {
				revokeAccess.push(u.user);
			}
			return u;
		}), mediabook = null;
		async.eachSeries(updateAccessData, function (accessUser, nextData) {
			MediabookModel.findOneAndUpdate({_id: mediabookId, "sharing.user": accessUser.user}, {"sharing.$.access": accessUser.access}, {new: true}).populate({path: "sharing.user", select: commonConfig.UserDefaultFields}).populate({path: "created_by", select: commonConfig.UserDefaultFields}).exec(function (err, updatedMb) {
				if(err){
					console.log("Error while updating Mediabook Access Error:", err);
				}
				mediabook = updatedMb;
				nextData(err);
			})
		}, function (err) {
			cb(err, mediabook);
		})
	}, function (mediabook, cb) {
		var newAccessData = Object.keys(reqAccess).map(function (a) {
			return {
				user: a,
				access: reqAccess[a]
			}
		});
		if (newAccessData.length > 0) {
			MediabookModel.findOneAndUpdate({_id: mediabookId}, {$addToSet: {sharing: {$each: newAccessData}}}, {new: true}).populate({path: "sharing.user", select: commonConfig.UserDefaultFields}).populate({path: "created_by", select: commonConfig.UserDefaultFields}).exec(function (err, updatedMb) {
				if(err){
					console.log("Error while updating Mediabook Access Error:", err);
				}
				cb(err, updatedMb);
			})
		}
		else {
			cb(null, mediabook);
		}
	}, function (mediabook, cb) {
		if (revokeAccess.length > 0) {
			MediabookModel.findOneAndUpdate({_id: mediabookId}, {$pull: {sharing: {user: {$in: revokeAccess}}}}, {new: true}).populate({path: "sharing.user", select: commonConfig.UserDefaultFields}).exec(function (err, updatedMb) {
				if(err){
					console.log("Error while revoking Mediabook Access Error:", err);
				}
				cb(err, updatedMb);
			})
		}
		else {
			cb(null, mediabook);
		}
	}, function (mediabook, cb) {
		if (mediabook) {
			async.filter(mediabook.shares, (o, callback) => {
				if (new Date(o.exp_on).getTime() > new Date().getTime())
					return callback(null, true);
				callback(null, false);
			}, function (err, shares) {
				mediabook.shares = shares;
				cb(null, mediabook);
			});
		}
		else
			cb(null, {});
	}], function (err, results) {
		if (err) {
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({status: "error", message: "Access to Mediabook not updated"});
		}
		res.json({status :"success", data: results });
	})
}

function emailShareMediabook(req, res, next) {
	var {emails, subject, message} = req.body, {id} = req.params;
	emails = emails.toLowerCase();
	async.waterfall([function (cb) {
		// Get Mediabook Info
		var condition = {_id: id, active: true, $or:[{created_by: req.user._id},{"sharing.user": req.user._id}]};
		MediabookModel.findOne(condition, {default: 1, private: 1, name: 1, created: 1, updated: 1, created_by: 1}).populate({path: "created_by", select: commonConfig.UserDefaultFields}).lean().exec(function (err, mediabook) {
			if(err){
				console.log("List Mediabook Error:", err);
				return cb("No Mediabook found", HttpStatus.NO_CONTENT);
			}
			if (mediabook) {
				MediabookItemModel.findOne({mediabook: id, type: {$in: ['IMG', 'XP', 'PRO']}, active: true}, {_id: 0, image_url: 1}).sort({type: 1, created: -1}).lean().exec(function (err, item) {
					if (err) {
						console.log("Get Mediabook Error (Image):", err);
						return cb("No Mediabook found", HttpStatus.NO_CONTENT);
					}

					if(item && item.image_url)
						mediabook.image_url = item.image_url;

					cb(null, mediabook);
				});
			}
			else {
				console.log("-----no media found-----")
				cb("No Mediabook found", HttpStatus.NO_CONTENT);
			}
		});
	}, function (mb, cb) {
		// Save message in mailing
		var mailingData = {
			sub: subject,
			message: message,
			sender: req.user._id,
			recps: emails.split(","),
			type: "Mediabook",
			mediabook: mb._id
		};
		var mail = new MailingModel(mailingData);
		mail.save(function (err, mailing) {
			if(err){
				console.log("Save mailing details Error:", err);
				return cb("Error while saving Mailing details", HttpStatus.INTERNAL_SERVER_ERROR);
			}
			cb(null, mb, mailing);
		});
	}, function (mb, mailing, cb) {
		// Generate token for each recipient and send mail
		var recipients = emails.split(",").map(function (e) {
			
			return e.trim();
		}), error = null, statusCode = null;
		async.eachSeries(recipients, function (recipientEmail, nextMail) {
			if (FUNC.validateEmail(recipientEmail)) {
				async.waterfall([
					function (callback) {
						FUNC.generateJWTToken({email: recipientEmail, name: recipientEmail, created: Date.now(), _id: null, expiresIn: '24h' }, function (token) {
							callback(null, token);
						});
					}, 
					function (token, callback) {
						User.findOne({email: recipientEmail, is_deleted:false}, function(err, user){
							if(err){
								cb(err);
							}
							if(user){
								callback(null, token, 1);
							}
							else{
								callback(null, token, 0);
							}
						});
					},
					function (token, isRegisteredUser, callback) {
						MediabookModel.findOne({_id: id, "shares.email":recipientEmail}, 
							 function (err, mediabook) {
						if(err){
							console.log("Error while sharing Mediabook on email Error:", err);
							return callback("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
						}
						if(!mediabook){
							var exp = new Date();
							exp.setDate(exp.getDate() + 1);
							MediabookModel.findOneAndUpdate({_id: id}, 
								{$addToSet: {"shares": {mail: mailing._id, email: recipientEmail, isRegistered: isRegisteredUser, token: token, exp_on: exp}},
								arrayFilters: [ { "email": recipientEmail } ] }, 
								{new: true}, function (err, mediabook) {
								if(err){
									console.log("Error while sharing Mediabook on email Error:", err);
									return callback("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
								}
								// if (mediabook) {
								// 	mb = mediabook;
								// }
								callback(err, token);
							});
						}
						else{
							var exp = new Date();
							exp.setDate(exp.getDate() + 1);
							MediabookModel.findOneAndUpdate({_id: id}, 
								{ 
									$set: {
										["shares.$[outer].mail"]: mailing._id,
										["shares.$[outer].email"]: recipientEmail,
										["shares.$[outer].isRegistered"]: isRegisteredUser,
										["shares.$[outer].token"]: token,
										["shares.$[outer].exp_on"]: exp
									} 
								},
								{ 
								"arrayFilters": [{ "outer.email": recipientEmail }]
								},
								function (err, mediabook) {
								if(err){
									console.log("Error while sharing Mediabook on email Error:", err);
									return callback("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
								}
								// if (mediabook) {
								// 	mb = mediabook;
								// }
								callback(err, token);
							});
						}
						// if (mediabook) {
						// 	mb = mediabook;
						// }
						// callback(null, token, isRegisteredUser);
					})},
					// function (token, isRegisteredUser, callback) {
					// 	var exp = new Date();
					// 	exp.setDate(exp.getDate() + 1);
					// 	MediabookModel.findOneAndUpdate({_id: id}, 
					// 		{$addToSet: {"shares": {mail: mailing._id, email: recipientEmail, isRegistered: isRegisteredUser, token: token, exp_on: exp}},
					// 		arrayFilters: [ { "email": recipientEmail } ] }, 
					// 		{new: true}, function (err, mediabook) {
					// 	if(err){
					// 		console.log("Error while sharing Mediabook on email Error:", err);
					// 		return callback("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
					// 	}
					// 	// if (mediabook) {
					// 	// 	mb = mediabook;
					// 	// }
					// 	callback(err, token);
					// })
					// 	// MediabookModel.findOneAndUpdate({_id: id}, 
					// 	// 		{$addToSet: {shares: {mail: mailing._id, email: recipientEmail, isRegistered: isRegisteredUser, token: token, exp_on: exp}}}, 
					// 	// 		{new: true}, function (err, mediabook) {
					// 	// 	if(err){
					// 	// 		console.log("Error while sharing Mediabook on email Error:", err);
					// 	// 		return callback("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
					// 	// 	}
					// 	// 	// if (mediabook) {
					// 	// 	// 	mb = mediabook;
					// 	// 	// }
					// 	// 	callback(err, token);
					// 	// })
					// }, 
					function (token, callback) {
						User.findOne({_id: req.user._id})
							.populate({
							path: 'business',
							model: "Business",
							populate: [{
								path: 'name',
								model: 'BusinessNames'
							}]
							})
							.exec(function (err, ud) {
								if (err) {
									console.log('Error: share email', err);
									return cb("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
								}
								var emailData = {
									item_link: `${process.env.ANGULAR_URL}shared/mediabooks/${id}/view?auth=${token}`,
									title: mb.name,
									type: "Mediabook",
									image_url: mb.image_url,
									message: message,
									picture_url: `${ud.picture_url ? ud.picture_url : ""}`,
									sender: `${ud.first_name} ${ud.last_name ? ud.last_name.charAt(0).toUpperCase() + '.' : ''}`,
									bgColor: '#3AA757'
								};
								var emailTemplates="emails/share_email_user";
								ud=JSON.parse(JSON.stringify(ud));
								if (['pro-basic', 'pro-premium'].indexOf(ud.role) > -1) {
									if (ud.business && ud.business.name && ud.business.name.name) {
									emailData['sender'] = ud.business.name.name;
									emailData['bgColor'] = '#3AA757';
									emailData['tagline'] = ud.business.tagline;
									}
									emailTemplates="emails/share_email";
								}
								FUNC.sendMail(emailTemplates, subject, recipientEmail, emailData, function (err) {
									if (err) {
									console.log('Error: share email', err);
									return callback("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
									}
									console.log('Mail: Sent.');
									callback();
								});
            				});
					}], function (err, status, data) {
					if (err) {
						error = err;
						statusCode = status;
						return nextMail(err);
					}
					console.log('Next: recipient');
					nextMail();
				});
			}
			else {
				//new cod abid 
				async.waterfall([
					function (callback) {
						FUNC.generateJWTToken({email: recipientEmail, name: recipientEmail, created: Date.now(), _id: null, expiresIn: '24h' }, function (token) {
							callback(null, token);
						});
					}, 
					function (token, callback) {

				MediabookModel.findOne({_id: id, "shares.email":recipientEmail}, 
							 function (err, mediabook) {
						if(err){
							console.log("Error while sharing Mediabook on email Error:", err);
							return callback("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
						}
						if(!mediabook){
							var exp = new Date();
							exp.setDate(exp.getDate() + 1);
							MediabookModel.findOneAndUpdate({_id: id}, 
								{$addToSet: {"shares": {mail: mailing._id, email: recipientEmail, isRegistered: 0, token: token, exp_on: exp,isvalidemail:false}},
								arrayFilters: [ { "email": recipientEmail } ] }, 
								{new: true}, function (err, mediabook) {
								if(err){
									console.log("Error while sharing Mediabook on email Error:", err);
									return callback("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
								}
								// if (mediabook) {
								// 	mb = mediabook;
								// }
								//callback(err, token);
							});
						}
						else{
							var exp = new Date();
							exp.setDate(exp.getDate() + 1);
							MediabookModel.findOneAndUpdate({_id: id}, 
								{ 
									$set: {
										["shares.$[outer].mail"]: mailing._id,
										["shares.$[outer].email"]: recipientEmail,
										["shares.$[outer].isRegistered"]: 0,
										["shares.$[outer].token"]: token,
										["shares.$[outer].exp_on"]: exp,
										["shares.$[outer].isvalidemail"]: false
									} 
								},
								{ 
								"arrayFilters": [{ "outer.email": recipientEmail }]
								},
								function (err, mediabook) {
								if(err){
									console.log("Error while sharing Mediabook on email Error:", err);
									return callback("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
								}
								 
								// if (mediabook) {
								// 	mb = mediabook;
								// }
								//callback(err, token);
							});
						}


						console.log("Skipping: Email Address is not valid", recipientEmail);
						nextMail();

				});
			 
			}
			]);
				}
		
			
			}, function (err, status) {
			console.log('Processed: All', error);
			cb(error, statusCode, mb);
		});
	}], function (err, statusCode, mediabook) {
		// Send response
		if(err){
			return res.status(statusCode).json({status: "error", message: err});
		}
		res.json({status :"success", message: "Mediabook shared successfully.", data: mediabook});
	});
}

function updateMediaBookCoverImage(req, res, next) {
	var {image} = req.body, {id} = req.params;
	Image.findOne({_id: image}, function (err, imageDetails) {
		if (err || !imageDetails) {
			console.log("Error: Image not found for cover image", err);
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({status: "error", message: "Image not found to set as Cover Image."});
		}
		else {
			if (imageDetails.picture) {
				MediabookModel.findOneAndUpdate({_id: id}, {cover: imageDetails.picture, cover_ref: imageDetails._id}, {new: true}, function (err, mediabook) {
					if (err) {
						console.log("Error: Updating cover image for Mediabook", id, err);
						return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: "error", message: "Couldn't set Cover Image. Some error occured."});
					}
					res.json({status: "success", data: mediabook, message: "Cover Image set successfully"});
				});
			}
			else {
				console.log("Error: Image url not found for cover image", err);
				return res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "Image not found to set as Cover Image."});
			}
		}
	});
}

function updateSequence(req, res, next) {
	var items = req.body, itemIndex = 1;
	async.eachSeries(items, function (itemId, nextItem) {
		async.waterfall([function (cb) {
			// update Sequence
			MediabookItemModel.findOneAndUpdate({_id: itemId }, {$set: {seq: itemIndex }}, {new: true}, function (err, mbItem) {
				if(err){
					console.log("Update Sequence API Error:", err);
					return cb("Error while updating Mediabook Item", HttpStatus.UNPROCESSABLE_ENTITY)
				}
				cb(null, mbItem);
			});
		}, function (mbItem, cb) {
			if (itemIndex == 1 && mbItem.type!='PRO') {
				Image.findOne({_id: mbItem.ref_id}, function (err, imageDetails) {
					if (err || !imageDetails) {
						console.log("Error: Image not found for cover image", err);
						return cb("Image not found to set as Cover Image.", HttpStatus.UNPROCESSABLE_ENTITY)
					}
					else {
						if (imageDetails.picture) {
							MediabookModel.findOneAndUpdate({_id: mbItem.mediabook}, {cover: imageDetails.picture, cover_ref: imageDetails._id}, {new: true}, function (err, mediabook) {
								if (err) {
									console.log("Error: Updating cover image for Mediabook", id, err);
									return cb("Couldn't set Cover Image. Some error occured.", HttpStatus.INTERNAL_SERVER_ERROR);
								}
								console.log("Cover Image set successfully");
								cb();
							});
						}
						else {
							console.log("Error: Image url not found for cover image", err);
							return cb("Image not found to set as Cover Image.", HttpStatus.BAD_REQUEST)
						}
					}
				});
			}
			else
				cb();
		}], function (err, stCode) {
      itemIndex++;
			if (err) {
				return nextItem({message: err, status: stCode});
			}
			nextItem();
		});
	}, function (err) {
		if (err) {
			return res.status(err.status).json({status :"success", message: err.message });
		}
		res.json({status :"success", message: "Sequence updated successfully." });
	});
}

function listMediabookItems(req, res, next) {
	var mediaItemId = req.params.id, page = req.params.page || 1;
	var mediabookId = req.params.mbid, 
		condition = { mediabook: mongoose.Types.ObjectId(mediabookId), active: true };
	if (mediaItemId && mediaItemId !== "0") condition['_id'] = mediaItemId;
	var typesFilter = req.query.type, stagingonly = req.query.stagingonly;
	if (typesFilter) condition['type'] = typesFilter.indexOf(",") > -1? {$in: typesFilter.split(',').map(function(t){return t.trim()}) }: typesFilter;
	async.waterfall([function (cb) {
		var mbCond = {
			_id: mediabookId
		};
		if (req.user) {
			mbCond['$or'] = [{
				created_by: req.user._id
			}, {
				private: false
			}, {
				'sharing.user': req.user._id
			}];
		}
		if (req.email) {
			mbCond['$or'] = [{'shares.email': req.email}];
		}
		MediabookModel.findOne(mbCond)
						.populate({path: "created_by", select: commonConfig.UserDefaultFields})
						.lean().exec(function (err, mb) {
			if(err){
				console.log("List Mediabook Items API Mediabook check access Error:", err);
				return res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "Error occured: No Mediabook Items found"});
			}
			if (!mb){
				return res.status(HttpStatus.FORBIDDEN).json({status: "error", message: "You don't have access to this Mediabook."});
			}
			else
				cb(null, mb);
		});
	}, 
	function(mb, cb){
		var role =  mb.created_by.role;
		if(role === 'pro-basic' || role === 'pro-premium'){
			Provider.findOne({_id: mb.created_by._id})
			.populate({
				path: "business",
				model: "Business",
				populate: [
					{
					  path: "name",
					  model: "BusinessNames",
					  select: "name"
					},
				  ]
			  })
			  .lean().exec(function (err, result) {
				if(err){
					console.log("List Mediabook Items API Mediabook check access Error:", err);
					return res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "Error occured: No Mediabook Items found"});
				}
				else{
					console.log(result);
					mb.display_name = result && result.business && result.business.name.name;
					cb(null, mb);
				}
			});
		}
		else {
			mb.display_name = mb.created_by.first_name + ' ' + mb.created_by.last_name.charAt(0).toUpperCase() + '.';
			cb(null, mb);
		}
	},
	// function (mb, cb) {
	// 	if(!req.user) {
    //   		cb(null, mb, []);
	// 	}
	// 	Image.find({author_id: req.user._id, image_status: "Staging", image_type: "Upload"}, {title: 1, subject: 1, description: 1, promotion_title: 1,tags:1}, function(err, images){
	// 		if (err) {
	// 			console.log("Staging Image Fetch Error:", err);
	// 			return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook Items found"});
	// 		}
	// 		else {
	// 			var imageIds = [];
	// 			if(images) {
	// 				imageIds = images.map(function (image) {
	// 					return image._id.toString();
	// 				})
	// 			}
	// 			cb(null, mb, imageIds);
	// 		}
	// 	});
	// }, 
	function (mb, cb) {
		// 1. All(When owner of MB fetch)
		// No need to do anything

		// 2. Staging(When ower of MB in upload process)
		// if (stagingonly) {
		// 	if (imageIds.length > 0) {
		// 		condition["ref_id"] = {$in: imageIds};
		// 	}
		// 	else {
		// 		return cb(null, mb, []);
		// 	}
		// }
		// 3. Published(When other user/pro access)
		// if (imageIds.length > 0 && !mb.created_by._id.equals(req.user._id)) {
		// 	condition["ref_id"] = {$nin: imageIds};
		// }

		
		MediabookItemModel.find(condition, 
			{content: 1, image_url: 1, notes: 1, type: 1, subject: 1, desc: 1, uploaded: 1, seq: 1, 
			 shared_by: 1, mediabook: 1, sharing: 1, shares: 1, created: 1, updated: 1, ref_id: 1, link: 1})
			 .populate([{path:'link',populate:{path:'mediabook',model:'Mediabook'}}
	,{path:'mediabook',model:'Mediabook'}])
			.sort({seq : 1,created:-1})
			.skip(commonConfig.listMediabookItemsPerPage * (page - 1))
			.limit(commonConfig.listMediabookItemsPerPage)
			.lean()
			.exec(function (err, results) {
			if(err){
				console.log("List Mediabook Items API Error:", err);
				return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook Items found"});
			}
			else {
				cb(null, mb, results);
			}
		});
	},
	function (mb, mbItems, cb) {
		let conditions = {is_deleted: false}

		if (stagingonly) {
			conditions["status"] = "Staging";
		}
		async.eachOf(mbItems, 
			function(item, index, next){
				conditions["_id"] = mongoose.Types.ObjectId(item.ref_id);
				Image.findOne(conditions)
				.populate({path: "author_id", select: commonConfig.UserDefaultFields})
				.exec(
					async function (err, result) {
						if (result) {
							mbItems[index].is_like = _.some(result.exp_like, { user_id: (req.user && req.user._id), is_like: true });
							mbItems[index].likeCount = result.total_like;
							mbItems[index].commentCount = result.total_comment;
							mbItems[index].promotion_title = result.promotion_title;
							mbItems[index].author = result.author_id;
							mbItems[index].tags = result.tags;
							mbItems[index].status = result.image_status;
						}
						let ref_ids = [];
						for (let i = 0; i < mbItems.length; i++) {
							if (mbItems[i].type == "PRO") {
								ref_ids.push(mongoose.Types.ObjectId(mbItems[i].ref_id));
							}
						}
						 
						const user = await User.aggregate([
							{
							  '$match': {
								'_id': {
								  '$in': ref_ids
								}
							  }
							}, {
							  '$lookup': {
								'from': 'mediabooks', 
								'localField': '_id', 
								'foreignField': 'created_by', 
								'as': 'result'
							  }
							}, {
							  '$project': {
								'_id': 1, 
								'picture':1,
								'business': 1, 
								'result': {
								  '$filter': {
									'input': '$result', 
									'cond': {
									  '$eq': [
										'$$mediabook.name', 'About Us'
									  ]
									}, 
									'as': 'mediabook'
								  }
								}
							  }
							}, {
							  '$project': {
								'business': 1, 
								'mediaBook': {
								  '$arrayElemAt': [
									'$result._id', 0
								  ]
								}
							  }
							}, {
							  '$lookup': {
								'from': 'mediabookitems', 
								'localField': 'mediaBook', 
								'foreignField': 'mediabook', 
								'as': 'result'
							  }
							}, {
							  '$project': {
								'business': 1, 
								'result': {
								  '$filter': {
									'input': '$result', 
									'cond': {
									  '$eq': [
										'$$mediabookitem.active', true
									  ]
									}, 
									'as': 'mediabookitem'
								  }
								}
							  }
							}, {
							  '$project': {
								'business': 1, 
								'result': {
								  '$filter': {
									'input': '$result', 
									'as': 'num', 
									'cond': {
									  '$eq': [
										'$$num.seq', 1
									  ]
									}
								  }
								}
							  }
							}, {
							  '$lookup': {
								'from': 'businesses', 
								'localField': 'business', 
								'foreignField': '_id', 
								'as': 'business'
							  }
							}, {
							  '$project': {
 								'result': 1, 
								'business': '$business.tagline'
							  }
							}
						  ]).exec();
						 
						for (let i = 0; i < mbItems.length; i++) {
							//mbItems[i].image_url = mbItems[i].image_url.replace(process.env.AWS_IMAGE_URL,process.env.AWS_IMAGE_URL_1500);
							if (mbItems[i].type == "PRO") {
								for (let j = 0; j < user.length; j++) {
									
									 
									if (mbItems[i].ref_id.toString() == user[j]._id.toString()) {
										 
										mbItems[i].image_url = user[j]?.result[0]?.image_url;
										mbItems[i].title = user[j]?.result[0]?.title;
										mbItems[i].description = user[j]?.result[0]?.desc;
										mbItems[i].tagline = user[j]?.business[0];
										let author = await User.aggregate([
											{
											  $match:
												{
												  _id: mongoose.Types.ObjectId(user[j]?._id),
												},
											},
											{
												$project: {
												  "first_name": 1,
												  "last_name": 1,
												  "email": 1,
												  "picture": 1,
												  "status": 1,
												  "is_deleted": 1,
												  "role": 1,
												  "_id":1,
												  "email_verify": 1,
												  "username": 1,
												},
											  },
										  ]);
										 
										  
										  if(author && author!=undefined && author.length>0){
										   author[0].picture_url= urljoin(process.env.IMAGE_THUMB_URL,author[0].picture);
										   mbItems[i].author = author[0];
										  }
										
										  
										    
									}
								}
							}
						}
						let getData = async () => {
							return await new Promise((resolve, reject) => {
								if (mbItems[index]?.type == 'IMG') {
									request.get(
										{
											url: process.env.ANGULAR_URL + "magazine/wp-apis.php?type=story_details&title=" + mbItems[index]?.content
										},
										(err, httpResponse, data) => {
											if (err || httpResponse.statusCode != 200) {
												return reject(err)
											}
											data = JSON.parse(data)
											User.findOne({
												_id: mongoose.Types.ObjectId(data?.search_result?.uid)
											}, (err, user) => {
												if (err) {
													return reject(err)
												}
												if (user) {
													data.author = user;
												}
												resolve(data)
											}).select(commonConfig.UserDefaultFields)
										},
									)
								}
								else {
									resolve(null);
								}
							})
						}
						getData().then((data) => {
							mbItems[index].story_url = data?.search_result?.guid;
							mbItems[index].story_author = data?.author;
							//mbItems[index].commentCount = data?.search_result?.comment_count ? parseInt(data?.search_result?.comment_count) : 0;
							//mbItems[index].likeCount = data?.search_result?.likes_count ? parseInt(data?.search_result?.likes_count) : 0;
								if(data && data.search_result && data.search_result.comment_count && data.search_result.comment_count>0){
								mbItems[index].commentCount = parseInt(data?.search_result?.comment_count);
									
							}
							if(data && data.search_result && data.search_result.likeCount && data.search_result.likeCount>0){
								mbItems[index].likes_count = parseInt(data?.search_result?.likes_count);
									
							}
							mbItems[index].image_url = mbItems[index].image_url.replace(process.env.AWS_IMAGE_URL,process.env.AWS_IMAGE_URL_1500).replace("thumb/800X800/","").replace("thumb/458X280/","").replace("thumb/375X250/","");
							

							let dec = data?.search_result?.post_content.replace(/(<([^>]+)>)/gi, "").replace(/\s+/g, " ").trim();
							if(data.search_result.post_excerpt!=""){
								dec=data.search_result.post_excerpt;
							}
							mbItems[index].desc = dec.length > 200 ? dec.slice(0, 200) + "..." : dec;
							next();
						}).catch((err) => {
							next();
						})
					}
				);
			},
			function(err, results){
				if(err){
					console.log("Fetch like and comments Error:", err);
					return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook Items found"});
				}
				else{
					cb(null, mb, mbItems);
				}
			}
		);
	},
	function (mb, mbItems, cb) {
		let imageIds = [], storyPresent = [];
		mbItems.map((data)=> {
			if (!ObjectID.isValid(data.ref_id)) {
				storyPresent.push(data.ref_id);
			}
			else
				imageIds.push(data.ref_id)
		})
		// var storyPresent = imageIds.filter(i=> !ObjectID.isValid(i));
		Image.findOne({_id : {$in : imageIds},  is_gallery : true }, {}, function(err, data){
			if(err){
				console.log("List Mediabook Items Mixcontent check API Error:", err);
				return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook Items found"});
			}
			var isMixedContent = data || storyPresent > 1;
			//console.log(" DATA :>> ", data)
			cb(null, mb, mbItems, isMixedContent);
		})

	}], function (err, mb, results, isMixedContent) {
		if (err) {
			return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook Items found"});
		}
		res.json({status :"success", data: results, mediabook: mb, mixContent : (isMixedContent ? true : false) });
	});
}

function createMediabookItem(req, res, next) {
	var saveData={};
	var reqData = req.body, mediabookId = req.params.mbid, item = {};
	if (reqData && reqData.content) {
		item.content = reqData.content;
	}
	if (reqData && reqData.image_url) {
		item.image_url = reqData.image_url;
	}
	if (reqData && reqData.subject) {
		item.subject = reqData.subject;
	}
	if (reqData && reqData.desc) {
		item.desc = reqData.desc;
	}
	if (reqData && reqData.type) {
		item.type = reqData.type;
	}
	if (reqData && reqData.notes) {
		item.notes = reqData.notes;
	}
	if (reqData && reqData.ref_id) {
		item.ref_id = reqData.ref_id;
	}
	if (reqData && !reqData.created_by) {
		item.created_by = req.user._id;
	}
	if (!item.mediabook) {
		item.mediabook = mediabookId;
	}
	async.waterfall([function (cb) {
		if (!item.ref_id) {
			return cb(null);
		}
		// var condition = {mediabook: mediabookId, ref_id: item.ref_id, active: true};
		// if(item.ref_id=="63fc9b806e04085e689e1c09")
		// {
		// 	condition['content']=item.content;
		// }
		// MediabookItemModel.findOne(condition, function (err, mbItem) {
		// MediabookItemModel.findOne({mediabook: mediabookId, ref_id: item.ref_id, active: true}, function (err, mbItem) {
		// 	if (err) {
		// 		console.log("Error: Check duplicate ", err);
		// 		return cb("Error while checking for duplicate Mediabook Item", HttpStatus.UNPROCESSABLE_ENTITY);
		// 	}
		// 	cb(null, mbItem);
		// });
		MediabookItemModel.aggregate([
			{
			  $match: {
				mediabook: ObjectID(mediabookId),
			  },
			},
			{
			  $facet: {
				count: [
				  {
					$count: "count",
				  },
				],
				c: [
				  {
					$match: {
					  active: true,
					  ref_id: item.ref_id,
					},
				  },
				],
			  },
			},
			{
			  $project: {
				count: {
				  $ifNull: [
					{ $arrayElemAt: ["$count.count", 0] },
					0,
				  ],
				},
				mbItem: {
				  $arrayElemAt: ["$c", 0],
				},
			  },
			},
		  ], function (err, mbItems) {
			if (err) {
				console.log("Error: Check duplicate ", err);
				return cb("Error while checking for duplicate Mediabook Item", HttpStatus.UNPROCESSABLE_ENTITY);
			}
			cb(null, mbItems);
		  })
	}, function (mbItems, cb) {
		const { count, mbItem } = mbItems[0];
		// seq management when adding new item it will be added beside the cover item
		item.seq = count > 0 ? 2 : 1;
		if (mbItem && mbItem._id) {
		
			return cb("Same Mediabook Object is already in your Mediabook.", HttpStatus.BAD_REQUEST);
		}
		MediabookItemModel.updateMany({mediabook: mediabookId, seq: {$gte: item.seq}}, {$inc: {seq: 1}}, function (err, data) {
			if (err) {
				console.log("Error: Update seq", err);
				return cb("Error while updating Mediabook Item seq", HttpStatus.UNPROCESSABLE_ENTITY);
			}
		})
		var mediabookItem = new MediabookItemModel(item);
		mediabookItem.save(function (err, mbitem) {
			if(err){
				 
				console.log("Create Mediabook API Error:", err);
				return cb("Error while creating Mediabook Item", HttpStatus.UNPROCESSABLE_ENTITY);
			}
			cb(null, mbitem);
		});
	},	
	function(mbitem,cb){
		var cond = { mediabook: mongoose.Types.ObjectId(mediabookId), active: true };
		MediabookItemModel.find(cond, 
			{ ref_id: 1})
			.sort({seq : 1})
			.lean()
			.exec(function (err, results) {
			if(err){
				console.log("List Mediabook Items API Error:", err);
				return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook Items found"});
			}
			else {
				//update images 
				let searchids = results.map(id => id.ref_id);
				console.log('abid');
				console.log(searchids);
				Image.updateMany({_id : {$in : searchids}}, 
				{ $set: {ads_seq:0} },
				function(err, data) {
					if (err) {
						return res.status(HttpStatus.BAD_REQUEST).send({
							error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
							reply: "Something went Wrong."
						});
					}
					cb(null, mbitem);
				}
			);
				
			}
		});
		cb(null, mbitem);
	},
	function (mbItem, cb) {

		if (item.subject && item.desc) {
			 saveData = {subject: item.subject,image_mb_status:reqData.mbStatus, description: item.desc,user_id: req.user._id,image_status:"Published", image_id: item.ref_id, type: (item.type == "XP")? "XP": "image", saves: 1, page: 'Mediabooks'};
			
		}
		else
	 	 saveData = {user_id: req.user._id,image_mb_status:reqData.mbStatus, image_id: item.ref_id, type: (item.type == "XP")? "XP": "image", saves: 1, page: 'Mediabooks'};
			

		if(req.user.role == 'pro-basic' || req.user.role == 'pro-premium'){
			BusinessModel.findOne({user: req.user._id}).populate('name').exec(function (err, business) {
				if(err) {
					console.log('Error: Failed to fetch PRO User details', err);
					return cb("Error: Something went wrong. Failed to fetch PRO details", HttpStatus.INTERNAL_SERVER_ERROR);
				} else {
					if(business && business.name.name){
						saveData.promotion_title = business.name.name;
						saveData.label_link = `${process.env.ANGULAR_URL}pro/user/${req.user.username}`;
					}
					cb(null, mbItem);
				}
			});
		}
		else
			cb(null, mbItem);
	},  function (item, cb) {
		if (item.type == "IMG" || item.type == "XP") {
			var image_status = "Published";//(req.user.role == 'pro-basic' || req.user.role == 'pro-premium')? "Published": "Private";
		 
		ImageCtrl.updateImageSaveShare(item.ref_id, 'save', saveData, function (err, imageData) {
					if(err){
						console.log("Error while updating Image/XP saves count:", err);
						return cb("Some error occured. While updating save counts ", HttpStatus.INTERNAL_SERVER_ERROR);
					}
	

						
					Image.findOneAndUpdate({_id: item.ref_id}, saveData, {new: true}, function (err, img) {
						if (err) {
							console.log("Update Mediabook Item/Image Status API Error:", err);
							return cb("Error while updating Mediabook Ref Image", HttpStatus.UNPROCESSABLE_ENTITY);
						}
						cb(null, null, item);
					});


			});
		}
		else {
			cb(null, null, item);
		}
	}], function (err, status, newItem) {
		if (err) {
			return res.status(status).json({"status" :"error", "message": err});
		}
		res.json({status :"success", data: newItem});
	});
}


function saveWpImage(data){
	const img_id = data._id;
	var formData1 = {
		title: data.subject,
		content: data.description,
		tags: data.tags,
		provider_name: data.promotion_title,
		image_125: data.picture_125_url,
		image_375: data.picture_thumb_url,
		image_458: data.picture_458_280_url,
		image_800: data.picture_800_url,
		image_1500: data.picture_1500_url,
		image_id: img_id.toString(),
		image_seq: data.seq,
		dimension: data.dimensions,
		file_type: data.file_type,
		label: data.promotion_title,
		label_link: data.label_link,
		status: "inherit" //  The old value is "closed"
	};
	request.post({url:process.env.WP_API_URL+'/wp-apis.php?type=imageuploader', form: formData1},function(err, httpResponse, body) {
		if(err){
			console.log(err);
		}
		else {
			console.log("Mediabook image info updated in WP app successfully.");
		}
	});
}

function updateMediabookItem(req, res, next) {
	var reqData = req.body, mediabookId = req.params.mbid, itemId = req.params.id, update = {}, imageUpdate = {}, image_status = (req.user.role == 'pro-basic' || req.user.role == 'pro-premium')? "Published": "Private";
	update.notes = reqData && reqData.notes ? reqData.notes : '';
	if (reqData && reqData.subject) {
		update.subject = reqData.subject;
	}
	if (reqData && reqData.desc) {
		update.desc = reqData.desc;
	}
	if (update.subject && update.desc) {
		imageUpdate = {subject: update.subject, description: update.desc, image_status: image_status,image_mb_status:reqData.mbStatus}
	}

	if (reqData && reqData.tags) {
		if (typeof reqData.tags !== "string") {
			reqData.tags = reqData.tags.toString();
		}
		imageUpdate['tags'] = reqData.tags;
	}
	if (Object.keys(update).length > 0) {
		async.waterfall([
			function (cb) {
				MediabookItemModel.findOneAndUpdate({_id: itemId, mediabook: mediabookId, active: true}, update, {new: true}, function (err, doc) {
					if(err){
						console.log("Update Mediabook Item Error:", err);
						return cb("Error while updating Mediabook Item", HttpStatus.UNPROCESSABLE_ENTITY);
					}
					cb(null, doc)
				});
			}, 
			function (mbItem, cb) {
				if(req.user.role == 'pro-basic' || req.user.role == 'pro-premium'){
					BusinessModel.findOne({user: req.user._id}).populate('name').exec(function (err, business) {
						if(err) {
							console.log('Error: Failed to fetch PRO User details', err);
							return cb("Error: Something went wrong. Failed to fetch PRO details", HttpStatus.INTERNAL_SERVER_ERROR);
						} else {
							if(business && business.name.name){
								imageUpdate.promotion_title = business.name.name;
								imageUpdate.label_link = `${process.env.ANGULAR_URL}pro/user/${req.user.username}`;
							}
							cb(null, mbItem);
						}
					});
				}
				else
					cb(null, mbItem);
			}, 
			function (mbItem, cb) {
					if (update.subject && update.desc) {
					Image.findOneAndUpdate({_id: mbItem.ref_id, author_id: req.user._id}, imageUpdate, {new: true}, function (err, img) {
						if (err) {
							console.log("Update Mediabook Item/Image Status API Error:", err);
							return cb("Error while updating Mediabook Ref Image", HttpStatus.UNPROCESSABLE_ENTITY);
						}
						//saveWpImage(img);
						cb();
					})
				}
				else
					cb();

			}], 
			function (err, status, newItem) {
				if(err){
					console.log("Update Mediabook Item API Error:", err);
					return res.status(status).json({ status :"error", message: err});
				}
				res.json({status :"success", message: "Mediabook Item updated successfully." });
			}
		);
	}
	else
		res.status(HttpStatus.BAD_REQUEST).json({ status :"error", message: "Nothing to update. Request body is required."});
}

function deleteMediabookItem(req, res, next) {
	var items = req.params.id, mediabookId = req.params.mbid, update = {};
	if (!items) {
		return res.status(HttpStatus.BAD_REQUEST).json({ status :"error", message: "Items are not selected to delete. Please check the request."});
	}

	items = items.indexOf(",") > -1? {$in: items.split(',').map(function(t){return t.trim()}) }: items;

	if (Array.isArray(items)) {
		cond = {_id: {$in: items}, mediabook: mediabookId, active: true};
	}
	else {
		cond = {_id: items, mediabook: mediabookId, active: true};
	}
	async.waterfall(
		[
			function(cb) {
				MediabookItemModel.find(cond, {_id: 1, ref_id: 1}, cb);
			},
			function(mbitems, cb){
				var imageIds = mbitems.map(function(mbi){ return mongoose.Types.ObjectId(mbi.ref_id) });
				Image.update({ _id:{ $in:imageIds } }, {is_deleted: true}, {multi: true}, function (err, docs) {
					if(err){
						cb(err);
					}
					else {
						cb();
					}
				});
			},
			function(cb){
				MediabookItemModel.update(cond, {active: false}, {multi: true}, function (err, docs) {
					if(err){
						cb(err);
					}
					else {
						cb()
					}
				});
			}
		],
		function(err, result){
			if(err){
				console.log("Delete Mediabook Items API Error:", err);
				return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({ status :"error", message: "Items are not deleted."});
			}
			res.json({status :"success", message: "Items(s) removed." });
		}
	);
	
}

function copyMediabookItem(req, res, next) {
	var { items, mediabookId } = req.body, itemIds = items.reduce(function (ac, i) {
		ac[i._id] = i.notes || "";
		return ac;
	}, {}),	condition = {_id: {$in: Object.keys(itemIds)}}, newItems = [];

	MediabookItemModel.find(condition, {content: 1, image_url:1, subject:1, desc: 1, type: 1, notes:1, ref_id: 1}).lean().exec(function (err, docs) {
		if(err){
			console.log("Copy Mediabook Items API Error:", err);
			return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook Items found to copy."});
		}
		async.each(docs, function (item, nextItem) {
			var {_id, ...mbItem} = item
			mbItem.created_by = req.user._id;
			mbItem.mediabook = mediabookId;
			if (itemIds[_id] && itemIds[_id]  != "")
				mbItem.notes = itemIds[_id] ;
			mbItem.active = true;
			mbItem.uploaded = false;
			mbItem.seq = docs.indexOf(item) + 1;
			mbItem.copy_ref = _id;

			MediabookItemModel.findOne({mediabook: mediabookId, ref_id: mbItem.ref_id, active: true}, function (err, mbitem) {
				if (err) {
					console.log("Error: Check duplicate for copy", err);
					return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({status: "error", message: "Error while checking for duplicate Mediabook Item. No Mediabook Items has been copied."});
				}
				if (!mbitem || !mbitem._id) {
					newItems.push(mbItem);
				}
				nextItem();
			});
		}, function (err) {
			MediabookItemModel.insertMany(newItems, function (err, mbItems) {
				if(err){
					console.log("Copy Mediabook Items API Error:", err);
					return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: "error", message: "No Mediabook Items has been copied."});
				}
				res.json({status :"success" , data: mbItems });
			})
		});
	});
}

function emailShareMediabookItems(req, res, next) {
	var {emails, subject, message} = req.body, {mbid, id} = req.params;
	async.waterfall([function (cb) {
		// Get Mediabook Info
		var condition = {_id: mbid, active: true, $or:[{created_by: req.user._id},{"sharing.user": req.user._id}]};
		MediabookModel.findOne(condition, {default: 1, private: 1, name: 1, created: 1, updated: 1, created_by: 1}).populate({path: "created_by", select: commonConfig.UserDefaultFields}).lean().exec(function (err, mediabook) {
			if(err){
				console.log("List Mediabook Error:", err);
				return cb("No Mediabook found", HttpStatus.NO_CONTENT);
			}
			if (!mediabook) {
				return cb("No Access to Mediabook", HttpStatus.FORBIDDEN);
			}
			cb(null, mediabook);
		});
	}, function (mb, cb) {
		MediabookItemModel.findOne({_id: id, active: true}, {_id: 0, type: 1, subject: 1, image_url: 1, ref_id: 1, content:1}).lean().exec(function (err, item) {
			if (err) {
				console.log("Get Mediabook Item Error:", err);
				return cb("No Mediabook Object found", HttpStatus.NO_CONTENT);
			}
			if (!item) {
				return cb("No Mediabook Object found", HttpStatus.NO_CONTENT);
			}
			cb(null, mb, item);
		});
	}, function (mb, mbItem, cb) {
		// Save message in mailing
		var mailingData = {
			sub: subject,
			message: message,
			sender: req.user._id,
			recps: emails.split(","),
			type: "Mediabook Object " + mbItem.type
		};
		if (mbItem.type == 'IMG' || mbItem.type == 'XP') {
			mailingData['image'] = mbItem.ref_id;
		}
		if (mbItem.type == 'ST') {
			mailingData['story'] = mbItem.ref_id;
		}
		if (mbItem.type == 'CON') {
			mailingData['cnvrsn'] = mbItem.ref_id;
		}
		var mail = new MailingModel(mailingData);
		mail.save(function (err, mailing) {
			if(err){
				console.log("Save mailing details Error:", err);
				return cb("Error while saving Mailing details", HttpStatus.INTERNAL_SERVER_ERROR);
			}
			cb(null, mb, mbItem, mailing);
		});
	}, function (mb, mbItem, mailing, cb) {
		// Generate url to share for each recipient and send mail
		var recipients = emails.split(",").map(function (e) {
			return e.trim();
		}), error = null, statusCode = null, sharedWith = [];

		var item_link = "";
		if (mbItem.type == 'IMG' || mbItem.type == 'XP') {
			item_link = `${process.env.ANGULAR_URL}image-gallery/${mbItem.ref_id}`;
		}
    if (mbItem.type == 'PRO') {
      item_link = `${process.env.ANGULAR_URL}pro/user/${mbItem.content}`;
    }
		if (mbItem.type == 'ST') {
			item_link = `${process.env.WP_API_URL}${mbItem.content}`;
		}
		if (mbItem.type == 'CON') {
			item_link = `${process.env.BB_API_URL}/topic/${mbItem.ref_id}`;
		}
		async.eachSeries(recipients, function (recipientEmail, nextMail) {
			if (FUNC.validateEmail(recipientEmail)) {
        User.findOne({_id: req.user._id})
          .populate({
            path: 'business',
			model: "Business",
            populate: [{
              path: 'name',
              model: 'BusinessNames'
            }]
          })
          .exec(function (err, ud) {
            if (err) {
              console.log('Error: share email', err);
              return cb("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
            }
            var emailData = {
              item_link: item_link,
              title: mbItem.subject,
              type: commonConfig.MediabookObjectTypes[mbItem.type],
              image_url: mbItem.image_url,
              message: message,
              sender: `${ud.first_name} ${ud.last_name ? ud.last_name.charAt(0).toUpperCase() + '.' : ''}`,
              bgColor: '#3AA757'
            };
			var emailTemplates="emails/share_email_user";	
			ud=JSON.parse(JSON.stringify(ud));
            if (['pro-basic', 'pro-premium'].indexOf(ud.role) > -1) {
              if (ud.business && ud.business.name && ud.business.name.name) {
                emailData['sender'] = ud.business.name.name;
                emailData['bgColor'] = '#3AA757';
				emailData['tagline'] = ud.business.tagline;

              }
			  emailTemplates="emails/share_email";
            }
            FUNC.sendMail(emailTemplates, subject, recipientEmail, emailData, function (err) {
              if (err) {
                console.log('Error: share email', err);
                return cb("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
              }
              console.log('Mail: Sent.');
              sharedWith.push({mail: mailing._id, email: recipientEmail});
              nextMail();
            });
					});
			}
			else {
				console.log("Skipping: Email Address is not valid", recipientEmail);
				nextMail();
			}
		}, function (error, status) {
			console.log('Processed: All', error);
			MediabookItemModel.findOneAndUpdate({_id: id}, {$addToSet: {shares: {$each: sharedWith}}}, {new: true}, function (err, item) {
				if(err){
					console.log("Error while sharing Mediabook on email Error:", err);
					return cb("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
				}
				if (item) {
					return cb(null, item);
				}
				cb(err, status);
			})
		});
	}, function (item, cb) {
		if ((item.type == "IMG" || item.type == "XP") && item.ref_id) {
			var shareData = {user_id: req.user._id, image_id: item.ref_id, type: (item.type == "XP")? "XP": "image", shares: 1, page: 'Mediabooks'};
			ImageCtrl.updateImageSaveShare(item.ref_id, 'share', shareData, function (err, imageData) {
					if(err){
						console.log("Error while updating Image/XP shares count:", err);
						return cb("Some error occured. While updating share counts ", HttpStatus.INTERNAL_SERVER_ERROR);
					}
					cb(null, null, item);
			});
		}
		else {
			cb(null, null, item);
		}
	}], function (err, statusCode, mediabookItem) {
		// Send response
		if(err){
			return res.status(statusCode).json({status: "error", message: err});
		}
		res.json({status :"success", message: "Mediabook Object shared successfully.", data: mediabookItem});
	});
}

function getImageList(req, res, next) { //'IMG', 
	MediabookItemModel.find({mediabook : req.params.id, type: {$in:['XP','PRO','IMG']}, active: true}, {ref_id: 1,type: 1,image_url:1,subject:1,mediabook:1,created_by:1,desc:1,content:1,seq:1})
	.populate('mediabook', 'name')
	.populate('created_by', commonConfig.UserDefaultFields)
	.sort({seq : 1}).lean().exec(function (err, docs) {
		if(err){
			console.log("Copy Mediabook Items API Error:", err);
			return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook Items found to copy."});
		}
		let ids = [];
		docs.map(mediabookItemObj => {
			let obj ={
				ref_id: mediabookItemObj.ref_id,
				type: mediabookItemObj.type,
				content: mediabookItemObj.content,
				seq: mediabookItemObj.seq
			}
			ids.push(obj)
		});
		let searchids = ids.map(id => id.ref_id);
		// get promotion data
		Image.find({_id: {$in : searchids}, image_status: {$ne: 'Staging'}} , null, {sort: {'created': -1}}, function(err, result) {
			if (err) return next(err);
			let finalresult = [];
			ids.map((id)=>result.map(img => img._id == id ? finalresult.push(img) : ''))
			// ids.map((id) => {
			// 	result.map(img => {
			// 		if (img._id == id.ref_id) {
			// 			let tmp = img.toObject();
			// 			tmp['type'] = id.type;
			// 			tmp['content'] = id.content;
			// 			tmp['seq'] = id.seq;
			// 			finalresult.push(tmp)
			// 		}
			// 	})
			// })
			console.log('ids :>> ', ids);
			finalresult = ids.map((data)=>{
				const isImage = result?.find((value)=>value._id == data.ref_id)
				if(isImage){
					return {...isImage.toObject(),type:data.type,content:data.content,seq:data.seq}
				}else{
					return data
				}
			})
			let pros = docs.filter((item) => item.type == 'PRO');
			let ref_ids = pros.map((item) => new mongoose.Types.ObjectId(item.ref_id));
			// let stories = docs.filter((item) => item.type == 'IMG');
			// for(let i = 0; i < stories.length; i++) {
			// 	for(let j=0;j<result.length;j++) {
			// 		if(stories[i]?.ref_id == result[j]?._id) {
			// 			stories.splice(i, 1);
			// 			i--;
			// 		}
			// 	}
			// } 
			// stories.forEach((item) => {
			// 	let imgData = {
			// 		subject: item.subject,
			// 		title: item.image_url.replace(/.*\//, ''),
			// 		picture_1500_url: item.image_url,
			// 		"commentCount": 0,
			// 		"likeCount": 0,
			// 		"author_id": item.created_by,
			// 		"description": item.desc,
			// 		"type":"IMG",
			// 		"_id": item._id,
			// 		"content" : item.content,
			// 		"seq" : item.seq
			// 	}
			// 	finalresult.push(imgData)
			// })
			User.aggregate([
				{
				  '$match': {
					'_id': {
					  '$in': ref_ids
					}
				  }
				}, {
				  '$lookup': {
					'from': 'mediabooks', 
					'localField': '_id', 
					'foreignField': 'created_by', 
					'as': 'result'
				  }
				}, {
				  '$project': {
					'_id': 1, 
					'result': {
					  '$filter': {
						'input': '$result', 
						'cond': {
						  '$eq': [
							'$$mediabook.name', 'About Us'
						  ]
						}, 
						'as': 'mediabook'
					  }
					}
				  }
				}, {
				  '$project': {
					'mediaBook': {
					  '$arrayElemAt': [
						'$result._id', 0
					  ]
					}
				  }
				}, {
				  '$lookup': {
					'from': 'mediabookitems', 
					'localField': 'mediaBook', 
					'foreignField': 'mediabook', 
					'as': 'result'
				  }
				}, {
				  '$project': {
					'result': {
					  '$filter': {
						'input': '$result', 
						'cond': {
						  '$eq': [
							'$$mediabookitem.active', true
						  ]
						}, 
						'as': 'mediabookitem'
					  }
					}
				  }
				}
			  ]).exec(async function (err, docs2) {
				docs2.map((item) => {item.result.sort((a, b) => a.seq - b.seq)})
				function user_image (id) {
					for ( let i = 0; i < docs.length; i++ ) {
						if (docs[i].ref_id == id) {
							return docs[i].created_by.picture;
						}
					}
				}
				for ( let i = 0; i < docs2.length; i++ ) {
					let img = await Image.findOne({_id: docs2[i]?.result[0]?.ref_id, image_status: {$ne: 'Staging'}}).populate
					("author_id", commonConfig.UserDefaultFields)
					.lean().exec();
					if (img) {
						let pro_img = {
							...img,
							"picture_1500_url": "",
							"type": "PRO",
							seq: docs2[i].result[0].seq,
						}
						console.log('pro_img :>> ', pro_img);
						if (docs2[i]?.result[0]) {
							pro_img.picture_1500_url = docs2[i]?.result[0]?.image_url || user_image(docs2[i]._id);
							pro_img.description = docs2[i]?.result[0]?.desc;
							pro_img.subject = docs[i].subject;
							pro_img.title = pro_img.picture_1500_url.replace(/.*\//, '')
							// finalresult.push(pro_img);
							finalresult = finalresult.map((data)=>{
								if(pro_img?.author_id?._id.toString() === data?.ref_id?.toString()){
									return {...pro_img, seq:data?.seq}
								}else{
									return data
								}
							})
						} else {
							pro_img.picture_1500_url = process.env.WEBSITE_URL + 'uploads/thumb/' + user_image(docs2[i]._id);
							pro_img.subject = docs[i].subject;
							pro_img.title = pro_img.picture_1500_url.replace(/.*\//, '')
							// finalresult.push(pro_img);
							finalresult = finalresult.map((data)=>{
								if(pro_img?.author_id?._id.toString() === data?.ref_id?.toString()){
									return {...pro_img, seq:data?.seq}
								}else{
									return data
								}
							})
						}
					}
				}
				// let storyData = [];
				//   for (let i = 0; i < finalresult.length; i++) {
				// 	  if (finalresult[i].type == "IMG") {
				// 		  storyData.push(new Promise((resolve, reject) => {
				// 			  if (finalresult[i]?.type == 'IMG') {
				// 				  request.get(
				// 					  {
				// 						  url: process.env.ANGULAR_URL + "magazine/wp-apis.php?type=story_details&title=" + finalresult[i]?.content
				// 					  },
				// 					  (err, httpResponse, data) => {
				// 						  if (err) {
				// 							  return reject(err)
				// 						  }
				// 						  data = JSON.parse(data)
				// 						  User.findOne({
				// 							  _id: mongoose.Types.ObjectId(data?.search_result?.uid)
				// 						  }, (err, user) => {
				// 							  if (err) {
				// 								  return reject(err)
				// 							  }
				// 							  if (user) {
				// 								  data.author = user;
				// 								  data.image_id = finalresult[i]._id;
				// 							  }
				// 							  resolve(data)
				// 						  }).select(commonConfig.UserDefaultFields)
				// 					  },
				// 				  )
				// 			  }
				// 			  else {
				// 				  resolve(null);
				// 			  }
				// 		  })
				// 		  )
				// 	  }
				//   }
				//   Promise.all(storyData).then((data) => {
					// for (let i =0;i<finalresult.length;i++) {
					// 	for (let j =0;j<data.length;j++) {
					// 		if (finalresult[i]?._id == data[j]?.image_id) {
					// 			// finalresult[i].author_id = data[j].author;
					// 			// finalresult[i].commentCount = parseInt(data[j].search_result.comment_count);
					// 			// finalresult[i].likeCount = parseInt(data[j].search_result.likes_count);
					// 			// finalresult[i].description = data[j].search_result.post_content.replace(/(<([^>]+)>)/gi, "").replace(/\s+/g, " ").trim();
					// 			// finalresult[i].subject = data[j].search_result.post_title;
					// 		}
					// 	}
					// }
				// })
				finalresult = finalresult.filter((data)=> !data?.ref_id)
				finalresult = finalresult.sort((a, b) => a.seq - b.seq);
				res.status(200).json(finalresult);
			});
		}).populate('author_id',commonConfig.UserDefaultFields).sort({order_no:-1});
	})
}

async function getUploadQuota(req, res, next){
	var userRole = req.user.role;
	var data = {};
	// var dayStart = moment().startOf('day');
	// var dayEnd = moment().endOf('day'); 
	// Todo the logic of fetching the quota will be taken from the ePAM admin configuration
	if (userRole == 'pro-basic' || req.user.role == 'pro-premium'){
		data = {
			limit: commonConfig.mediabookUploadQuota.provider.limit
		};
	}
	else if (userRole == 'user_basic' || req.user.role == 'user-premium' || req.user.role=='ops'){
		data = {
			limit: commonConfig.mediabookUploadQuota.user.limit
		};
	}

	try {
		const mediaBookItems = await MediabookItemModel.find(
			{
				created_by: req.user._id,
				active: true,
			},{
				ref_id:1
			})
		if(!mediaBookItems?.length){
			data.uploadCount = 0
			return res.json({ status: "success", data });
		}
		const imageIds = mediaBookItems.map(value => mongoose.Types.ObjectId(value.ref_id))
		const imageDetails = await Image.find({_id:{$in:imageIds}},{file_size:1})
		const uploadCount = imageDetails.reduce((total,curr)=>{
			return total + (Number(curr?.file_size?.replace(" MB","")) || 0)
		},0)
		data.uploadCount = uploadCount
		return res.json({ status: "success", data });
	} catch (error) {
		console.log("Fetching Mediabook upload quota API Error:", error);
		return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook found."});
	}
}

function listMediabookLinks(req, res, next) {
	/*MediabookItemModel.find({created_by : req.user._id, link: {$exists: true}, active: true}, {content: 1, image_url: 1, notes: 1, type: 1, subject: 1, desc: 1, mediabook: 1, link: 1, created_by: 1}).sort({"link.name" : 1}).lean().exec(function (err, docs) {
		if(err){
			console.log("List Mediabook links API Error:", err);
			return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook link found."});
		}
		res.json({status :"success", data: docs});
	})*/

	
	MediabookItemModel.find({created_by : req.user._id, link: {$exists: true}, active: true}, {content: 1, image_url: 1, notes: 1, type: 1, subject: 1, desc: 1, mediabook: 1, link: 1, created_by: 1}).populate([{path:'link',populate:{path:'mediabook',model:'Mediabook'}}
	,{path:'mediabook',model:'Mediabook'}]).sort({"link.name" : 1}).lean().exec(function (err, docs) {
		if(err){
			console.log("List Mediabook links API Error:", err);
			return res.status(HttpStatus.NO_CONTENT).json({status: "error", message: "No Mediabook link found."});
		}
		res.json({status :"success", data: docs});
	})


}

function manageLinkToMediaBook(req, res, next) {
	var {name, mediabookId} = req.body, {mbid, id} = req.params, update = {name: name, mediabook: mediabookId, created_by: req.user._id};
	MediabookItemModel.update({_id: id, mediabook: mbid, active: true}, {link: update}, function (err, docs) {
		if(err){
			console.log("Set Link to Mediabook API Error:", err);
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({ status :"error", message: "Error in setup Link to Mediabook "});
		}
		res.json({status :"success", message: "Link to Mediabook setup successfully." });
	});
}


function UpdateShareListMediabook(req, res, next) {
    let mediabookId = req.params.id;
    let email = req.body.email;
    let UserEmailRemove = [email]
    MediabookModel.update({
        _id: mediabookId
    }, {
        $pull: {
            "shares": {
                email: {
                    $in: UserEmailRemove
                }
            }
        }
    }, {
        safe: true,
        multi: true,
        new: true
    }, function(err, docs) {
        if (err) {
            console.log("Error occur Mediabook sharing Email not Updated.", err);
            return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
                status: "error",
                message: "Error occur Mediabook sharing Email not Updated."
            });
        }
        res.json({
            status: "success",
            message: "Mediabook sharing Email Updated."
        });
        next();
    })
}

function deleteMediaBookLink(req, res, next) {
	var {mbid, id} = req.params;
	MediabookItemModel.update({_id: id, mediabook: mbid, active: true}, {$unset: {link: 1}}, function (err, docs) {
		if(err){
			console.log("Remove Link to Mediabook API Error:", err);
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({ status :"error", message: "Error in removing Link to Mediabook "});
		}
		res.json({status :"success", message: "Link to Mediabook is removed successfully." });
	});


}
function unshareMediabook(req, res, next) {
	var mediabookId = req.params.id, reqData = req.body;
	/*var reqAccess = reqData.reduce(function (ac, a) {
		ac[a.user] = a.access;
		return ac;
	}, {}), revokeAccess = [];
	*/
	//console.log('abidtesting');
	revokeAccess = [];
	revokeAccess.push(req.body.user_id);
	async.waterfall([function (cb) {
		// check for already access
		MediabookModel.findOne({_id: mediabookId}, {sharing: 1}, function (err, mediabook) {
			if(err){
				console.log("Fetch Mediabook Access Error:", err);
			}
			cb(err, mediabook || []);
		})
	}, function (mediabook, cb) {
		if (revokeAccess.length > 0) {
			MediabookModel.findOneAndUpdate({_id: mediabookId}, {$pull: {sharing: {user: {$in: revokeAccess}}}}, {new: true}).populate({path: "sharing.user", select: commonConfig.UserDefaultFields}).exec(function (err, updatedMb) {
				if(err){
					console.log("Error while revoking Mediabook Access Error:", err);
				}
				cb(err, updatedMb);
			})
		}
		else {
			cb(null, mediabook);
		}
	}, function (mediabook, cb) {
		if (mediabook) {
			async.filter(mediabook.shares, (o, callback) => {
				if (new Date(o.exp_on).getTime() > new Date().getTime())
					return callback(null, true);
				callback(null, false);
			}, function (err, shares) {
				mediabook.shares = shares;
				cb(null, mediabook);
			});
		}
		else
			cb(null, {});
	}], function (err, results) {
		if (err) {
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({status: "error", message: "Access to Mediabook not updated"});
		}
		res.json({status :"success", data: results });
	})
}



//exports functions for use in other modules
exports.Mediabook = {
	listMediabooks: listMediabooks,
	createMediabook: createMediabook,
	updateMediabook: updateMediabook,
	deleteMediabook: deleteMediabook,
	searchMediabooks: searchMediabooks,
	shareMediabook: shareMediabook,
	unshareMediabook:unshareMediabook,
	UpdateShareListMediabook:UpdateShareListMediabook,
	emailShareMediabook: emailShareMediabook,
	socialShareMediabook: socialShareMediabook,
	updateMediaBookCoverImage: updateMediaBookCoverImage,
	listMediabookLinks: listMediabookLinks,
	getImageList: getImageList,
	updateSequence: updateSequence,
	getUploadQuota: getUploadQuota
}

exports.MediabookItem = {
	listMediabookItems: listMediabookItems,
	createMediabookItem: createMediabookItem,
	updateMediabookItem: updateMediabookItem,
	deleteMediabookItem: deleteMediabookItem,
	copyMediabookItem: copyMediabookItem,
	emailShareMediabookItems: emailShareMediabookItems,
	manageLinkToMediaBook: manageLinkToMediaBook,
	deleteMediaBookLink: deleteMediaBookLink
}
