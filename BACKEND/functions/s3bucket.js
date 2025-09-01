// const s3 = require('s3');
// const client = s3.createClient({
//   s3Options: {
//     accessKeyId: process.env.S3_ACCESS_KEY,
//     secretAccessKey: process.env.S3_SECRET_KEY,
//   //  signatureVersion: 'v4'
//   }
// });
const async = require('async');
// const gm = require('gm').subClass({
//     imageMagick: true
// });
const sharp = require('sharp');
const path = require('path');
const AWS = require('aws-sdk');
AWS.config.update({accessKeyId: process.env.S3_ACCESS_KEY, secretAccessKey: process.env.S3_SECRET_KEY});
const s3Aws = new AWS.S3();
const fs = require('fs');

/**
 * Define user profile image size
 *
 */
var user_134px = {
        width: 134,
        height: 134,
        destinationPath: "small"
    };
var user_300px = {
    width: 300,
    height: 300,
    destinationPath: "medium"
};
var user_494px = {
    width: 494,
    height: 494,
    destinationPath: "large"
};
var _sizesArray = [user_300px, user_494px];

/**
 * Define memory image size
 *
 */
var _memorySizesArray = [
	{
		width: 1250,
		height: 1250,
		destinationPath: "w1250"
	},
	{
		width: 750,
		height: 750,
		destinationPath: "w750"
	},
	{
		width: 500,
		height: 500,
		destinationPath: "w500"
	},
	{
		width: 150,
		height: 150,
		destinationPath: "w150"
	},
	{
		width: 300,
		height: 300,
		destinationPath: "w300"
	}
];
	
	
// upload image to s3
exports.uploadImage = function(fileOptions, done){

  console.log("FILE----->", fileOptions);
  //return;
	var params = {
      localFile: fileOptions.path,
      s3Params: {
        Bucket: process.env.USER_IMG_BUCKET,
        Key: fileOptions.inputKey,
        ACL: "public-read",
        ContentLength:fileOptions.size 
      },
  };
  var uploader = client.uploadFile(params);
  uploader.on('error', function(err) {
    console.log('err=============',err);
    done(true);
  });
  uploader.on('end', function() {
     console.log('------------>Successfully uploaded ');
    done(null);
  });
}

// delete images from all paths for each resolution
exports.deleteUserProfileImage = function(inputKey, done){
  var delObject = [];
  delObject.push({
    Key: inputKey.path + inputKey.name
  }); 
  async.each(_sizesArray, function(item, callback){
    delObject.push({
      Key: inputKey.path + item.destinationPath + "/" + inputKey.name
    });
    callback();
  }, function(err){
      var params = {
        Bucket: process.env.USER_IMG_BUCKET,
        Delete: {
          Objects: delObject,
          Quiet: true
        }
      };
      s3Aws.deleteObjects(params, function(err, data){
        if(err) done(true);
        else done(null);
      });
  }); 
}

// resize user profile images according to different resolutions
exports.resizeUserImage = function(srcKey, done){
  s3Aws.getObject({
    Bucket: process.env.USER_IMG_BUCKET,
    Key: srcKey
  }, function(err, data){
    if(err){
      console.log('downloadBuffer err ', err)
    }
    else{
      var imagepath = srcKey.split('/');
      var filename = imagepath.pop();
      var typeMatch = filename.match(/\.([^.]*)$/);
      var uploadDirpath = imagepath.join('/');
      var file = new Buffer(data.Body);
      var imageType = typeMatch[1].toLowerCase(), contentType = typeMatch[1].toUpperCase();
      async.forEachOf(_sizesArray, function(value, key, callback) {
        async.waterfall([
            function transform(next){
              gm(file)
                .resize(value.width, value.height, '!')
                .quality(80)
                .toBuffer(imageType, function(err, buffer){
                  if(err){
                    console.log('gm error ', err)
                    next(err);
                  }
                  else{
                    next(null, buffer, key);
                  }
                });
            },
            function upload(data, index, next){
              s3Aws.putObject({
                    Bucket: process.env.USER_IMG_BUCKET,
                    Key: uploadDirpath + "/" + _sizesArray[
                            index].destinationPath +
                        "/" + filename,
                    Body: data,
                    ContentType: contentType,
                    ACL: "public-read"
                }, next);
            }
          ], function(err, result){
            if (err) {
                console.error('waterfall error ',err);
            }
            // result now equals 'done'
            console.log("End of step " + key);
            callback();
          });
      }, function(err){
        if (err) {
            console.error('---->Unable to resize ', err);
        } else {
            console.log('---->Successfully resized ');
        }
		done();
      });
    }
  });
}

// Business category images

exports.uploadCategoryImage = function (fileOptions, done) {

  const s3 = new AWS.S3();
  const s3Params = {
    Bucket: process.env.USER_IMG_BUCKET,
    Key: fileOptions.inputKey,
    ACL: "public-read",
    ContentType: fileOptions.mimetype, 
  };

  sharp(fileOptions.path)
    .toBuffer()
    .then((buffer) => {
      s3Params.Body = buffer;

      s3.upload(s3Params, (err, data) => {
        if (err) {
          console.log("Error in S3 upload:", err);
          done({ status: false, err: err }); 
        } else {
          console.log("S3 upload response:", data);
          done(null, { status: true }); 
        }
      });
    })
    .catch((err) => {
      console.log("Error in image conversion:", err);
      done({ status: false, err: err }); // Call done with the error
    });
};