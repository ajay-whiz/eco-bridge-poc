var express = require('express');
var router = express.Router();
var async = require('async');
var atob = require('atob');
var linkPreview = require('link-preview-js');
const ogs = require('open-graph-scraper');
const jwtToken = require('./../functions/jwtToken.js');
const Random = require("random-js");
const User = require('../models/User.js').User;
const Provider = require('../models/User.js').Provider;
const Image = require('../models/Image.js').Image;
const Role = require('../models/Role.js').Role;
const LoginHistory = require('../models/LoginHistory.js').LoginHistory;
require('../config/passport')(passport);
const GalleryView = require('../models/GalleryView').GalleryView;
const {MailingModel} = require('../models/Mailing.js');

// router.get('/', function (req, res, next) {
//   res.send({
//     status: "App working fine"
//   })
// });


/* GET Index page. */
router.get('/', FUNC.Auth, function (req, res, next) {

    async.parallel({

        userCount: function (callback) {
            User.count({"is_deleted": 0,'role':{ $nin: ['access', 'pro-basic', 'pro-premium']}})
                .exec(function (err, userCount) {
                    callback(null, userCount);
                });
        },
        imageCount: function (callback) {
            Image.count({"is_deleted": 0})
                .exec(function (err, imageCount) {
                    callback(null, imageCount);
                });
        },

        click_rate: function (callback) {
            var click_rate = '0/0';
            var todayDate = new Date();
            todayDate =  moment(todayDate).format("YYYY-MM-DD");
            GalleryView.aggregate([
                { $match: { click_date:todayDate } },
                { $group: { _id: null, totalViews: { $sum: "$views" }, totalClicks: { $sum: "$clicks" } } }
            ]).cursor({}).exec().on('data', record =>
				{
					if(typeof record != "undefined" && record){
						click_rate = record.totalClicks+'/'+record.totalViews;
					}
				}
			)
			.on('end', res => {
				callback(null, click_rate)
			});
        },

        daily_users: function (callback) {
			var totalDailyUser = 0;
            var todayDate = new Date();
            todayDate =  moment(todayDate).format("YYYY-MM-DD");
            LoginHistory.aggregate([
                 { $match: {"created": {'$gt': new Date(todayDate+'T00:00:00.000Z'), '$lt': new Date(todayDate+'T23:59:59.000Z')}} },
                 {
                    $group: {
                       _id: '$user_id',
                        total: {$sum: 1}
                   }
                 }
            ]).cursor({}).exec().on('data', data =>
				{
					if(typeof totalDailyUser != "undefined"){
						totalDailyUser = data.total;
					}
				} )
				.on('end', () => {
					callback(null, totalDailyUser)
				});
        },
    },
    function (err, results) {
        res.render('index', {
            counts: {
                users: results.userCount,
                images: results.imageCount,
                customers: results.customerCount,
                roles: results.roleCount,
                pages: results.pageCount,
                contacts: results.contactCount,
                faqs: results.faqCount,
                country_users:results.countryCount,
                login_role:req.session.user.role,
                click_rate:results.click_rate,
                daily_users:results.daily_users
            }
        });
    })
});


// -------------------- sample template ------------------
/* Admin login with bcrypt hashing */
router.get('/page1', function (req, res) {
  return res.render('sample_templates/page1', {
      title: 'Page1',
  });
});

router.get('/page2', function (req, res) {
  return res.render('sample_templates/page2', {
      title: 'Page2',
  });
});

router.get('/page3', function (req, res) {
  return res.render('sample_templates/page3', {
      title: 'Page3',
  });
});

//---------------------------------------------

/* Admin login with bcrypt hashing */
router.get('/login', FUNC.Auth, function (req, res) {

    var sessionData = {};
    if(req.session.remember_me_session){
      sessionData = req.session.remember_me_session;
    }

    return res.render('login', {
        title: 'Login',
        sessionData: sessionData
    });
});

/* unauthorized access after login  */
router.get('/unauthorized', FUNC.Auth, function (req, res) {
    return res.render('errors/401', {
        title: 'Un Authorized'
    });
});

router.post('/login', FUNC.Auth, function (req, res) {
    // if(req.body['g-recaptcha-response'] === undefined || req.body['g-recaptcha-response'] === '' || req.body['g-recaptcha-response'] === null) {
    //     req.flash('error', 'Incorrect Captcha!');
    //     return res.redirect('/login');
    //   }else{
        if (req.body.email != '' && req.body.email != undefined && req.body.email != '' && req.body.email != undefined) {
            // get encripted password
            var password = req.body.password;
            var email = req.body.email;
            User.findOne({
                'email': email
            },
                function (err, userInfo) {
                    if (err) {
                        return res.redirect('/login');
                    } else {
                        if (userInfo) {
                            if(userInfo.role == 'access' || userInfo.role == 'content_team' || userInfo.role == 'ops') {

                                bcrypt.compare(password, userInfo.password, function (err, hash_result) {
                                    if (hash_result) {
                                        // admin create session
                                        if(userInfo.role == 'ops'){
                                          userInfo.role = 'access';
                                        }
                                        var localData = userInfo.toObject();
                                        delete localData.password;
                                      
                                        //access permissions according to roles
                                        Role.findOne({slug: localData.role})
                                        .populate(
                                            {
                                                'path':'permissions.menu_id'
                                            }
                                        )
                                        .exec(function(err, roleData) {
                                            if (err) {
                                                console.log("Error: ", err);
                                                req.flash('error', DM.ROLE_NOT_ASSIGNED);
                                                return res.redirect('/login');
                                            } 
                                            else {
                                                if(roleData){
                                                  var url_permissions = [];
                                                  var permissions = roleData.permissions;
                                                  permissions.forEach(function(permission){
                                                      var menuObj = {
                                                          menu_id : permission.menu_id._id,
                                                          slug    : permission.menu_id.slug,
                                                          icon    : permission.menu_id.icon,
                                                          title   : permission.menu_id.title,
                                                          dashboard_title   : permission.menu_id.dashboard_title,
                                                          access  : permission.access,
                                                          create  : permission.create,
                                                          read    : permission.read,
                                                          update  : permission.update,
                                                          delete  : permission.delete
                                                      };
                                                      url_permissions.push(menuObj);
                                                  });

                                                  req.session.regenerate(function () {
                                                      if(req.body.remember_me){
                                                          req.session.remember_me_session = req.body;
                                                      }else{ req.session.remember_me_session = '';
                                                      }
                                                       req.session.user = userInfo;
                                                      req.session.permissions = url_permissions;
                                                      return res.redirect('/');
                                                  })
                                                } 
                                                else {
                                                    req.session.regenerate(function () {
                                                        req.session.user = userInfo;
                                                        req.flash('error', DM.ROLE_NOT_ASSIGNED);
                                                        return res.redirect('/');
                                                    })
                                                }
                                            }
                                        });
                                    } else {
                                        req.flash('error', DM.LOGIN_FAILED);
                                        return res.redirect('/login');
                                    }
                                });
                            } else {
                                req.flash('error', DM.LOGIN_FAILED);
                                return res.redirect('/login');
                            }

                        } 
                        else {
                            req.flash('error', DM.LOGIN_FAILED);
                            return res.redirect('/login');
                        }
                    }
                });
        } 
        else {
            req.flash('error', DM.LOGIN_FAILED);
            return res.redirect('/login');
        }
      // }
});

router.get('/verify-email', function (req, res) {
  User.findOne({email: req.query.email}).exec((err, result) => {
    if (err) {
      return res.json({'status': 'error', 'message': 'We are unable to process your request.'});
    }

    if (!result) {
      return res.json({
        'status': 'error',
        'message': DM.INVALID_EMAIL
      });
    }

    if (result.reset_token_expire < new Date()) {
      return res.json({
        'status': 'error',
        'message': 'This link has expired. Please click on Resend Email button to create new link.'
      });
    } else if (result.reset_token === req.query.verifyToken) {
      User.findOneAndUpdate({
        email: result.email
      }, {
        $set: {
          reset_token: null,
          reset_token_expire: null,
          email_verify: true
        }
      }, {
        upsert: false,
        new: true
      }, function (err, userInfo) {
        if (err) {
          return res.json({'status': 'error', 'message': 'Email not verified successfully.'});
        }

        var localData = {};
        localData.user_id = userInfo._id;
        localData.ip_address = req.body.ip_address;
        var loginHistory = new LoginHistory(localData);
        loginHistory.save();

        var tokenData = {
          email: userInfo.email,
          name: userInfo.name,
          username: userInfo.username,
          role: userInfo.role,
          updated: userInfo.updated,
          created: userInfo.created,
          _id: userInfo._id,
          expiresIn: '24h'
        };

        var token = jwtToken.generateKey(tokenData);
        User.update({
          _id: userInfo._id
        }, {
          $set: {
            ip_address: req.body.ip_address,
            user_agent: req.body.user_agent,
            is_login: 1,
            login_token: 'JWT ' + token,
            wp_login: false,
            nodebb_login: false
          }
        }, {multi: true}, function (err, user) {
          var link= 'confirmation_email';
          if(userInfo.role && ['pro-basic', 'pro-premium'].indexOf(userInfo.role) > -1){
            link = 'confirmation_email_pro';
          }
          // return the information including token as JSON
            var emailData = {
              name: `${userInfo.first_name} ${userInfo.last_name}`
            };
            FUNC.sendMail(link, process.env.SITE_TITLE + ' Email verified', userInfo.email, emailData, function (err) {
              if (err) {
                return res.json({'status': 'error', 'message': DM.MAIL_FAILED});
              } else {
                  res.json({
                    'status': 'success',
                    'message': 'Email verified successfully.',
                    token: 'JWT ' + token,
                    user: userInfo
                  });
              }
            });
        });
      });
    } else {
      return res.json({
        'status': 'error',
        'message': 'This link has expired. Please click on Resend Email button to create new link.'
      });
    }
  });
});

router.post('/verify-email', function (req, res) {
  try {
  User.findOne({
    email: req.body.email
  }, function (err, user) {
    if (err) {
      console.log(err);
      return res.json({'status': 'error', 'message': DM.INVALID_EMAIL});
    } 
    else {
      if (user) {
        var isPro = ['pro-basic', 'pro-premium'].indexOf(user.role) > -1;
        if (!user.email_verify) {
          var email = req.body.email;
          const random = new Random.Random(Random.MersenneTwister19937.autoSeed());
          // var random = new Random(Random.engines.mt19937().autoSeed());
          var random_number = FUNC.crypto(random.string(20), 'encrypt');

          var today = new Date();
          today.setHours(today.getHours() + 1)
          User.findOneAndUpdate({
            email: email
          },{
              $set: {
                reset_token: random_number,
                reset_token_expire: today
              }
          },{
              upsert: false
          },  function (err, user) {
                if(err){
                  console.log(err);
                }
            /*EMAIL SEND CODE + RESPONSE*/  
            var emailData = {
              verification_link: `${process.env.ANGULAR_URL}${isPro? 'pro/': ''}verify-email?verifyToken=${random_number}&email=${email}`,
              name: `${user.first_name} ${user.last_name}`
            };
            var template = 'verify_email';
            if(user.role && ['pro-basic', 'pro-premium'].indexOf(user.role) > -1){
              template = 'emails/pro_confirmation_mail';
              emailData['bgColor'] = '#3AA757';
            }
            FUNC.sendMail(template, process.env.SITE_TITLE + ' Email Verification', email, emailData, function (err) {
              if (err) {
                console.log(err)
                return res.json({'status': 'error', 'message': DM.MAIL_FAILED});
              } else {
                console.log("Email sent successfully");
                return res.json({'status': 'success', 'message': 'Email send successfully.'});
              }
            });
          });
        } else {
          return res.json({'status': 'info', 'message': 'Email already verified.'});
        }
      } else {
        return res.json({'status': 'error', 'message': DM.INVALID_EMAIL});
      }
    }
  });
}
catch(err){
  console.log("Error>> ", err);
}
});



/* GET Forgot Password */
router.all('/forgot_password', FUNC.Auth, function (req, res) {
    if (req.method == 'GET') {
        return res.render('forgot_password', {
            title: 'Forgot Password'
        });
    } else if (req.method == 'POST') {
        User.findOne({
            email: req.body.email,
            'role': { $in: ['admin', 'access'] }
        }, function (err, user) {
            if (err) {
                req.flash('error', DM.SOMETHING_WRONG);
                res.redirect('forgot_password');
            } else {
                if (user) {
                    var email = req.body.email;
                    var random = new Random(Random.engines.mt19937().autoSeed());
                    var random_number = FUNC.crypto(random.string(20), 'encrypt');
                    var today = new Date();
                    today.setDate(today.getDate() + 1);
                    User.findOneAndUpdate({
                        email: email
                    }, {
                            $set: {
                                reset_token: random_number,
                                reset_token_expire: today
                            }
                        }, {
                            upsert: false
                        }, function (err, user) {
                            /*EMAIL SEND CODE + RESPONSE*/
                            var emailData = {
                                verification_link: `${process.env.WEBSITE_URL}reset?recoveryToken=${random_number}`
                            }
                            FUNC.sendMail('admin_forgot_password', process.env.SITE_TITLE + ' Password Reset', email, emailData, function (err) {
                                if (err) {
                                    req.flash('error', DM.MAIL_FAILED);
                                    return res.redirect('/forgot_password');
                                } else {
                                    return res.redirect('/forgot_password');
                                }
                            });
                        });
                } else {
                    req.flash('error', DM.INVALID_EMAIL);
                    res.redirect('forgot_password');
                }
            }
        });
    } else {
        req.flash('error', errors);
        return res.redirect('/users/forgot_password');
    }
});



/* Admin Logout */
router.all('/logout', FUNC.Auth, function (req, res) {
    if (req.session.user) {
        req.session.user.destroy; // Deletes the session in the database.
        req.session.user = null; // Deletes the cookie.
    }
    return res.redirect('/login');
});



/* Admin change password  */
router.all('/change_password', FUNC.Auth, function (req, res, next) {
    if (req.method == 'GET') {
        return res.render('change_password', {
            title: 'Change Password'
        });
    } else if (req.method == 'POST') {

        var errors = '';

        var old_password = req.body.old_password;
        var new_password = req.body.new_password;
        var confirm_password = req.body.confirm_password;

        if (new_password !== confirm_password) {
            errors += DM.MANDATORY_MSG + "\n";
        }

        if (old_password == '' || new_password == '' || confirm_password == '' || old_password == 'undefined' || new_password == 'undefined' || confirm_password == 'undefined' || old_password == new_password) {
            errors += DM.MANDATORY_MSG + "\n";
        }

        if (new_password === old_password) {
            errors += "Your new password cannot be the same as your old password." + "\n";
        }
        if (errors === '') {
            User.findOne({
                '_id': req.session.user._id
            }, {
                    email: 1,
                    password: 1
                }, function (err, userInfo) {
                    if (err) {
                        req.flash('error', DM.SOMETHING_WRONG);
                        return res.redirect('/change_password');
                    } else {
                        if (userInfo) {
                            bcrypt.compare(old_password, userInfo.password, function (err, hash_result) {

                                if (hash_result) {
                                    bcrypt.genSalt(10, function (err, salt) {
                                        bcrypt.hash(new_password, salt, function (err, hash) {
                                            User.update({
                                                _id: req.session.user._id
                                            }, {
                                                    $set: {
                                                        'password': hash
                                                    }
                                                }, function (err, result) {
                                                    wp_change_password(userInfo.email,req.body.new_password);
                                                    updateNodeBBUser(userInfo.email,req.body.new_password);
                                                    req.flash('success', DM.PASSWORD_UPDATED_SUCCESS);
                                                    return res.redirect('/change_password');
                                                });
                                        });
                                    });

                                } else {
                                    errors += DM.WRONG_OLD_PASSWORD + "\n";
                                    req.flash('error', errors);
                                    return res.redirect('/change_password');
                                }
                            });

                        } else {
                            errors += DM.INVALID_USER + "\n";
                            req.flash('error', errors);
                            return res.redirect('/change_password');
                        }
                    }
                });
        } else {
            req.flash('error', errors);
            return res.redirect('/change_password');
        }
    }
});

router.all('/reset', function (req, res, next) {
    if (req.method == "GET") {
        User.findOne({ reset_token: req.query.recoveryToken }).exec((err, result) => {
            var isError = false;
            if (err) {
                req.flash('error', 'We are unable to process your request.');
                return res.redirect("/forgot_password");
            }

            if (!result) {
                req.flash('error', 'The recovery link you just used is incomplete. Enter your email to send another one.');
                return res.redirect("/forgot_password");
            }

            if (result.reset_token_expire < new Date()) {
                req.flash('error', 'This link has expired. Enter your email to send another one.');
                return res.redirect("/forgot_password");
            }
            res.render('reset_password', { isError: isError });
        });
    } else if (req.method == "POST") {
        var params = req.body;
        if (params.password != params.confirm_password) {
            req.flash('error', 'Passwords must match.');
            return res.redirect(req.headers['referer']);
        }
        var salt = bcrypt.genSaltSync(10);
        var hash = bcrypt.hashSync(params.password, salt);
        User.findOneAndUpdate({ reset_token: req.query.recoveryToken }, {
            $set: {
                password: hash
            },
            $unset: {
                reset_token: true,
                reset_token_expire: true
            }
        }).exec((err, result) => {
            if (err) {
                req.flash('error', 'We are unable to process your request.');
                return res.redirect(req.headers['referer']);
            }
            return res.redirect("/login");
        })
    }
});

router.post('/api/login', function (req, res) {
  if (!req.headers['Authorization'] && !req.headers['authorization']) {
    return res.json({'status': 'error', 'message': DM.LOGIN_FAILED});
  }
  let auth = atob(req.headers['Authorization'] || req.headers['authorization']),  remember_me = req.body.remember_me;
  let email = auth.split(':')[0], password = auth.split(':')[1];
  if (email && password) {
    var ip_address = req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.socket.remoteAddress || (req.connection.socket ? req.connection.socket.remoteAddress : null);
    var userTypeArray=['customer', 'author', 'user_basic', 'content_team', 'ops'];
    
    if(req.body['user-type']!=undefined){
      userTypeArray=['pro-basic', 'pro-premium', 'user-premium'];
    }
   // userTypeArray=['customer', 'author', 'user_basic', 'content_team','pro-basic', 'pro-premium', 'user-premium'];
    User.findOne({
      'email': email,
      'role': {$in: userTypeArray},
      'status': true,
      'is_deleted': false
    }).populate({
      path: 'business',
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
    }).exec(function (err, userInfo) {
      if (err) {
        return res.json({'status': 'error', 'message': DM.LOGIN_FAILED});
      } else {
        if (userInfo) {
          bcrypt.compare(password, userInfo.password, function (err, hash_result) {
            if (hash_result) {

              var localData = {};
              localData.user_id = userInfo._id;
              localData.ip_address = ip_address;
              var loginHistory = new LoginHistory(localData);
              loginHistory.save(function(err){
                console.log("Error:", err);
              });

              var tokenData = {
                'username': userInfo.username,
                'email': userInfo.email,
                'name': userInfo.name,
                'updated': userInfo.updated,
                'created': userInfo.created,
                '_id': userInfo._id,
                'role': userInfo.role,
                'expiresIn': ((remember_me) ? '720h' : '24h')
              };

              var token = jwtToken.generateKey(tokenData);
              User.update({
                _id: userInfo._id
                }, {
                  $set: {
                    ip_address: ip_address,
                    user_agent: req.headers['user-agent'],
                    is_login: 1,
                    login_token: 'JWT ' + token,
                    wp_login: false,
                    nodebb_login: false
                  }
                }, 
                {multi: true}, 
                function (err, res) {
                  if(err){
                    console.log(err);
                  }
                }
              );

              // return the information including token as JSON
              return res.json({status: 'success', token: 'JWT ' + token, user: userInfo});

            } else {
              return res.json({'status': 'error', 'message': DM.LOGIN_FAILED});
            }
          });
        } else {
          return res.json({'status': 'error', 'message': DM.LOGIN_FAILED});
        }
      }
    });
  } else {
    return res.json({'status': 'error', 'message': DM.LOGIN_FAILED});
  }
});

router.post('/api/logout', passport.authenticate('jwt', { session: false}), function(req, res){
    User.update({
        _id: req.user._id
    }, {
        $set: {
            ip_address : '',
            user_agent : '',
            is_login : 0,
            login_token : '',
            wp_login: false,
            nodebb_login: false
        }
    },function(err,response){
        let responseData = {'status':'success','message':'You are logged out successfully.'};
        return res.status(200).json(responseData);
    });
});

router.post('/user-detail', passport.authenticate('jwt', { session: false}), function(req, res, next) {
    var userData = JSON.parse(JSON.stringify(req.user));
    if (userData.role && ['pro-basic', 'pro-premium'].indexOf(userData.role) > -1) {
      Provider.findOne({_id: req.user._id}, '-password -login_token -login_type -reset_token -reset_token_expire')
        .populate({
          path: 'business',
          populate: [{
            path: 'name',
            model: 'BusinessNames',
            select: '_id, name',
          }, {
            path: 'category',
            model: 'BusinessCategories',
            select: '_id name subcategories',
          }, {
            path: 'locations.location',
            model: 'BusinessLocations'
          }]
        })
        .then(function (userData) {
          return res.json(userData);
        }).catch(function (err) {
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({'status': 'error', 'message': 'Something went wrong.'});
      });
    }
    else if (userData.role && ['user_basic', 'user-premium'].indexOf(userData.role) > -1) {
      User.findOne({_id: req.user._id}, '-password -login_token -login_type -reset_token -reset_token_expire')
        .populate({
          path: 'business',
          populate: [{
            path: 'name',
            model: 'BusinessNames',
            select: '_id, name',
          }, {
            path: 'category',
            model: 'BusinessCategories',
            select: '_id name subcategories',
          }, {
            path: 'locations.location',
            model: 'BusinessLocations'
          }]
        })
        .then(function (userData) {
          return res.json(userData);
        }).catch(function (err) {
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({'status': 'error', 'message': 'Something went wrong.'});
      });
    }
    else {
      delete userData.password;
      delete userData.user_agent;
      delete userData.ip_address;
      delete userData.is_deleted;
      return res.status(200).json(userData);
    }
});

router.post('/api/test-after-login',passport.authenticate('jwt', { session: false}), function(req, res){
    return res.json({"status" :"success" ,"message": 'good' });
});

function wp_change_password(email,password){
    var formData1 = {
        email_address: email,
        password: password
    };
    request.post({url:WP_API_URL+'/wp-apis.php?type=password_change', formData: formData1},function(err, httpResponse, body) {
    });
}
function updateNodeBBUser(email,password){

    var formData1 = {
        email: email,
        password: password,
    };
    request.post({url:BB_API_URL+'/updateepamuser', form: formData1},function(err, httpResponse, body) {
    });
}

router.post('/api/auth/social', function (req, res, next) {
    const {id, email, social_type, access_token} = req.body, ip_address = req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.socket.remoteAddress || (req.connection.socket ? req.connection.socket.remoteAddress : null);
    async.waterfall([function (cb) {
        if (!id || !email || !social_type || !access_token) {
            return cb("Invalid email/login details", HttpStatus.BAD_REQUEST);
        }
        User.findOne({email: email, role: { $in: ['customer', 'author', 'user_basic', 'content_team', 'pro-basic', 'pro-premium', 'user-premium'] }, status : true, is_deleted : false}, function (err, user) {
            if (err) {
                console.log("Social Login Error: fetching user details", err);
                cb("Invalid user details", HttpStatus.BAD_REQUEST);
            }
            else {
                if (user) {
                    cb(null, user);
                }
                else {
                    cb("Invalid user details", HttpStatus.BAD_REQUEST);
                }
            }
        });
    }, function (user, cb) {
        if ((social_type == 'google' && (!user.google_id || user.google_id == id))  || (social_type == 'facebook' && (!user.fb_id || user.fb_id == id))) {
            var localData = {};
            localData.user_id = user._id;
            localData.ip_address = ip_address;
            var loginHistory = new LoginHistory(localData)
            loginHistory.save();

            var jwtToken = require('./../functions/jwtToken.js');
            var tokenData = {username: user.username,'email':user.email,'name':user.name,'updated':user.updated,'created':user.created,'_id':user._id,'role':user.role,'expiresIn':'24h'};
            var token = jwtToken.generateKey(tokenData);
            var update = {ip_address : ip_address, user_agent : req.headers['user-agent'], is_login : 1, login_token: 'JWT ' + token, wp_login: false, nodebb_login: false};
            if (social_type == 'google' && !user.google_id) {
                update.google_id = id;
            }
            if (social_type == 'facebook' && !user.fb_id) {
                update.fb_id = id;
            }
            User.findOneAndUpdate({_id: user._id}, update, {new: true}, function(err, updatedUser){
                if (err) {
                    console.log("Social Login Error: fetching user details", err);
                    cb("Invalid user details", HttpStatus.BAD_REQUEST);
                }
                else {
                    cb(null, null, updatedUser, token);
                }
            });
        }
        else {
            cb("Invalid user details", HttpStatus.BAD_REQUEST);
        }
    }], function (err, statusCode, user, token) {
        if (err) {
            return res.status(statusCode).json({status: 'error', message: err});
        }
        res.json({status: 'success', token: 'JWT '+ token, user: user});
    });
});

router.post('/api/conversation/share', passport.authenticate('jwt', { session: false}), function (req, res, next) {
   var {emails, subject, message, id, url, image_url} = req.body;
   async.waterfall([function (cb) {
        // Save message in mailing
        var mailingData = {
            sub: subject,
            message: message,
            sender: req.user._id,
            recps: emails.split(","),
            cnvrsn: id,
            type: "Conversation"
        };
        var mail = new MailingModel(mailingData);
        mail.save(function (err, mailing) {
            if(err){
                console.log("Save mailing details Error:", err);
                return cb("Error while saving Mailing details", HttpStatus.INTERNAL_SERVER_ERROR);
            }
            cb(null, mailing);
        });
    }, function (mailing, cb) {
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
            cb(null, mailing, ud);
          });
    }, function (mailing, userData, cb) {
        // Generate url to share for each recipient and send mail
        var recipients = emails.split(",").map(function (e) {
            return e.trim();
        }), error = null, statusCode = null;

        async.eachSeries(recipients, function (recipientEmail, nextMail) {
            if (FUNC.validateEmail(recipientEmail)) {
                var emailData = {
                    item_link: url,
                    title: subject,
                    type: 'Conversation',
                    image_url: image_url || null,
                    message: message,
                    picture_url: `${userData.picture_url ? userData.picture_url : ""}`,
                    sender: `${userData.first_name} ${userData.last_name ? userData.last_name.charAt(0).toUpperCase() + '.' : ''}`,
                    bgColor: '#3AA757'
                };
                var emailTemplates="emails/share_email_user";
                userData=JSON.parse(JSON.stringify(userData));
                if (['pro-basic', 'pro-premium'].indexOf(userData.role) > -1) {
                  if (userData.business && userData.business.name && userData.business.name.name) {
                    emailData['sender'] = userData.business.name.name;
                    emailData['bgColor'] = '#3AA757';
                    emailData['tagline'] = userData.business.tagline;
                  }
                  emailTemplates="emails/share_email";
                }
                FUNC.sendMail(emailTemplates, subject, recipientEmail, emailData, function (err) {
                    if (err) {
                        console.log('Error: share email', err);
                        return cb("Some error occured. Couldn't send mail to "+ recipientEmail, HttpStatus.INTERNAL_SERVER_ERROR);
                    }
                    console.log('Mail: Sent.');
                    nextMail();
                });
            }
            else {
                console.log("Skipping: Email Address is not valid", recipientEmail);
                nextMail();
            }
        }, function (error, status) {
            console.log('Processed: All', error);
            cb(error, HttpStatus.INTERNAL_SERVER_ERROR);
        });
    }], function (err, statusCode, mediabookItem) {
        // Send response
        if(err){
            return res.status(statusCode).json({status: "error", message: err});
        }
        res.json({status :"success", message: "Conversation topic shared successfully."});
    });

});

router.get('/api/conversation/getsettings/:uid', passport.authenticate('jwt', { session: false}), async function (req, res, next) {
    var {uid} = req?.params;
    if(!uid){
        return res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "Invalid request."});
    }
    await request.get({
        url: `${process.env.BB_API_URL}/api/getsettings/${uid}`
    }, function (err, response) {
        if (err) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: "error", message: "Error while fetching settings."});
        }
        res.json({status: "success", settings: JSON.parse(response.body)});
    });
});

router.post('/api/conversation/savesettings/:uid', passport.authenticate('jwt', { session: false}), async function (req, res, next) {
  var {uid} = req?.params;
  if(!uid){
      return res.status(HttpStatus.BAD_REQUEST).json({status: "error", message: "Invalid request."});
  }
  await request.post({
      url: `${process.env.BB_API_URL}/api/savesettings/${uid}`,
      form: req.body
  }, function (err, response) {
      if (err) {
          return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({status: "error", message: "Error while fetching settings."});
      }
      res.json({status: "success", settings: JSON.parse(response.body)});
  });
});

router.post('/api/link-preview', function (req, res, next) {
  var regEx = new RegExp(/^(http:\/\/www\.|https:\/\/www\.|http:\/\/|https:\/\/)?[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,}(:[0-9]{1,5})?(\/.*)?$/);
  var {link} = req.body;

  const options = { url: link };
  ogs(options)
    .then((data) => {
      const { error, html, result, response } = data;

      if(error)
      {
        res.json({ status: 'error', data: "data not found " }); 
      }
      //console.log('error:', error);  // This returns true or false. True if there was an error. The error itself is inside the result object.
      //console.log('html:', html); // This contains the HTML of page
      //console.log('result:', result); // This contains all of the Open Graph results
      var test={};
      test.title=result.ogTitle;
      test.description=result.ogDescription;
    // test.image=result.ogUrl;
      test.url=result.ogUrl;

      const httpRegex = /^(http|https):\/\/[^\s/$.?#].[^\s]*$/;

  // Use the map function to find the first HTTP URL
  test.image = result.ogImage.find(obj => httpRegex.test(obj.url));


      
    


      
      res.json({ status: 'success', data: test });
     // console.log('response:', response); // This contains response from the Fetch API
    })
    

  // if (!regEx.test(link)) {
  //   return res.json({status: 'success', message: "Please provide valid link for preview."});
  // }
  // linkPreview.getLinkPreview(link).then(function (data) {
  //   data.images = data.images.filter(function (url) {
  //     return (url.indexOf('png') > -1 || url.indexOf('jpg') > -1 || url.indexOf('PNG') > -1 || url.indexOf('JPG') > -1)? true: false;
  //   });
  //   if (!data.images.length) {
  //     return res.json({status: "success", message: "We were unable to detect a response. Please check the URL."})
  //   }
  //   res.json({status: 'success', data: data});
  // }).catch(function (err) {
  //   if(err.code === 'ENOTFOUND'){
  //     return res.json({status: "success", message: "We were unable to detect a response. Please check the URL."})
  //   }
  //   else{
  //     return res.status(HttpStatus.BAD_REQUEST).json({status: 'error', message: " We were unable to detect a response. Please check the URL. Some URLs do not permit image display on our page."});
  //   }
  // });
/*
  const token = process.env.LINK_PREVIEW_TOKEN;
    request.get(`https://api.linkpreview.net/?key=${token}&q=${link}`, function (err, response) {
      if (err) {
        if (err.code === 'ENOTFOUND') {
          return res.json({ status: "success", message: "We were unable to detect a response. Please check the URL." })
        }
        else {
          return res.status(HttpStatus.BAD_REQUEST).json({ status: 'error', message: "We were unable to detect a response. Please check the URL. Some URLs do not permit image display on our page." });
        }
      }
      res.json({ status: 'success', data: JSON.parse(response.body) });
    })*/
});

// router.post('/getsitemetadata', function (req, res) {
//   var { link } = req.body;
//   if (!link) {
//     return res.json({ status: 'success', message: "Please provide valid link for preview." });
//   }
//   const urlMetadata = require('url-metadata')
//   try {
//     urlMetadata(link)
//       .then((metadata) => {
//         res.json({ status: 'success', data: metadata });
//       },
//         (err) => {
//           if (err.code === 'ENOTFOUND') {
//             return res.json({ status: "success", message: "We were unable to detect a response. Please check the URL." })
//           }
//           else {
//             return res.status(HttpStatus.BAD_REQUEST).json({ status: 'error', message: "We were unable to detect a response. Please check the URL. Some URLs do not permit image display on our page." });
//           }
//         })
//   }
//   catch (err) {
//     console.log('err :>>', err)
//   }
// });
module.exports = router;
