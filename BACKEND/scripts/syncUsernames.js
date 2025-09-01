const async = require('async');
const request = require('request');
const commonConfig = require('../config/common');
const User = require('../models/User').User;
const Business = require('../models/Business').BusinessModel;


module.exports = function () {
	User.find({is_deleted: false}, {email:1, username:1, role: 1, business: 1, cover_picture: 1, picture: 1}, function (err, users) {
		if (users.length > 0) {
			var loop = function(users, i, syncUsername, done) {
				syncUsername(users[i], function() {
					if (++i < users.length) {
						loop(users, i, syncUsername, done);
					} else {
						done();
					}
				});
			};
			loop(users, 0, syncUsername, done);
		} else {
			done();
		}		
	});

	function syncUsername(user, callback) {
		async.waterfall([function (cb) {
			request.post({url: BB_API_URL + '/get_userslug', form: {email: user.email}}, function (err, httpResp, body) {
				if (err) {
					console.error("Sync Username Error:", user.email, err);
					cb(err);
				}
				else{
					var resp = JSON.parse(body);
					console.log(resp);
					if (!resp || !resp.data) {
						return cb(null, {});
					}
					cb(null, resp.data);
				}
			});			
		}, function (data, cb) {
			if (!data.slug || !user.username || data.slug !== user.username) {
				var uname = data.slug || "";
				if (!data.slug && !user.username) {
					uname = user.email.split("@").reduce((a, c)=>{
						if (a === "") a += c;
						return a;
					}, "");
				}
				User.findOneAndUpdate({_id: user._id}, {username: uname}, {new: true}, function (err, updatedUser) {
					if (err) {
						console.error("Sync Username Error: Could not update username", err);
						return cb(err);
					}
					cb(null, updatedUser);
				});
			}
			else
				cb(null, {});
		}, function (updatedUser, cb) {
			if (user.business) {
				Business.findOne({_id: user.business}).populate({path: 'name'}).exec(function (err, business) {
					if (err) {
						console.error("Fetch Business details Error: ", err);
						return cb(err);
					}
					cb(null, updatedUser, business.name);
				});
			}
			else {
				cb(null, updatedUser, null);
			}
		}, function (updatedUser, business, cb) {
			var paylaod = {
				user_id: user._id.toString(),
				email: user.email,
				username: user.username,
				image: user.picture
			}
			if (business && business.name) {
				paylaod["first_name"] = business.name;
				paylaod["last_name"] = " ";
				console.log("WP update paylaod:", paylaod);
			}
			request.post({url:WP_API_URL+'/wp-apis.php?type=user_update', form: paylaod}, function(err, httpResponse, body) {
				if (err) {
					console.error("Sync Business Name WP Error:", err);
					cb(err);
				}
				else{
					console.log("WP Response:", body);
					cb(null, business);
				}
			});
		}, function (business, cb) {
			console.log("Last Section:", user, business);
			if(!business)
				return cb();

			var bbPaylaod = {
				ewo_id: user._id,
				email: user.email,
				fullname: business.name,
				first_name: business.name,
				last_name: " ",
				picture: user.picture,
				"cover:url": user.cover_picture
			}
			console.log("NodeBB update paylaod:", bbPaylaod);
			request.post({url:BB_API_URL+'/updateepamuser', form: bbPaylaod}, function(err, httpResponse, body) {
				if (err) {
					console.error("Sync Business Name NodeBB Error:", err);
					cb(err);
				}
				else{
					var resp = JSON.parse(body);
					console.log("NodeBB Response:", resp);
					cb();
				}
			});
		}], callback);
	}

	function done() {
		console.log("Seeding for Username is completed.");
	}
}
