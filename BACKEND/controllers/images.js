const formidable = require('formidable');
const async = require("async");
const moment = require("moment");

const Image = require('../models/Image').Image;
const Gallery = require('../models/Gallery').Gallery;
const User = require('../models/User').User;
const GalleryView = require('../models/GalleryView').GalleryView;
const SearchLogs = require('../models/SearchLogs').SearchLogs;
const {MailingModel} = require('../models/Mailing.js');

function shareImage (req, res, next) {
	var {emails, subject, message} = req.body, {image_id} = req.params;
	async.waterfall([function (cb) {
		var condition = {_id: image_id, status: true, is_deleted: false}, projection = {title: 1, subject: 1, status: 1, file_type: 1};
		Image.findOne(condition, projection, function(err, data){
			if (err) {
				console.log("Error: While fetching image details", err);
				return cb("Unable to fetch the image details.", HttpStatus.UNPROCESSABLE_ENTITY );
			}
			if (!data) {
				return cb("No Image/XP/Gallery found.", HttpStatus.NOT_FOUND)
			}
			cb(null, data);
		});
	}, function (imageData, cb) {
		var mailingData = {
			sub: subject,
			message: message,
			sender: req.user._id,
			recps: emails.split(","),
			type: "Image " + imageData.file_type,
			image: imageData._id
		};
		var mail = new MailingModel(mailingData);
		mail.save(function (err, mailing) {
			if(err){
				console.log("Save image mailing details Error:", err);
				return cb("Error while saving Mailing details", HttpStatus.INTERNAL_SERVER_ERROR);
			}
			cb(null, imageData, mailing);
		});
	}, function (imageData, mailing, cb) {
		var recipients = emails.split(",").map(function (e) {
			return e.trim();
		}), error = null, statusCode = null, sharedWith = [];

		var item_link = `${process.env.ANGULAR_URL}image-gallery/${image_id}`;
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
              title: imageData.title || imageData.subject,
              message: message,
			  picture_url: `${ud.picture_url ? ud.picture_url : ""}`,
              sender: `${ud.first_name} ${ud.last_name ? ud.last_name.charAt(0).toUpperCase() + '.' : ''}`,
              bgColor: '#3AA757'
            };
 			 ud=JSON.parse(JSON.stringify(ud));
 			var emailTemplates="emails/share_email_user";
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
                console.log('Error: image share email', err);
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
			Image.findOneAndUpdate({_id: image_id}, {$addToSet: {shares: {$each: sharedWith}}}, {new: true}, function (err, image) {
				if(err){
					console.log("Error while sharing Image/XP on email Error:", err);
					return cb("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
				}
				if (image) {
					return cb(null, image);
				}
				cb(err, status);
			})
		});
	}, function (image, cb) {
		var type = (function (img) {
			if(img.is_banner) return 'banner';
			if(img.is_gallery) return 'gallery';
			if(img.subject && img.subject !== "") return 'xp';
			return 'image';
		})(image);
		var shareData = {user_id: req.user._id, image_id: image_id, type: type, shares: 1, page: 'Home'};
		updateImageSaveShare(image_id, 'share', shareData, function (err, imageData) {
				if(err){
					console.log("Error while updating Image/XP on shares count:", err);
					return cb("Some error occured. While updating share counts ", HttpStatus.INTERNAL_SERVER_ERROR);
				}
				cb(null, null, image);
		});
	}], function (err, statusCode, image) {
		// Send response
		if(err){
			return res.status(statusCode).json({status: "error", message: err});
		}
		res.json({status :"success", message: "Image/XP shared successfully.", data: image});
	});
}

function listComments (req, res, next) {
	var {image_id, cnt} = req.params;
	var condition = {_id: image_id },
	projection = {
		exp_comments: { $slice: -3},
		file_name: 1,
		total_comment: 1
	}
	if (cnt && cnt == "all") {
		projection["exp_comments"] = 1
	}

	Image.findOne(condition, projection, function(err, data){
		if (err) {
			console.log("Error: While fetching comments", err);
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Unable to fetch the comments."});
		}
		return res.json({status: "success", data: data});
	}).populate('exp_comments.user_id',"first_name last_name picture username role business_name");
}

function updateComment (req, res, next) {
	var {comment} = req.body, {image_id, id} = req.params;
	comment = comment.replace(new RegExp('\n', 'g'), "<br />");
	if (!comment || comment == "") {
		console.log("Error: comment text is not valid. Got", comment);
		return res.status(HttpStatus.BAD_REQUEST).json({"status" :"error", "message": "Comment text is blank. Please add a comment text"});
	}

	var condition = {
		_id: image_id,
		exp_comments: {
			$elemMatch:{
				_id: id,
				user_id: req.user._id
			}
		}
	}, update = {
		'exp_comments.$.comment': comment
	}
	Image.findOneAndUpdate(condition, update, {new: true}, function(err, data) {
		if (err) {
			console.log("Error: While updating comment", err);
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Could not update the comment."});
		}
		res.json({'status':"success", "message": 'Comment updated successfully.', data: data});
	});
}

function deleteComment (req, res, next) {
	var {image_id, id} = req.params;

	var condition = {
		_id: image_id,
		exp_comments: {
			$elemMatch:{
				_id: id,
				user_id: req.user._id
			}
		}
	},
	update = {
		$inc: { total_comment: -1 },
		$pull: {exp_comments: {_id: id, user_id: req.user._id}}
	};

	Image.findOneAndUpdate(condition, update, {new: true}, function(err, data) {
		if (err) {
			console.log("Error: While removing comment", err);
			return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({"status" :"error", "message": "Could not remove the comment."});
		}
		res.json({'status':"success", "message": 'Comment removed successfully.', data: data});
	});
}

function likeUnlikeComment (req, res, next) {
	var {image_id, id} = req.params;

	async.waterfall([function (cb) {
		// check if already liked the comment
		var likeCond = {
			_id: image_id,
			exp_comments: {
				$elemMatch: {
					_id: id,
					liked_by: req.user._id
				}
			}
		}
		Image.findOne(likeCond, function (err, data) {
			if (err) {
				console.log("Error: While checking liked comment for the user", req.user._id, err);
				return cb("Could not find the comment to like/unlike.", HttpStatus.UNPROCESSABLE_ENTITY);
			}
			console.log("Info: While checking liked comment for the user", req.user._id, data);
			if (data) {
				return cb(null, true);
			}
			cb(null, false);
		});
	}, function (isLiked, cb) {
		var cond = {
			_id: image_id,
			exp_comments: {
				$elemMatch: {
					_id: id
				}
			}
		}, update = {
			$inc: { 'exp_comments.$.likes': 1},
			$push: {'exp_comments.$.liked_by': req.user._id}
		};
		// If comment is alredy liked by the user then mark unlike that
		if (isLiked) {
			var update = {
				$inc: { 'exp_comments.$.likes': -1},
				$pull: {'exp_comments.$.liked_by': req.user._id}
			};
		}
		Image.findOneAndUpdate(cond, update, {new: true}, function(err, data) {
			if (err) {
				console.log("Error: While marking comment like/unlike", err);
				return cb("Could not like/unlike the comment.", HttpStatus.UNPROCESSABLE_ENTITY);
			}
			cb(null, HttpStatus.OK, data);
		});
	}], function (err, statusCode, results) {
		if (err) {
			return res.status(statusCode).json({'status':"error", "message": err});
		}
		res.json({'status':"success", "message": 'Comment liked/unliked successfully.', data: results});
	});
}

function flagUnflagComment (req, res, next) {
	var {image_id, id} = req.params;

	async.waterfall([function (cb) {
		// check if already flagged the comment
		var flagCond = {
			_id: image_id,
			exp_comments: {
				$elemMatch: {
					_id: id,
					flagged_by: req.user._id
				}
			}
		}
		Image.findOne(flagCond, function (err, data) {
			if (err) {
				console.log("Error: While checking flagged comment for the user", req.user._id, err);
				return cb("Could not find the comment to flag/unflag.", HttpStatus.UNPROCESSABLE_ENTITY);
			}
			if (data) {
				return cb(null, true);
			}
			cb(null, false);
		});
	}, function (isFlagged, cb) {
		var cond = {
			_id: image_id,
			exp_comments: {
				$elemMatch: {
					_id: id
				}
			}
		}, update = {
			$inc: { 'exp_comments.$.flags': 1},
			$push: {'exp_comments.$.flagged_by': req.user._id}
		};
		// If comment is alredy flagged by the user then mark unflag that
		if (isFlagged) {
			var update = {
				$inc: { 'exp_comments.$.flags': -1},
				$pull: {'exp_comments.$.flagged_by': req.user._id}
			};
		}
		Image.findOneAndUpdate(cond, update, {new: true}, function(err, data) {
			if (err) {
				console.log("Error: While marking comment flag/unflag", err);
				return cb("Could not flag/unflag the comment.", HttpStatus.UNPROCESSABLE_ENTITY);
			}
			cb(null, HttpStatus.OK, data);
		});
	}], function (err, statusCode, results) {
		if (err) {
			return res.status(statusCode).json({'status':"error", "message": err});
		}
		res.json({'status':"success", "message": 'Comment flagged/unflagged successfully.', data: results});
	});
}

function getSimilarImages(req, res, next) {
	var {image_id} = req.params;
	async.waterfall([function (cb) {
		Image.findOne({_id: image_id}, cb);
	}, function (image, cb) {
		var condition = { _id: { $ne: image_id }, is_deleted: false, is_banner: false, image_status: "Published", $or: [{ category: image?.category }] };
		if (image?.author_id) condition['$or'].push({ author_id: image?.author_id })
		var projection = { title: 1, description: 1, promotion_title: 1, status: 1, picture: 1 }
		if (image?.tags && image?.tags !== "") {
			condition['$or'].push({
				tags: {
					$in: image?.tags?.split(" ").map((t) => t.trim()).filter((t) => {
						if (t) {
							return new RegExp(t, 'i')
						}
					})
				}
			})
		}
		Image.find(condition, projection, {limit: 10, sort: {_id: -1}}, cb);
	}], function (err, images) {
		if (err) {
			console.log("Error: Similar Images:", err);
			res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Some error occured while fetching for similar images."});
		}
		else {
			res.json({status: 'success', imageData: images});
		}
	})
}

function getStoryImages(req, res) {
	var {
		story_url
	} = req.params;	 
	async.waterfall([function (cb) {
		 
		request.get({
				url: process.env.ANGULAR_URL + "magazine/wp-apis.php?type=story_data&title=" + story_url
				//url: "https://staging.ewo360.com/magazine/wp-apis.php?type=story_data&title=" + story_url
			},
			(err, httpResponse, data) => {
			 
				if (err || httpResponse.statusCode != 200) {
					res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
						status: 'error',
						message: "Some error occured while fetching for story images."
					});

				}
				data = JSON.parse(data);
				cb(null, data);
			});
	}, function (data, cb) {
		Image.find({
			_id: {
				$in: data.search_result
			},
		}, {}, function (err, images) {
			if (err) {
 				return res.status(HttpStatus.NO_CONTENT).json({
					status: "error",
					message: "Some error occured while fetching for images"
				});
			}

			var newImages=[];
		 
			data.search_result.forEach((item) => {
				 
				newImages.push(images[images.findIndex(x => x._id == item)]);
			});
			 
			 

			cb(null, newImages);
		})
	}], function (err, images) { 
		if (err) {
 			res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
				status: 'error',
				message: "Some error occured while fetching for images."
			});
		} else {
			
			res.status(200).json(images);
		}
	});



}
/*
function getStoryImages(req, res) {
  var {story_url} = req.params;
  Image.find({used_stories :{ $elemMatch : { story_url : story_url} }})
		.then(function(images){
      res.status(200).json(images);
		})
		.catch(function(err){
      console.log("Error: Similar Images:", err);
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Some error occured while fetching for story images."});
		});
}
*/

function getAdsImages(req, res, next) {
	var condition = {is_deleted:false, is_banner:false, image_status:"Published", title:{$ne: ""}};
	var projection = {title:1, description: 1, promotion_title: 1, status:1, picture: 1};
	Image.find(condition, projection, {limit: 100}, function (err, images) {
		if (err) {
			console.log("Error: Ads Images:", err);
			res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: 'error', message: "Some error occured while fetching for images."});
		}
		else {
			res.json({status: 'success', data: images});
		}
	})
}

function validateImagesForUpload(req, res, next) {
	var {file_names} = req.body;
	if(file_names) {
		var fileNameExists = [];
		async.eachOfSeries(file_names, function(fileName, key, cb) {
			Image.findOne({file_name: fileName, is_deleted:false}, function(error, image) {
				if(image && image.file_name) {
					fileNameExists.push(fileName);
				}
				cb();
			});
		}, function(err) {
			if(fileNameExists.length > 0){
				res.status(HttpStatus.METHOD_NOT_ALLOWED).json({status:"error", message: "Some files are already exists with same name: " + fileNameExists.join(", ")});
			}
			else {
				res.json({status:"success", message: "No file exists with same name."});
			}
		});
	}
	else {
		res.status(HttpStatus.BAD_REQUEST).json({status:"error", message: 'Please send atleast one image file name.'});
	}
}

// function saveWpImage(data){
// 	const img_id = data._id;
// 	var formData1 = {
// 		title: data.title,
// 		content: data.description,
// 		tags: data.tags,
// 		image_125: data.picture_125_url,
// 		image_375: data.picture_thumb_url,
// 		image_458: data.picture_458_280_url,
// 		image_800: data.picture_800_url,
// 		image_1500: data.picture_1500_url,
// 		image_id: img_id.toString(),
// 		image_seq: data.image_seq,
// 		dimension: data.dimensions,
// 		file_type: data.file_type,
// 		label: data.promotion_title,
// 		label_link: data.label_link,
// 		status: "inherit" //  The old value is "closed"
// 	};
// 	request.post({url:WP_API_URL+'/wp-apis.php?type=imageuploader', form: formData1},function(err, httpResponse, body) {
// 	});
// }

function uploadImage(req, res, next) {
	// Upload to local directory
	// Upload to S3
	// Save Image to collection
	// Save reference to Mediabook
	// Generate response

	var filePath = UPLOAD_IMAGE_ROOT_PATH;
	var form = new formidable.IncomingForm();
	var _validFileExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp"];    

	var upload_flag = false;
	var successCnts = 0;
	var failCnts = 0;
	var title_unique_counter = 0;
	var filename_unique_counter = 0;
	var imageNameExists = [];
	var fileNameExists = [];

	var datafiles = [];
	form.on('file', function(field, file) {
		datafiles.push(file);
	})
	form.parse(req, function(err, fields) {
		var filesData = [];
		if (datafiles.length > 0) {
			// let fileArr = Object.keys(datafiles).map((file) => {
			// 	fileData.file_name = datafiles[file].name;
			// 	datafiles[file].file_name = datafiles[file].name.replace(/ /gi,'_');
			// 	datafiles[file].name = datafiles[file].name.replace(/-/gi,'_');
			// 	datafiles[file].name = Date.now()+'_'+datafiles[file].name;
			// 	fileData.file_path = datafiles[file].name;
			// 	return datafiles[file];
			// });
			async.eachOfSeries(datafiles, function(file, key, nextFile) {
				var blnValid = false;
				for (var j = 0; j < _validFileExtensions.length; j++) {
					var sCurExtension = _validFileExtensions[j];
					var sFileName = fields['filename[' + file.originalFilename + ']'];
					if (sFileName.substr(sFileName.length - sCurExtension.length, sCurExtension.length).toLowerCase() == sCurExtension.toLowerCase()) {
						blnValid = true;
						break;
					}
				}

				/*if (!blnValid) {
					return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
						status: "error",
						message: "Invalid filetype, only JPG and PNG are allowed."
					});
				}	*/			
				var fileData = {};
				var localData = {};
				if (fields['subject['+file.originalFilename+']']) {
					localData.subject = fields['subject['+file.originalFilename+']'].replace(/\u0000/gi,'');
				}
				if (fields['description['+file.originalFilename+']']) {
					localData.description = fields['description['+file.originalFilename+']'].replace(/\u0000/gi,'');
				}

				fileData.file_name = fields['filename[' + file.originalFilename + ']'];
				fileData.file_path = file.originalFilename;
				file.file_name = file.originalFilename.replace(/ /gi,'_');
				file.originalFilename = Date.now() + '_' + file.originalFilename.replace(/-/gi,'_').replace(/[#$!]/gi, '');

				localData.author_id = req.user._id;
				var file_size = '0 MB';
				if(typeof file.size != undefined) {
					file_size = (file.size / 1048576).toFixed(2) + " MB";
					fileData.file_size = file.size;
				}
				async.waterfall([function (callback) {
					// upload to local temp
					FUNC.tempFileUploadNew(file.originalFilename, file.filepath, function (err, imageDetails) {
						if (err) {
							console.log("Error: Temp file upload");
							return callback(err);
						}
						callback(null, imageDetails);
					});
				}, function (data, callback){
					sharp(file.filepath).metadata()
					.then(info => {
						var image_width =   info.width;
						var image_height =   info.height;
						var is_banner = false;
						if((image_height/image_width) < 0.5){
							is_banner = true;
						}
						data.width = image_width;
						data.height = image_height;
						callback(null, data, is_banner);
					});
				}, function (data, is_banner, callback){
					// uncomment when live
					FUNC.s3FileUploadWithFilters(file.originalFilename, file, is_banner, function (err, resp) {
						if (err) {
							console.log("Error: In S3 Upload ", err);
							return callback(err);
						}
						fileData.file_size = resp.reduce(function (a, b) { return a + b; }, 0) + ' MB';
						data.file_size = fileData.file_size;
						console.log(file.originalFilename, "S3 upload done");
						callback(null, data);
					});
				}], function (err, results) {
					if (err) {
						console.log("Error: add images ", err);
						nextFile();
					}
					else {
						localData.title = localData.subject || file.file_name;
						// localData.image_status = (req.user.role == 'pro-basic' || req.user.role == 'pro-premium')?((localData.subject && localData.description)?"Published": "Staging"): "Private";
						localData.image_status = (localData.subject && localData.description)?((req.user.role == 'pro-basic' || req.user.role == 'pro-premium')?"Published": "Private"): "Staging";
						localData.image_type = "Upload";
						localData.status = true;
						localData.picture = file.originalFilename;
						localData.file_name = file.file_name;
						localData.file_type = (file.type)? file.type.replace('jpeg', 'jpg') : 'JPG';
						localData.file_size = results.file_size;
						localData.dimensions = results.width + " X " + results.height;
						localData.is_banner = ((results.width/2) > results.height) ? true: false;

						fileData.file_type = localData.file_type;

						var image = new Image(localData);
						image.save(function(err, imageData) {
							if(err) {
								if (typeof err.errors.title != 'undefined' && err.errors.title.message != "undefined") {
									++title_unique_counter;
									imageNameExists.push(localData.title);
								}
								if(typeof err.errors.file_name != 'undefined' && err.errors.file_name.message != "undefined") {
									++filename_unique_counter;
									fileNameExists.push(localData.file_name);
								}
								failCnts++;
								nextFile();
							}
							else {
								Image.count({}, function( err, count){
									Image.findByIdAndUpdate(imageData._id, { seq: count }, {new: true },function(err, res){});
									successCnts += 1;
									imageData.image_seq = count;
									// saveWpImage(imageData);
									upload_flag = true;
									fileData.img_id = imageData._id;
									fileData.file_path = imageData.picture;
									fileData.subject = imageData.subject;
									fileData.description = imageData.description;
									filesData.push(fileData);
									nextFile();
								});
							}
						});
					}
				})
			}, function(err) {
				if(successCnts > 0) {
					var message = 'Images successfully uploaded';
					if(failCnts > 0) {
						message = failCnts + " Image(s) failed to upload due to insufficient metadata.";
					}
					if(title_unique_counter > 0 && filename_unique_counter > 0) {
						message += title_unique_counter + " Image(s) have already exist with same title (" + imageNameExists + ") and file name (" + fileNameExists + ").";
					}
					else if(title_unique_counter > 0) {
						message += title_unique_counter + " Image(s) have already exist with same title (" +imageNameExists + ").";
					}else if(filename_unique_counter > 0) {
						message += filename_unique_counter + " Image(s) have already exist with same file name (" + fileNameExists+ ").";
					}
					res.json({
						status: "success",
						message: message,
						files: filesData.map((f) => {
							return {
								"thumbnailUrl": process.env.AWS_IMAGE_URL_375 + f.file_path ,
								"name": f.file_name,
								"image_id": f.img_id,
								"subject": f.subject,
								"description": f.description,
								"url": process.env.AWS_IMAGE_URL + f.file_path,
								"type": "image/jpeg",
								"size": parseFloat(f.file_size)
							}
						})
					});
				} else {
					var message = '';
					if(title_unique_counter > 0 && filename_unique_counter > 0) {
						message += " Image have already exist with same title (" + imageNameExists + ") and file name (" + fileNameExists + ").";
					}
					else if(title_unique_counter > 0) {
						message += " Image(s) have already exist with same title (" + imageNameExists + ").";
					}
					else if(filename_unique_counter > 0) {
						message += " Image(s) have already exist with same file name (" + fileNameExists + ").";
					}
					res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
						status: "error",
						message: message,
						files: filesData.map((f) => {
							return {
								"thumbnailUrl": process.env.AWS_IMAGE_URL_375 + f.file_path ,
								"name": f.file_name,
								"url": process.env.AWS_IMAGE_URL + f.file_path,
								"type": "image/jpeg",
								"size": parseFloat(f.file_size)
							}
						})
					});
				}
			});
		}
	});
}

function updateImageSaveShare(image_id, event, data, next) {
	var todayDate = moment().format("YYYY-MM-DD");
	data = Object.assign({}, data, {click_date: todayDate, plateform: 'angular'});
	async.waterfall([function (cb) {
		var update = (event == "share")? {$inc: {total_shares: 1}}: {$inc: {total_saves: 1}};
		Image.findOneAndUpdate({ _id: image_id}, update, {new: true }, (err, img)=> cb(err));
	}, function (cb) {
		var galleryview = new GalleryView(data);
		galleryview.save(cb);
	}], next);
}

var searchXPs = function(searchStr, next) {
    let photos = [];
    let recent_search = [];

    async.waterfall([
        function getImageData(callback){
            Image.aggregate([
                { "$match": {
                  $or: [
                    { subject: new RegExp(searchStr.trim(), 'i') },
                   // { promotion_title: new RegExp(searchStr.trim(), 'i') },
                    { description: new RegExp(searchStr.trim(), 'i') },
                    { tags: new RegExp(searchStr.trim(), 'i') },
                    { tags_external: new RegExp(searchStr.trim(), 'i') },
                     ],
                     "is_deleted" : false,
					 "image_mb_status":"Public",
                     "image_status" : "Published" }
                 },
                 { "$sort": { "subject": 1, "_id": -1 }  },
                 { "$project": { "subject":1, "slug": "$_id", "promotion_title":1 }  },
                 { "$limit": 20 }

            ]).cursor({}).exec()
			.on('data', rec => {
                if (rec._id && rec.subject) {
                    photos.push({search_key: rec.subject, slug: rec.slug, title: rec.promotion_title});
                }
            })
			.on('end', () => callback(null, photos));
        },
        function getSearchLogs(photos, callback){
            SearchLogs.aggregate([
                { "$match": {
                    "search_str": new RegExp(searchStr.trim(), 'i'),
                    "is_deleted" : false,
                } },
                { "$group": { "_id": { "search_str" : { $toLower: "$search_str" }, "category" : "$category" },count: { $sum: 1 } } },
                { "$project": { "search_str":1, "category":1,"count":1 }  },
                { "$sort": { "count": -1,"category": -1 } },
                { "$limit": 3 }
            ]).cursor({}).exec()
			.on('data', rec => {
                recent_search.push({search_key:rec._id.search_str, category:rec._id.category});
            })
            .on('end', () =>{
                let results = {'photos':photos,'recent_search':recent_search};
                callback(null, results);
            });
        }
    ], next);
}

var searchImages = function(req, res, next){
	var searchStr = req.query.keyword;
	if(typeof searchStr == 'undefined'){
        return res.status(404).json({"status" :"error" ,"message": 'Keyword is required.'});
    }
	searchXPs(searchStr, function (err,results) {
        var entities = results;
        let responseData = {'status':'success','entities':entities};
        return res.status(200).json(responseData);
    });
}

module.exports = {
	shareImage: shareImage,
	listComments: listComments,
	updateComment: updateComment,
	deleteComment: deleteComment,
	likeUnlikeComment: likeUnlikeComment,
	flagUnflagComment: flagUnflagComment,
	getSimilarImages: getSimilarImages,
  	getStoryImages: getStoryImages,
	getAdsImages: getAdsImages,
	validateImagesForUpload: validateImagesForUpload,
	uploadImage: uploadImage,
	updateImageSaveShare:updateImageSaveShare,
	searchImages: searchImages,
	searchXPs: searchXPs
}
