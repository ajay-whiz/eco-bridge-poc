var jwt = require('jsonwebtoken');
var jwtDecode = require('jwt-decode');

exports.generateKey = function(userInfo, cb) {
    var tokenData = {'username':userInfo.username, 'email':userInfo.email,'name':userInfo.name,'updated':userInfo.updated,'created':userInfo.created,'_id':userInfo._id, 'role': userInfo.role};
	var token = jwt.sign(tokenData, 'ewo', { expiresIn: userInfo.expiresIn });
	if (cb !== undefined) {
		return cb(null, token);
	}
    return token;
}

exports.decodeKey = function(token, cb) {
    var decoded = jwtDecode(token);
    cb(decoded)
}
