const commonConfig = require('../config/common');
const User = require('../models/User').User;
const Role = require('../models/Role').Role;
const { MediabookModel } = require('../models/Mediabook');


module.exports = function () {
	User.find({}, {email:1, role:1}, function (err, users) {
		if (users.length > 0) {
			var loop = function(users, i, processForDefaultMediabooks, done) {
				processForDefaultMediabooks(users[i], function() {
					if (++i < users.length) {
						loop(users, i, processForDefaultMediabooks, done);
					} else {
						done();
					}
				});
			};
			loop(users, 0, processForDefaultMediabooks, done);
		} else {
			done();
		}		
	});

	function processForDefaultMediabooks(user, callback) {
		MediabookModel.countDocuments({created_by: user._id, default: true}, function (err, mediabooksCount) {
			if (err) {
				// console.log("Error: While fetching mediabooks for user", user._id, err);
				return callback();
			}
			if (mediabooksCount == 0) {
				var defaultMediabooks = commonConfig.defaultMediabooks.map(function (mb, i) {
					return {
						name: mb,
						default: true,
						active: true,
						seq: i,
						created_by: user._id,
						roles: commonConfig.defaultMediabooksAccess.concat([user.role])
					}
				});
				MediabookModel.insertMany(defaultMediabooks, function (err, docs) {
					if (err) {
						// console.log("Error: While creating default Mediabooks for User", user._id, err);
						return callback();
					}
					// console.log("Default Mediabooks created for User", user._id);
					callback();
				});
			}
			else
				callback();
		})
	}

	function done() {
		// console.log("Seeding for Default Mediabooks is completed.");
	}
}
