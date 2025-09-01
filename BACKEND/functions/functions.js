// Import Models
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const randomstring = require("randomstring");
// const EmailTemplate = require('email-templates');
const Email = require('email-templates');
var gcm = require('node-gcm');
let fcmSender = new gcm.Sender(process.env.FCM_API_KEY);
const AWS = require('aws-sdk');
var multer  = require('multer');
const sharp = require('sharp');
var upload = multer({ dest: 'uploads/' });

AWS.config.update({
    accessKeyId: process.env.S3_ACCESS_KEY,
    secretAccessKey: process.env.S3_SECRET_KEY,
    region: process.env.S3_REGION,
    apiVersion: '2019-07-01',
    signatureVersion: 'v4',
    ACL: 'public-read'
});
const Customer = require('../models/User.js').Customer;
const s3 = new AWS.S3();
const utils = {
    invalidLatinChars: /[^\w\s\d\-_]/g,
    trimRegex: /^\s+|\s+$/g,
    collapseWhitespace: /\s+/g,
    collapseDash: /-+/g,
    trimTrailingDash: /-$/g,
    trimLeadingDash: /^-/g,
    isLatin: /^[\w\d\s.,\-@]+$/,
    matchExtension: /\.[^/.]+$/
}
module.exports = {
    validate: function (rulesObj) {
        return function (req, res, next) {
            // Validating Input
            var validation = new Validator(req.body, rulesObj);
            if (validation.fails()) {
                //Validating fails
                var errorObj = validation.errors.all();
                return res.status(HttpStatus.BAD_REQUEST).send({
                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                    reply: errorObj[Object.keys(errorObj)[0]][0]
                });
            } else {
                return next();
            }
        }
    },
    getSignedUrl: function (type, params) {
        return new Promise((resolve, reject) => {
            s3.getSignedUrl(type, params, (err, data) => {
                if (err) console.log("err=========>", err);

                const returnData = {
                    signedRequest: data,
                    url: `https://${params.Bucket}.s3.amazonaws.com/${params.Key}`
                };
                return resolve(returnData);
            });
        });
    },
    fileUpload: function (random_name, file) {
        return new Promise((resolve, reject) => {

            var params = {
                Bucket: process.env.USER_IMG_BUCKET,
                Key: random_name + '-' + file.name,
                ContentType: file.mimetype,
                Body: file.data,
                ACL: 'public-read'
            };

            s3.upload(params, (err, response) => {
                return resolve({ name: random_name, url: response.Location })
            });
        });
    },
    multipleFileUpload: function (file) {
        return new Promise((resolve, reject) => {
            let fileBinaryString = fs.readFileSync(file.path,null);
            var params = {
                Bucket: process.env.USER_IMG_BUCKET,
                Key: file.name,
                ContentType: file.mimetype,
                Body: fileBinaryString,
                ACL: 'public-read'
            };

            s3.upload(params, (err, response) => {
                return resolve({ name: file.name })
            });
        });
    },
    multipleFileUploadToS3: function (image_name,file,is_banner) {
        return new Promise((resolve, reject) => {
            var params = {
                Bucket: process.env.USER_IMG_BUCKET,
                Key: file.name,
                ContentType: file.mimetype,
                Body: '',
                ACL: 'public-read'
            };
            var width = 375;
            var height = 250;
            if(is_banner){
               width = 1200;
               height = 380;
            }
            async.series([
                function (callback) {
                    sharp(file.path)
                    .resize(width,height/* , {
                        kernel: sharp.kernel.fit,
                        fit: 'outside',
                        position: sharp.strategy.entropy
                        } */)
                    .toBuffer()
                    .then(buffer => {
                        params.Body = buffer;
                        params.Key = 'thumb/'+'375X250/'+file.name;
                        s3.upload(params, (err, response) => {
                            if (err) {
                                callback(err);
                            } else {
                                callback();
                            }
                        });
                    });
                },
                function (callback) {
                    sharp(file.path)
                    .resize({ width: 1500 })
                    .toBuffer()
                    .then(buffer => {
                        params.Body = buffer;
                        params.Key = 'thumb/'+'1500X1500/'+file.name;
                        s3.upload(params, (err, response) => {
                            if (err) {
                                callback(err);
                            } else {
                                callback();
                            }
                        });
                    });
                },
                function (callback) {
                    sharp(file.path)
                    .resize({ width: 800 })
                    .toBuffer()
                    .then(buffer => {
                        params.Body = buffer;
                        params.Key = 'thumb/'+'800X800/'+file.name;
                        s3.upload(params, (err, response) => {
                            if (err) {
                                callback(err);
                            } else {
                                callback();
                            }
                        });
                    });
                },
                function (callback) {
                    sharp(file.path)
                    .resize(458,280)
                    .toBuffer()
                    .then(buffer => {
                        params.Body = buffer;
                        params.Key = 'thumb/'+'458X280/'+file.name;
                        s3.upload(params, (err, response) => {
                            if (err) {
                                callback(err);
                            } else {
                                callback();
                            }
                        });
                    });
                },
                function (callback) {
                    sharp(file.path)
                    .resize(125,125)
                    .toBuffer()
                    .then(buffer => {
                        params.Body = buffer;
                        params.Key = 'thumb/'+'125X125/'+file.name;
                        s3.upload(params, (err, response) => {
                            if (err) {
                                callback(err);
                            } else {
                                callback();
                            }
                        });
                    });
                },
                function (callback) {
                    params.Body = fs.readFileSync(file.path);
                    params.Key = file.name;
                    s3.upload(params, (err, response) => {
                        if (err) {
                            callback(err);
                        } else {
                            callback();
                        }
                    });
                }
            ], function (err) {
                if (err) {
                    // cb(err);
                    console.log("Error in S3 upload:", err);
                    return resolve({ status: false , err: err});
                } else {
                    return resolve({ status: true });
                }
            });
            /* var bol_thumb_newpath = UPLOAD_IMAGE_ROOT_PATH+'/thumb/'+image_name;
            var bol_newpath = UPLOAD_IMAGE_ROOT_PATH+'/'+image_name;

            sharp(file.path)
            .resize({ width: 800 })
            .toBuffer()
            .then(buffer => {
                params.Body = fs.readFileSync(file.path);
                s3.upload(params, (err, response) => {
                    console.log("s3 response", response);
                    return resolve({ name: file.name })
                });
            });  */
        });
    },
    s3FileUploadWithFilters: function (image_name, file, is_banner, cb) {
        file.originalFilename = file.originalFilename.replace(utils.matchExtension, '.webp')
        var params = {
            Bucket: process.env.USER_IMG_BUCKET,
            Key: file.originalFilename,
            ContentType: file.mimetype,
            Body: '',
            ACL: 'public-read'
        };
        var width = 375, height = 250;
        if(is_banner){
           width = 1200;
           height = 380;
        }
        async.series([
            function (callback) {
                console.log("s3FileUploadWithFilters: Process 1");
                sharp(file.filepath)
                .webp({ quality: 70, lossless: false })
                .resize(width, height)
                .toBuffer()
                .then(buffer => {
                    params.Body = buffer;
                    params.Key = 'thumb/375X250/' + file.originalFilename;
                    params.ContentType="image/webp";
                    s3.upload(params, (err, response) => {
                        if (err) {
                            console.log("s3FileUploadWithFilters: Process 1 error", err);
                            callback(err);
                        } else {
                            console.log("s3FileUploadWithFilters: Process 1 done");
                            let img1 = parseFloat((buffer.length * 0.000001).toFixed(2));
                            callback(null, img1);
                        }
                    });
                });
            },
            function (callback) {
                console.log("s3FileUploadWithFilters: Process 2");
                sharp(file.filepath)
                .webp({ quality: 70, lossless: false })
                .resize({ width: 1500 })
                .toBuffer()
                .then(buffer => {
                    params.Body = buffer;
                    params.Key = 'thumb/1500X1500/' + file.originalFilename;
                    params.ContentType="image/webp";
                    s3.upload(params, (err, response) => {
                        if (err) {
                            console.log("s3FileUploadWithFilters: Process 2 error", err);
                            callback(err);
                        } else {
                            console.log("s3FileUploadWithFilters: Process 2 done");
                            let img2 = parseFloat((buffer.length * 0.000001).toFixed(2));
                            callback(null, img2);
                        }
                    });
                });
            },
            function (callback) {
                console.log("s3FileUploadWithFilters: Process 3");
                sharp(file.filepath)
                .webp({ quality: 70, lossless: false })
                .resize({ width: 800 })
                .toBuffer()
                .then(buffer => {
                    params.Body = buffer;
                    params.Key = 'thumb/800X800/' + file.originalFilename;
                    params.ContentType="image/webp";
                    s3.upload(params, (err, response) => {
                        if (err) {
                            console.log("s3FileUploadWithFilters: Process 3 error", err);
                            callback(err);
                        } else {
                            console.log("s3FileUploadWithFilters: Process 3 done");
                            let img3 = parseFloat((buffer.length * 0.000001).toFixed(2));
                            callback(null, img3);
                        }
                    });
                });
            },
            function (callback) {
                console.log("s3FileUploadWithFilters: Process 4");
                sharp(file.filepath)
                .webp({ quality: 70, lossless: false })
                .resize(458,280)
                .toBuffer()
                .then(buffer => {
                    params.Body = buffer;
                    params.Key = 'thumb/458X280/' + file.originalFilename;
                    params.ContentType="image/webp";
                    s3.upload(params, (err, response) => {          
                        if (err) {
                            console.log("s3FileUploadWithFilters: Process 4 error", err);
                            callback(err);
                        } else {
                            console.log("s3FileUploadWithFilters: Process 4 done");
                            let img4 = parseFloat((buffer.length * 0.000001).toFixed(2));
                            callback(null, img4);
                        }
                    });
                });
            },
            function (callback) {
                console.log("s3FileUploadWithFilters: Process 5");
                sharp(file.filepath)
                .webp({ quality: 70, lossless: false })
                .resize(125,125)
                .toBuffer()
                .then(buffer => {
                    params.Body = buffer;
                    params.Key = 'thumb/125X125/' + file.originalFilename;
                    params.ContentType="image/webp";
                    s3.upload(params, (err, response) => {
                        if (err) {
                            console.log("s3FileUploadWithFilters: Process 5 error", err);
                            callback(err);
                        } else {
                            console.log("s3FileUploadWithFilters: Process 5 done");
                            let img5 = parseFloat((buffer.length * 0.000001).toFixed(2));
                            callback(null, img5);
                        }
                    });
                });
            },
            function (callback) {
                console.log("s3FileUploadWithFilters: Process Final");
                sharp(file.filepath)
                .webp({ quality: 70, lossless: false })
                .toBuffer()
                .then(buffer => {
                    params.Body = buffer;
                    params.Key = file.originalFilename;
                    params.ContentType="image/webp";
                    s3.upload(params, (err, response) => {
                        if (err) {
                            console.log("s3FileUploadWithFilters: Process Final error", err);
                            callback(err);
                        } else {
                            console.log("s3FileUploadWithFilters: Process Final done");
                            let img6 = parseFloat((params.Body.length * 0.000001).toFixed(2));
                            callback(null, img6);
                        }
                    });
                })
            }
        ], function (err, result) {
            if (err) {
                console.log("Error in S3 upload:", err);
                cb(err);
            } else {
                let total_size = result.reduce((a, b) => a + b, 0);
                cb(null, result);
            }
        });
    },
    multipleFileUploadToOldImgS3: function (image_name,file_path) {
        return new Promise((resolve, reject) => {
            var params = {
                Bucket: process.env.USER_IMG_BUCKET,
                Key: image_name,
                //ContentType: file.mimetype,
                Body: '',
                ACL: 'public-read'
            };
            var width = 375;
            var height = 250;
            async.series([
                /* function (callback) {
                    sharp(file_path)
                    .resize(width,height)
                    .toBuffer()
                    .then(buffer => {
                        params.Body = buffer;
                        params.Key = 'thumb/'+'375X250/'+image_name;
                        s3.upload(params, (err, response) => {
                            if (err) {
                                callback(err);
                            } else {
                                callback();
                            }
                        });
                    });
                },
                function (callback) {
                    sharp(file_path)
                    .resize({ width: 800 })
                    .toBuffer()
                    .then(buffer => {
                        params.Body = buffer;
                        params.Key = 'thumb/'+'800X800/'+image_name;
                        s3.upload(params, (err, response) => {
                            if (err) {
                                callback(err);
                            } else {
                                callback();
                            }
                        });
                    });
                },
                function (callback) {
                    sharp(file_path)
                    .resize(458,380)
                    .toBuffer()
                    .then(buffer => {
                        params.Body = buffer;
                        params.Key = 'thumb/'+'458X280/'+image_name;
                        s3.upload(params, (err, response) => {
                            if (err) {
                                callback(err);
                            } else {
                                callback();
                            }
                        });
                    });
                },
                function (callback) {
                    params.Body = fs.readFileSync(file_path);
                    params.Key = image_name;
                    s3.upload(params, (err, response) => {
                        if (err) {
                            callback(err);
                        } else {
                            callback();
                        }
                    });
                }, */
                function (callback) {
                    var params1 = {
                        Bucket: process.env.USER_IMG_BUCKET,
                        Key: image_name
                    };
                    s3.getObject(params1, function(err, data) {
                        if(data && data.Body){
                            sharp(data.Body)
                            .resize({ width: 1500 })
                            .toBuffer()
                            .then(buffer => {
                                params.Body = buffer;
                                params.Key = 'thumb/'+'1500X1500/'+image_name;
                                s3.upload(params, (err, response) => {
                                    if (err) {
                                        callback(err);
                                    } else {
                                        callback();
                                    }
                                });
                            });
                        }else{
                            callback(err);
                        }
                    });

                    // bufferpath = fs.readFileSync(file_path);
                    // sharp(bufferpath)
                    // .resize({ width: 1500 })
                    // .toBuffer()
                    // .then(buffer => {
                    //     params.Body = buffer;
                    //     params.Key = 'thumb/'+'1500X1500/'+image_name;
                    //     s3.upload(params, (err, response) => {
                    //         if (err) {
                    //             callback(err);
                    //         } else {
                    //             callback();
                    //         }
                    //     });
                    // });
                }
            ], function (err) {
                if (err) {
                    return resolve({ status: false });
                } else {
                    return resolve({ status: true });
                }
            });
            /* var bol_thumb_newpath = UPLOAD_IMAGE_ROOT_PATH+'/thumb/'+image_name;
            var bol_newpath = UPLOAD_IMAGE_ROOT_PATH+'/'+image_name;

            sharp(file.path)
            .resize({ width: 800 })
            .toBuffer()
            .then(buffer => {
                params.Body = fs.readFileSync(file.path);
                s3.upload(params, (err, response) => {
                    console.log("s3 response", response);
                    return resolve({ name: file.name })
                });
            });  */
        });
    },
    localFileUpload: function (width,height,image_name,old_path) {
        return new Promise((resolve, reject) => {
image_name = image_name.replace(utils.matchExtension, '.webp')
            var bol_thumb_newpath = UPLOAD_IMAGE_ROOT_PATH+'/thumb/'+image_name;
            var bol_newpath = UPLOAD_IMAGE_ROOT_PATH+'/'+image_name;

            sharp(old_path)
            .webp({ quality: 70, lossless: false })
            .resize(width, height)
            .toFile(bol_thumb_newpath, function(err) {
                fse.move(old_path, bol_newpath)
                .then(() => {
                    return resolve({ name: image_name });
                })
                .catch(err => {
                    console.error(err)
                });
            });
        });
    },
    tempFileUploadNew: function (image_name, old_path, callback) {
        var bol_newpath = UPLOAD_IMAGE_ROOT_PATH +'/temp/'+ image_name;
        sharp(old_path)
        .resize(350, 350)
        .toFile(bol_newpath, function(err) {
            callback(err, { name: image_name });
        });
    },
    tempFileUpload: function (image_name,old_path) {
        return new Promise((resolve, reject) => {
            var bol_newpath = UPLOAD_IMAGE_ROOT_PATH+'/temp/'+image_name;
            sharp(old_path)
            .resize(350, 350)
            .toFile(bol_newpath, function(err) {
                return resolve({ name: image_name });
            });
            // fse.move(old_path, bol_newpath)
            // .then(() => {
            //     return resolve({ name: image_name });
            // })
            // .catch(err => {
            //     console.error(err)
            // });
        });
    },
    local458X280FileUpload: function (width,height,image_name,old_path) {
        return new Promise((resolve, reject) => {

            var bol_thumb_newpath = UPLOAD_IMAGE_ROOT_PATH+'/thumb/458X280/'+image_name;
            //var bol_newpath = UPLOAD_IMAGE_ROOT_PATH+'/'+image_name;

            sharp(old_path)
            .resize(width, height)
            .toFile(bol_thumb_newpath, function(err) {
                return resolve({ name: image_name });
            });
        });
    },
    local800FileUpload: function (width,height,image_name,old_path) {
        return new Promise((resolve, reject) => {

            var bol_thumb_newpath = UPLOAD_IMAGE_ROOT_PATH+'/thumb/800X800/'+image_name;
            //var bol_newpath = UPLOAD_IMAGE_ROOT_PATH+'/'+image_name;

            sharp(old_path)
            .resize({ width: width })
            .toFile(bol_thumb_newpath, function(err) {
                return resolve({ name: image_name });
            });
        });
    },
    deleteObject: function (file) {
        return new Promise((resolve, reject) => {

            var params = {
                Bucket: process.env.USER_IMG_BUCKET,
                Key: file,
            };

            s3.deleteObject(params, (err, data) => {
                if (err) console.log("err=========>", err);
                console.log("params=====>", params);
                console.log("data==============>", data);
                return resolve(data);
            });
        });
    },
    deleteObjects: function (file) {
        return new Promise((resolve, reject) => {

            var params = {
                Bucket: process.env.USER_IMG_BUCKET,
                Delete: {
                 Objects: [
                    { Key: file },
                    { Key: "thumb/375X250/"+file },
                    { Key: "thumb/800X800/"+file },
                    { Key: "thumb/458X280/"+file },
                    { Key: "thumb/125X125/"+file }
                 ],
                 Quiet: false
                }
               };

            s3.deleteObjects(params, (err, data) => {
                if (err) console.log("err=========>", err);

                return resolve(data);
            });
        });
    },
    validateExpress: function (rulesObj) {
        return function (req, res, next) {
            // Validating Input
            var validation = new Validator(req.body, rulesObj);
            if (validation.fails()) {
                //Validating fails
                var errorObj = validation.errors.all();

                req.flash("error", errorObj[Object.keys(errorObj)[0]][0])
                return res.redirect('back');
            } else {
                return next();
            }
        }
    },
    randomString: function (len, charSet) {
        charSet = charSet || 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        var randomString = '';
        for (var i = 0; i < len; i++) {
            var randomPoz = Math.floor(Math.random() * charSet.length);
            randomString += charSet.substring(randomPoz, randomPoz + 1);
        }
        if (process.env.serverenv == "development" || process.env.serverenv == "uat") {
            //randomString = "12345678";
        }
        return randomString;
    },
    otpString: function () {
        if (process.env.serverenv == "development" || process.env.serverenv == "uat") {
            return "1234";
        } else {
            return Math.floor(Math.random() * 900000) + 100000;
        }
    },
    crypto: function (text, type) {
        var algorithm = 'aes256'; // or any other algorithm supported by OpenSSL
        var key = 'EWOPas**$%^#$%$EncKeyS432****3523Ssd';
        if (type.toString() === 'encrypt') {
            var cipher = crypto.createCipher(algorithm, key);
            console.log(text);
            var encrypted = cipher.update(text, 'utf8', 'hex') + cipher.final('hex');
            return encrypted;
        } else if (type.toString() === 'decrypt') {
            var decipher = crypto.createDecipher(algorithm, key);
            var dec = decipher.update(text, 'hex', 'utf8') + decipher.final('utf8');
            return dec;
        }
    },
    postLogin: function (userData, newdata, checkSecQues, callback) {
        // generation login token
        var rand = FUNC.generateOTP();
        var user_id = userData._id.toString();
        c.log("newdata---->", newdata);

        if (checkSecQues && userData.answer == "") {
            var err = {};
            err.message = DM.NoSecurityQuestion;
            err.secQues = true;
            callback(err);
        }
        else if (userData.deviceToken != "" && userData.deviceToken != newdata.deviceToken) {
            var err = {};
            err.message = DM.MultiDeviceErr;
            callback(err);
        } else {
            // FUNC.generateJWTToken(user_id, function(login_token) {
            var login_token = FUNC.crypto(user_id + rand, 'encrypt').toString();

            User.findOneAndUpdate({
                _id: ObjectId(user_id)
            }, {
                    $set: {
                        deviceToken: newdata.deviceToken,
                        os: newdata.os,
                        loginToken: login_token,
                        passwordAttempts: 0,
                        verification: 1,
                        pushToken: newdata.pushToken,
                        lastActivity: moment().format()
                    }
                }, { new: true })
                .exec(function (err, user) {
                    if (err) {
                        callback(err);
                    } else {
                        var localObj = user.toObject();
                        callback(null, localObj);
                    }
                });
            // });
        }


    },
    Auth: function (req, res, next) {
        if (req.url == '/login' || req.url == '/forgot_password' || req.url == '/privacy' || req.url == '/terms' || req.url == '/activation' || req.url == '/password_reset') {
            if (req.session.user) {
                return res.redirect('/');
            }
            return next();
        } 
        else if (req.session.user) {
            var user_can_access = false;

            var originl_url = req.originalUrl;

            var allowed_urls = [
                '/forgot_password', '/change_password', '/reset', '/login', '/logout', //guest users access
                '', '/', // dashboard access
                '/menu', '/role' // super admin access
            ];
            if (allowed_urls.indexOf(originl_url) > -1) {
                // dashboard and guest login access
                user_can_access = true;
            } 
            else {
                //other pages access
                var current_url = originl_url.split("/");
                var controller = current_url[1];
                var action = current_url[2];
                var permissions_arr = req.session.permissions;
                var permissions = permissions_arr.find(o => o.slug === '/' + controller);
                if (permissions) {
                    if (action) {
                        if (action.indexOf('ajax') > -1) {
                            action = action.substr(0, controller.length + 5);
                        }
                        // CRUD premission check
                        switch (action) {
                            case controller + 'sajax':
                                if (permissions.access == 1) {
                                    user_can_access = true;
                                }
                                break;
                            case 'add':
                                if (permissions.create == 1) {
                                    user_can_access = true;
                                }
                                break;
                            case 'show':
                                if (permissions.read == 1) {
                                    user_can_access = true;
                                }
                                break;
                            case 'status':
                            case 'edit':
                                if (action == 'edit' && controller == 'user' && req.session.user._id ==  current_url[3]) {
                                    user_can_access = true;
                                }else if (permissions.update == 1) {
                                    user_can_access = true;
                                }
                                break;
                            case 'delete':
                                if (permissions.delete == 1) {
                                    user_can_access = true;
                                }
                                break;
                            default:
                                user_can_access = false;
                                break;
                        }
                    } 
                    else {
                        // Listing permission check
                        if (permissions.access == 1) {
                            user_can_access = true;
                        }
                    }
                } 
                else {
                    return next();
                    req.flash('error', DM.ROLE_NOT_ASSIGNED);
                    return res.redirect('/');
                }

                //by pass for super admin menu and roles page
                if (controller == 'menu' || controller == 'role') {
                    user_can_access = true;
                }
            }

            if (req.session.user.role == 'admin') {
                user_can_access = true;
            }

            //if (user_can_access) {
                return next();
            //} else {
            //    req.flash('error', DM.UNAUTHORIZED_ACCESS);
            //    return res.redirect('/');
            //}
        } 
        else {
            return res.redirect("/login");
        }
    },
    sendMail: function (template, subject, emailTo, email_data, callback) {
        var transport = nodemailer.createTransport({
            SES: new AWS.SES({
                apiVersion: '2010-12-01'
            })
        });

        var email = new Email({
            views: {
                options: {
                    extension: 'ejs'
                }
            },
            message: {
                from: process.env.SES_FROM,
                to: emailTo,
                subject: subject      
            },
            transport: transport,
            send: true, // comment not to send emails in development/test env:
            preview: false, // whether or not to preview email in browser
            // htmlToText: false
        });

        // An example users object with formatted email function
        var locals = {
            custom: email_data
        };
        locals.site_title = process.env.SITE_TITLE;
        locals.email_logo = process.env.WEBSITE_URL + "images/ewo_300.png";
        locals.angular_url = process.env.ANGULAR_URL;
        locals.cYear = new Date().getFullYear();

        email.send({
                template: path.join(__dirname, '../templates/', template),
                locals: locals,
            })
            .then(function(results){
                return callback(null);
            })
            .catch(function(e){
                console.log(e);
                return callback(e);
            });
    },
    generateJWTToken: function (userId, callback) {
        var jwt = require('./jwtToken.js');
        jwt.generateKey(userId, function (err, token) {
            callback(token);
        });
    },
    decodeJWTToken: function (token, callback) {
        var jwt = require('./jwtToken.js');
        jwt.decodeToken(token, function (err, data) {
            callback(data);
        });
    },
    getExtension: function (file_name, callback) {
        var file_ext = file_name.split('.');
        callback(null, file_ext[1]);
    },
    uploadImage: function (file, file_path, cb) {
        var path = require('path');

        console.log("FILE PATAH AND DETAILS ", file);
        var file_name = file.originalFilename;
        fs.readFile(file.path, function (err, data) {
            console.log("ERROR 208", err)
            FUNC.getExtension(file_name, function (err, image_ext) {
                if (err) {
                    console.log("ERROR 211", err)

                    callback(err);
                } else {
                    var mkdirp = require('mkdirp');
                    upload_path = process.env.UPLOAD_PATH + file_path;
                    var image_new_name = 'img' + Date.now() + crypto.randomBytes(3).toString('hex') + '.' + image_ext;
                    var path_3x = path.join(upload_path, 'thumb_3x');
                    var path_2x = path.join(upload_path, 'thumb_2x');
                    var path_1x = path.join(upload_path, 'thumb_1x');
                    var newPath = path.join(upload_path, image_new_name);
                    var newPath_3x = path.join(path_3x, image_new_name);
                    var newPath_2x = path.join(path_2x, image_new_name);
                    var newPath_1x = path.join(path_1x, image_new_name);
                    if (!fs.existsSync(upload_path)) {
                        mkdirp.sync(upload_path, 0777);
                    }
                    if (!fs.existsSync(path_3x)) {
                        mkdirp.sync(path_3x, 0777);
                    }
                    if (!fs.existsSync(path_2x)) {
                        mkdirp.sync(path_2x, 0777);
                    }
                    if (!fs.existsSync(path_1x)) {
                        mkdirp.sync(path_1x, 0777);
                    }
                    async.series([
                        // Main File upload
                        function (callback) {
                            fs.writeFile(newPath, data, function (err) {
                                if (err) {
                                    callback(err);
                                } else {
                                    callback();
                                }
                            });
                        },
                        // 3x File upload
                        function (callback) {
                            gm(file.path).resize('960', '210').write(newPath_3x, function (err) {
                                if (err) {
                                    callback(err);
                                } else {
                                    callback();
                                }
                            });

                        },
                        // 2x File upload
                        function (callback) {
                            gm(file.path).resize('640', '140').write(newPath_2x, function (err) {
                                if (err) {
                                    callback(err);
                                } else {
                                    callback();
                                }
                            });
                        },
                        // 1x File upload
                        function (callback) {
                            gm(file.path).resize('320', '70').write(newPath_1x, function (err) {
                                if (err) {
                                    callback(err);
                                } else {
                                    callback();
                                }
                            });
                        }
                    ], function (err) {
                        if (err) {
                            cb(err);
                        } else {
                            cb(null, image_new_name)
                        }

                    })
                }
            });
        });

    },
    uploadProfileImage: function (file, file_path, cb) {
        var path = require('path');
        var file_name = file.originalFilename;
        fs.readFile(file.path, function (err, data) {
            FUNC.getExtension(file_name, function (err, image_ext) {
                if (err) {
                    callback(err);
                } else {
                    var mkdirp = require('mkdirp');
                    upload_path = process.env.UPLOAD_PATH + file_path;
                    var image_new_name = 'img' + Date.now() + crypto.randomBytes(3).toString('hex') + '.' + image_ext;
                    var thumbPath = path.join(upload_path, 'thumb');
                    var newPath = path.join(upload_path, image_new_name);
                    var newPath_3x = path.join(thumbPath, image_new_name);

                    if (!fs.existsSync(upload_path)) {
                        mkdirp.sync(upload_path, 0777);
                    }
                    if (!fs.existsSync(thumbPath)) {
                        mkdirp.sync(path_3x, 0777);
                    }
                    if (!fs.existsSync(path_2x)) {
                        mkdirp.sync(path_2x, 0777);
                    }
                    if (!fs.existsSync(path_1x)) {
                        mkdirp.sync(path_1x, 0777);
                    }
                    async.series([
                        // Main File upload
                        function (callback) {
                            fs.writeFile(newPath, data, function (err) {
                                if (err) {
                                    callback(err);
                                } else {
                                    callback();
                                }
                            });
                        },
                        // 3x File upload
                        function (callback) {
                            gm(file.path).resize('960', '210').write(newPath_3x, function (err) {
                                if (err) {
                                    callback(err);
                                } else {
                                    callback();
                                }
                            });

                        },
                        // 2x File upload
                        function (callback) {
                            gm(file.path).resize('640', '140').write(newPath_2x, function (err) {
                                if (err) {
                                    callback(err);
                                } else {
                                    callback();
                                }
                            });
                        },
                        // 1x File upload
                        function (callback) {
                            gm(file.path).resize('320', '70').write(newPath_1x, function (err) {
                                if (err) {
                                    callback(err);
                                } else {
                                    callback();
                                }
                            });
                        }
                    ], function (err) {
                        if (err) {
                            cb(err);
                        } else {
                            cb(null, image_new_name)
                        }
                    })
                }
            });
        });

    },
    date_formate: function (date) {
        var formate = DM.DATE_FORMATE;
       // var new_date = moment(date).format(formate);
        moment.defaultFormat = "MM/DD/YY HH:mm";
        const new_date = moment(date).subtract('7','hours').format(moment.defaultFormat);
        //var new_date = moment(date).subtract('7','hours').format(formate);
        return new_date;
    },
    date_formate_new: function (date) {
        var formate = DM.DATE_FORMATE;
       // var new_date = moment(date).format(formate);
       // moment.defaultFormat = "MM/DD/YY HH:mm";
       moment.defaultFormat = "MMM D, YYYY[   ]h:mma";
        const new_date = moment(date).format(moment.defaultFormat);
        //var new_date = moment(date).subtract('7','hours').format(formate);
        return new_date;
    },
    stringTruncate(str, length) {
        if (length == null) {
            length = 100;
        }
        var ending = '...';
          if (str.length > length) {
            return str.substring(0, length - ending.length) + ending;
          } else {
            return str;
          }
    },
    diff_dates: function (dt2, dt1) {
        var diff =(dt2.getTime() - dt1.getTime()) / 1000;
        diff /= (60 * 60 * 24 * 7);
        var weeks =  Math.abs(Math.round(diff));
        if(weeks < 5) {
            return weeks+' Wk';
        } else {
            var diff =(dt2.getTime() - dt1.getTime()) / 1000;
            diff /= (60 * 60 * 24 * 30);
            var months =  Math.abs(Math.round(diff));
            return months+' Mo';
        }
    },
    validateEmail: function (email) {
        const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    },
    tokenAuth: function (req, res, next) {
        var jwt = require('./jwtToken.js');
        jwt.decodeKey(req.headers.access_token, function (data) {
            if (data.exp) {
                if (new Date(data.exp * 1000).getTime() > new Date().getTime()) {
                    req.email = data.email;
                    return next();
                }
                return res.status(HttpStatus.UNAUTHORIZED_ACCESS).json({status: "error", message: "Your access period has been expired."})
            }
            res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "You do not have access."})
        });
    },
    generateUsername: function (fullname, callback) {
        if (!fullname) {
            return '';
        }
        str = fullname.replace(utils.trimRegex, '');
        if (utils.isLatin.test(str)) {
            str = str.replace(utils.invalidLatinChars, '');
        }
        str = str.toLocaleLowerCase();
        str = str.replace(utils.collapseWhitespace, '');
        str = str.replace(utils.collapseDash, '');
        str = str.replace(utils.trimTrailingDash, '');
        str = str.replace(utils.trimLeadingDash, '');
        callback(null, str);
    }

}
