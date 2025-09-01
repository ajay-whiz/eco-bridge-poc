const async = require('async');
const moment = require("moment");
const commonConfig = require('../config/common');
const {Job} = require('../models/Job');
const {User} = require('../models/User');
const {Image} = require('../models/Image');
const {BusinessModel, BusinessLocationsModel, BusinessCategoriesModel} = require('../models/Business');

function processJobs(req, res) {
	Job.find({status: 0}, function (err, jobs) {
		if (err) {
			console.log("Error: In fetching jobs", err);
			return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: In fetching jobs"});
		}
		if (jobs.length > 0) {
			async.eachSeries(jobs, function (job, next) {
				console.log("Processing Job", job._id, job.type);
				async.waterfall([function (cb) {
					Job.findOneAndUpdate({_id: job._id}, {status: 1, startedAt: new Date()}, function (err, jobdata) {
						if (err) {
							console.log("Error: Updating Job status", err);
							cb(err);
						}
						else {
							cb();
						}
					});
				}, function (cb) {
					if (job.type === commonConfig.jobTypes.PROFILE_PHOTO_WP_NODEBB_UPDATE) {
						processProfilePhotoJob(job, function (err) {
							if (err) {
								return cb(err);
							}
							cb();
						});
					}
				}, function (cb) {
					Job.findOneAndUpdate({_id: job._id}, {status: 2, doneAt: new Date()}, function (err, jobdata) {
						if (err) {
							console.log("Error: Updating Job status", err);
							cb(err);
						}
						else {
							cb();
						}
					});
				}], function (err, results) {
					if (err) {
						console.log("Error: Processing job", job._id, err);
						Job.findOneAndUpdate({_id: job._id}, {status: 3, errOn: new Date()}, function (err, jobdata) {
							if (err) {
								console.log("Error: Updating Job status", err);
							}
						});
					}
					next();
				});
			}, function (err) {
				if (err) {
					console.log("Error: Processing jobs", err);
					res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Processing jobs"});
				}
				else {
					console.log("All jobs are processed");
					res.json({status: 'success', message: "All jobs are processed."});
				}
			});
		}
		else {
			console.log("No new job to precess");
			res.json({status: 'success', message: "No job to precess"});
		}
	});
}

function processProfilePhotoJob(job, callback) {
	User.findOne({
			_id: job.id
		}).populate({
			path: 'business',
			model: "Business",
			populate: [{
				path: 'name',
				model: 'BusinessNames',
				select: '_id, name'
			}, {
				path: 'category',
				model: 'BusinessCategories',
				select: '_id name subcategories'
			}, {
				path: 'locations.location',
				model: 'BusinessLocations'
			}]
		}).lean().exec(function (err, data) {
			if (err) {
				console.log("Error: ", err);
			}
			else {
				async.waterfall([
					function (cb) {
					console.log("Updating on WP");
					updateWpUser(data, function (err, resp) {
						if (err) {
							console.log("Some error on WP while updating user details", err);
							return cb(HttpStatus.INTERNAL_SERVER_ERROR);
						}
						cb();
					});

				}, function (cb) {
					console.log("Updating on NodeBB");
					updateNodeBBUser(data, function (err, resp) {
						if (err) {
							console.log("Some error on Conversation while updating user details", err);
							return cb(HttpStatus.INTERNAL_SERVER_ERROR);
						}
						cb();
					});

				}], function (err) {
					callback(err);
				});
			}
		});
}

function updateWpUser(data, cb){
	var payload = {
		user_id: data._id.toString(),
		username: data.username,
		email: data.email,
		phone_number: data.mobile,
		gender: data.gender,
		first_name: data.first_name,
		last_name: data.last_name,
		role : data.role,
		image: data.picture
	};
	if (data.role == "pro-basic" || data.role == "pro-premium") {
		payload.first_name = data.business.name.name;
		payload.last_name = " ";
	}
	// if(data.password) {
	//   payload.password = data.password;
	// }
	if(typeof data.city !="undefined"){
		payload.city = data.city;
	}
	if(typeof data.state !="undefined"){
		payload.state = data.state;
	}
	if(typeof data.country !="undefined"){
		payload.country = data.country;
	}
	console.log("Sending WP update request");
	request.post({url:WP_API_URL+'/wp-apis.php?type=user_update', form: payload},function(err, httpResponse, body) {
		if(cb){
			cb(err, body);
		}
	});
}

function updateNodeBBUser(data, cb){
	var payload = {
		ewo_id: data._id,
		email: data.email,
		first_name: data.first_name,
		last_name: data.last_name,
		picture: data.picture
	};
	if (data.role == "pro-basic" || data.role == "pro-premium") {
		payload.fullname = data.business.name.name;
		payload.first_name = data.business.name.name;
		payload.last_name = " ";
	}
	if(typeof data.city !="undefined"){
		payload.location += data.city;
	}
	if(typeof data.state !="undefined"){
		if(payload.location == '') {
			payload.location += data.state;
		} else {
			payload.location += ', '+data.state;
		}
	}
	if (data.cover_picture) {
		payload['cover:url'] = data.cover_picture;
	}
	console.log("Sending NodeBB update request");
	request.post({url:BB_API_URL+'/updateepamuser', form: payload},function(err, httpResponse, body) {
		if (cb) {
			cb(err, body);
		}
	});
}

function fixImageId(req, res) {
	var {reset} = req.query;
	var duration = 60; //minutes, to check images for last duration
	var skipCurrent = 2 //minutes, to skip images those are in upload process
	var currentDate = new Date(); 
	var startDate = new Date(); 
	startDate.setMinutes(currentDate.getMinutes() - (duration + skipCurrent)); 
	var endDate = new Date(); 
	endDate.setMinutes(currentDate.getMinutes() - skipCurrent); 
	var condition = {is_deleted: false, created: {$gte: startDate, $lt: endDate}};
	if (reset) {
		condition = {};
	}
	Image.find(condition, function (err, images) {
		if (err) {
			console.log("Error: In fetching images", err);
			return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: In fetching images"});
		}
		if (images.length > 0) {
			var seq = reset? 0 : -1;
			async.eachSeries(images, function (image, next) {
				console.log("Processing: Image", image._id, image.seq);
				async.waterfall([function (cb) {
					// check seq
					if (reset) {
						return cb();
					}
					if (!image.seq) 
						return cb();

					seq = image.seq;
					next();
				}, function (cb) {
					// get seq if not available
					if (seq == -1) {
						Image.findOne({_id: {$lt: image._id}}, {}, {sort:{created: -1}}, function (err, olderImage) {
							if (err) 
								return cb(err);
							if (olderImage) {
								seq = olderImage.seq;
								return cb();
							}
							else
								cb("No older image found");
						});
					}
					else
						cb();
				}], function (err) {
					if (err)
						return next(err);

					// set seq and save
					seq++;
					console.log("Setting up: Image", image._id, seq);
					Image.update({_id: image._id}, {seq: seq}, function (err, savedImage) {
						if(err)
							return next(err);

						next();
					});
				})
			}, function (err) {
				if (err) {
					console.log("Error: Processing images", err);
					res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Error: Processing images"});
				}
				else {
					console.log("All images are processed");
					res.json({status: 'success', message: "All images are processed."});
				}
			})
		}
		else {
			console.log("No image to precess");
			res.json({status: 'success', message: "No images to precess"});
		}
	});

}

function normalizeProviderPrincingRange(req, res) {
	var normalizedProCount = 0;
	var normalizedPro = [];
	BusinessCategoriesModel.find({status: true}, {name: 1}, function (err, businessCategories) {
		if (err) {
			console.log("Error: Unable to fetch businesses categories for price normalizing". err);
		}
		else {
			async.eachSeries(businessCategories, (category, nextCat) => {
				BusinessModel.find({is_deleted: false, status: true, category: category._id}, {category: 1, locations: 1})
					.populate(
						[
							{path: 'locations.location', select:'price_range'},
							{path: 'name', model: 'BusinessNames', select: '_id, name' }
						]
					)
					.exec((err, businessesData)=> {
					if (err) {
						console.log("Error: Unable to fetch businesses for price normalizing");
					}
					else {
						async.waterfall([
							function (cb) {
								var min = null, max = null;
								var businesses = businessesData.reduce((ac, e, i)=> {
								for (var i = e.locations.length - 1; i >= 0; i--) {
									var	l = e.locations[i].location;
									if (l && l.price_range && l.price_range.from && l.price_range.to) {
										var obj = {
											businessCategory: category.name,
											businessName: e.name.name,
											businessId: e.name._id,
											locId: l._id,
											min: parseInt(l.price_range.from),
											max: parseInt(l.price_range.to),
											avg: (parseInt(l.price_range.from) + parseInt(l.price_range.to))/2 
										}
										min = min || obj.min;
										max = max || obj.max;
										min = obj.min > min? min: obj.min;
										max = obj.max < max? max: obj.max;
										ac.push(obj);
									}
								}
								return ac;
							}, []);
							cb(null, businesses, min, max);
						}, 
						function (businesses, min, max, cb) {
							var diff = max - min, quartile_range = diff/4;
							businesses = businesses.map((b)=> {
								b.quartile = {
									"Q1": {min: min, max: min+quartile_range},
									"Q2": {min: min+quartile_range, max: min+quartile_range*2},
									"Q3": {min: min+quartile_range*2, max: min+quartile_range*3},
									"Q4": {min: min+quartile_range*3, max: min+quartile_range*4},
								};
								if (b.avg > b.quartile.Q1.min && b.avg <= b.quartile.Q1.max) {
									b.price_cat = '$';
								}
								else if (b.avg > b.quartile.Q2.min && b.avg <= b.quartile.Q2.max) {
									b.price_cat = '$$';
								}
								else if (b.avg > b.quartile.Q3.min && b.avg <= b.quartile.Q3.max) {
									b.price_cat = '$$$';
								}
								else if (b.avg > b.quartile.Q4.min && b.avg <= b.quartile.Q4.max) {
									b.price_cat = '$$$$';
								}
								return b;
							});
							cb(null, businesses);
						}, 
						function (businesses, cb) {
							normalizedPro = normalizedPro.concat(businesses);
							normalizedProCount += businesses.length;
							async.eachSeries(businesses, (business, nextBusiness)=> {
								if (!business.locId) {
									return nextBusiness();
								}
								BusinessLocationsModel.update({_id: business.locId}, {price_category: business.price_cat}, (err, location)=> {
									if (err) {
										console.log("Error: Unable to updating location for price normalizing", err);
									}
									nextBusiness();
								});
							}, (err)=> {
								cb();
							});
						}], function (err, results) {
							console.log("Update Done: For category", category);
							nextCat();
						});
					}
				});
			}, (err) => {
				console.log("All businesses are updated for price normalizing");
				res.json({
					status: 'success', 
					message: "Price normalization is completed.",
					normalized_pro_count: normalizedProCount,
					normalized_providers: normalizedPro,
					updated_date: moment().format()
				});
			});
		}
	});
}

function sendEmailRemindersToProviderPublishProfile(data, cb) {
	var user = data.user;
	var emailData = {
		pro_profile_link: `${process.env.ANGULAR_URL}pro/user/${user.username}`,
		// name: `${user.first_name} ${user.last_name}`
	};
	FUNC.sendMail('emails/pro_publish_profile_reminder', 'Publish Profile Reminder', user.email, emailData, cb);

	// cb = cb || function () {};
	// User.findOne({
	// 	email: email
	// }, function (err, user) {
	// 	if (err) {
	// 	console.log('error', DM.SOMETHING_WRONG);
	// 	return cb(err, user);
	// 	}
	// 	if(!user) {
	// 	console.log('error', DM.INVALID_EMAIL);
	// 	return cb(DM.INVALID_EMAIL);
	// 	}
	// 	var emailData = {
	// 	pro_profile_link: `${process.env.ANGULAR_URL}pro/user/${user.username}`,
	// 	// name: `${user.first_name} ${user.last_name}`
	// 	};
	// 	FUNC.sendMail('emails/pro_publish_profile_reminder', 'Publish Profile Reminder', user.email, emailData, function (err) {
	// 	if (err) {
	// 		console.log('error', DM.INVALID_EMAIL);
	// 	}
	// 	cb(err);
	// 	});
	// });
}

function sendEmailReminderProPublishProfile(req, res) {
	var startDay = moment().subtract(3, 'days').utc().startOf('day');
	var endDay = moment().subtract(1, 'days').utc().endOf('day');
	async.waterfall([
		function (cb) {
			BusinessModel.find({ is_deleted: false, is_published: false, created:{$gte:startDay, $lte:endDay}}, {user: 1})
			.populate({
				path: "user",
				model: "User",
				select: {email:1, username:1}
			  })
				.exec((err, users) => {
				if (err) {
					console.log("Error: Unable to fetch businesses for price normalizing");
				}
				if (!users || (users && users.length==0) ){
					console.log("Job - Not Triggered - There is no unpubslihed profile to send reminder emails");
					return cb(null, []);
				}
				else {
					cb(null, users);
				}
			});
		}, 
		function(users, cb){
			async.each(users, sendEmailRemindersToProviderPublishProfile, function(err){
				if(err){
					cb(err);
				}
				cb(null, users.length);
			});
		}
	], function(err, profileCount) {
		if (err) {
			console.log("Error: Processing job", err);
			res.status(500).json({status:"failed", error:err});
		}
		else {
			console.log("*** JOB - Provider Publish Profile Reminder Email Sent Successfully ****");
			console.log("*** No. of unpublished Pro Profile:", profileCount, " ***");
			res.json({status:"success", unpublishedProfileCount: profileCount, message:"Publish Profile Reminder Sent Successfully"});
		}
	});

}
  
exports.Jobs = {
	processJobs: processJobs,
	processProfilePhotoJob: processProfilePhotoJob,
	fixImageId: fixImageId,
	normalizeProviderPrincingRange: normalizeProviderPrincingRange,
	sendEmailReminderProPublishProfile: sendEmailReminderProPublishProfile
}
