var express = require('express');
var async = require("async");
global.path = require('path');
var favicon = require('serve-favicon');
var cookieParser = require('cookie-parser');
var bodyParser = require('body-parser');
var cors = require('cors');
const winston = require('winston');
// require('./socket/cron/notification');

var businessSeeds = require('./scripts/ewo-business-seeds');
var zipcodeSeeds = require('./scripts/zipcode-seeds');

global._ = require('lodash');
global.moment = require('moment');
//global.multiparty = require('multiparty');
global.expressFileupload = require('express-fileupload');
global.util = require('util');
global.async = require('async');
global.fs = require('fs');
global.urljoin = require('url-join');
global.validator = require('validator');
global.fse = require('fs-extra');
global.sharp = require('sharp');
global.passport = require('passport');
global.jwt = require('jsonwebtoken');
global.csv = require("fast-csv"),
global.csvStream = csv.format({headers: true});


require('dotenv').config();

//global.WP_API_URL = 'http://35.161.87.192/stories';
global.WP_API_URL = process.env.WP_API_URL;
global.BB_API_URL = process.env.BB_API_URL;

// Security Encryption
global.bcrypt = require('bcrypt');

// Common Functions file
global.FUNC = require(process.cwd() + '/functions/functions.js');

// Validation Rules
//global.Validator = require('validatorjs');

global.vrules = require('./validation_rules.js').rules;
global.mongoose = require('mongoose');
global.request = require('request');
global.ObjectId = mongoose.Types.ObjectId;
mongoose.Promise = global.Promise;

var promise = mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    /* other options */
    useUnifiedTopology: true,
    useFindAndModify: false
});

mongoose.set('debug', true);

// const logger = winston.createLogger({
//     level: 'info',
//     format: winston.format.json(),
//     transports: [
//         //
//         // - Write all logs with level `error` and below to `error.log`
//         // - Write all logs with level `info` and below to `combined.log`
//         //
//         new winston.transports.File({ filename: 'error.log', level: 'error' }),
//         new winston.transports.File({ filename: 'combined.log' }),
//     ],
//     exitOnError: false
// });


//
// If we're not in production then log to the `console` with the format:
// `${info.level}: ${info.message} JSON.stringify({ ...rest }) `
//

// if (process.env.NODE_ENV !== 'production') {
//     logger.add(new winston.transports.Console({
//         format: winston.format.simple(),
//     }));
// }

global.HttpStatus = require('http-status-codes');
var index = require('./routes/index');
var configurations = require('./routes/configurations');
var proConfig = require('./routes/pro-config');
var roles = require('./routes/roles');
var ajax = require('./routes/ajax');
var users = require('./routes/users');
var topics = require('./routes/topics');
var messageEvent = require('./routes/messageEvent');
var images = require('./routes/images');
var gallery = require('./routes/gallery');
var wpApi = require('./routes/wpApi');
var mediabook = require('./routes/mediabook');
var campaign = require('./routes/campaign');
var feedback = require('./routes/feedback');
var category = require('./routes/category');
var adsimage = require('./routes/adsimage');
var cron = require('./routes/cron');
var chatRoutes = require('./routes/chatRoutes');
var searchRoutes = require('./routes/search');
var UserPreferenceRoutes = require('./routes/user-preferences');
const EmailDirectoryRoutes = require('./routes/emailDirectory')


var app = express();
var whitelist = ['http://192.168.0.88:4200','http://192.168.0.66:4567', 'https://54.184.59.204:8900','http://localhost:4567','http://192.168.0.74:4567','http://92.168.29.208:8900','http://localhost:4000','http://localhost:4203','http://localhost:8900', 'https://54.184.59.204:8901','https://dev.ewo360.com:8900','https://dev.ewo360.com:4000']
var corsOptions = {
    origin: function (origin, callback) {
        if (whitelist.indexOf(origin) !== -1) {
            callback(null, true)
        } else {
            callback(new Error('Not allowed by CORS'))
        }
    }
}

// logger.stream = {
//     write: function(message, encoding){
//         logger.info(message);
//     }
// };
// app.use(require("morgan")("combined", { "stream": logger.stream }));

var engine = require('ejs-mate');
// view engine setup
app.engine('ejs', engine);
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(cookieParser(process.env.SITE_TITLE));
global.admin_url = process.env.WEBSITE_URL;


global.session = require('express-session');
var MongoStore = require('connect-mongo');
global.cookieParser = require('cookie-parser');
global.flash = require('connect-flash');
global.UPLOAD_IMAGE_ROOT_PATH = __dirname+'/uploads';

global.c = console;

// app.use(
//     session({mongoUrl: mongoose.connection})
// );
// app.use(flash());

app.use(session({
    cookie: {
        maxAge: 60000000
    },
    resave: false,
    saveUninitialized: false,
    secret: process.env.SESSION_SECRET,
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI
    })
}));
app.use(flash());

// uncomment after placing your favicon in /public
app.use(favicon(path.join(__dirname, 'public', 'favicon.ico')));

app.use(function (req, res, next) {

    // Website you wish to allow to connect
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Request methods you wish to allow
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');

    //res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,PATCH,OPTIONS');

    // Request headers you wish to allow
    res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type,Authorization,access_token');

    // Set to true if you need the website to include cookies in the requests sent
    // to the API (e.g. in case you use sessions)
    res.setHeader('Access-Control-Allow-Credentials', true);

    // Pass to next layer of middleware
    next();
});

// app.use(cors(corsOptions));
app.use(cors());


app.use(function(req, res, next) {
    var current_url = req.url;
    var url_actions = current_url.split("/");
    res.locals.admin_url = admin_url;
    res.locals.site_title = process.env.SITE_TITLE;
    res.locals.error_flash = req.flash('error')[0];
    res.locals.success_flash = req.flash('success')[0];
    res.locals.controller = url_actions[1];
    res.locals.WP_API_URL = WP_API_URL;
    res.locals.action = url_actions[2];
    res.locals.currentUser = req.session.user || {};
    res.locals.nav_menus = req.session.permissions || {};


    res.locals.slot_start = parseInt(process.env.SLOT_START);
    res.locals.slot_end = parseInt(process.env.SLOT_END);

    res.locals.currentYear = moment().format('YYYY');

    res.locals.checkTimeSLot = function(slotArr, slotTime) {
        var checked = false;
        for(var i=0;i<slotArr.length;i++){
            var startTime = slotArr[i].start_time.split(" ");
            if(startTime[0].toString() === slotTime.toString()){
                checked = true;
                break;
            }
        }
        return checked;
    };

    res.locals.checkTimeFrame = function(hrs, orders){
        var orderStatus = [];
        var ordersArr = _.filter(orders, (n) => {
            if(n.starttime == (hrs*60)){
                orderStatus.push({status:n.status,id:n.orderId});
                return true;
            }
            return false;
        });
        return {orderLen:_.size(ordersArr), orderStatus:orderStatus};
    }

    switch (req.headers['language']) {
        case 'en':
            global.DM = require('./locale/en/message').Messages;
            break;
        default:
            global.DM = require('./locale/en/message').Messages;
            break;
    }

    return next();
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ limit: '12mb', extended: true }));
app.use(cookieParser());
//app.use(expressFileupload());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(passport.initialize());

app.use(function(req, res, next) {
    res.locals.siteLanguages = function() {
        var languagesObj = [
            { code: 'en', name: 'English' },
            { code: 'ar', name: 'Arabic' }
        ]
        return languagesObj;
    };

    /*res.locals.vehicleYear = function() {
        var d = new Date();
        var yearObj = [];
        for(y=d.getFullYear(); y > 1970 ; y--){
            yearObj.push(y);
        }
        return yearObj;
    };*/

    res.locals.getCountryCodes = function(selected_value =null) {
        var countryCodeObj = require(process.cwd() + '/public/data/CountryCodes.json');
        var html = '<option value="" >Country Code</option>';
        for ( var i = 0; i < countryCodeObj.length; i++)
        {
            var selectedModelCat = ( selected_value == countryCodeObj[ i ].dial_code)?'selected':'';
            html += '<option '+ selectedModelCat +' value="'+countryCodeObj[ i ].dial_code +'">'+countryCodeObj[ i ].name+' '+countryCodeObj[ i ].dial_code+'</option>';
        }
        return html;
    };

    res.locals.getCountryName = function(languages='en',selected_value =null) {
        var countryObj = require(process.cwd() + `/public/data/country-states/${languages}.json`);
        var html = '<option value="">Select Country</option>';
        countryObj.forEach(function(values){
            var selectedModelCat = ( selected_value == values.country)?'selected':'';
            html += '<option '+ selectedModelCat +' value="'+values.country+'">'+values.country+'</option>';
        });
        return html;
    };
    return next();
});

// Import MetaData ---------
if(process.env.IMPORT_APP_METADATA === 'true') {
    console.log("----------- IMPORT_APP_METADATA -----", process.env.IMPORT_APP_METADATA);
    async.waterfall(
        [
            function(cb) {
                // Import zipcode seeds
                zipcodeSeeds.importZipcodes(cb);
            },
            function(result, cb) {
                if(result) {
                    console.log(result);
                }
                // Import business seeds - industry, category, subcategory, services, and conditions-treated
                //businessSeeds.importBusinessMetaData(cb);
            }
        ],
        function(err, result) {
            if(err){
                console.log(err);
            }
            else {
                console.log(result);
            }
        }
    );
}

//Seeding DB for default items like mediabooks, usernames etc.
// require('./scripts/deafultMediabookSeeds')(); // Singh
// require('./scripts/syncUsernames')();

// require('./scripts/zips-seeds')();
// require('./scripts/zipcode-seeds')(); // Added by Ashok to replace the new seeds. 

// require('./scripts/seed-plans')();
// require('./scripts/migrations')(); // Singh
// require('./scripts/categories-services-seeding')();

require('./scripts/importBusinessPros')(app);
require('./scripts/importServiceGroups')(app);
require('./scripts/importCategory.js')(app);
 

app.use('/', index);
app.use('/configuration', configurations);
app.use('/user-preference', UserPreferenceRoutes);
app.use('/search', searchRoutes);
app.use('/pros', proConfig);
app.use('/role', roles);
app.use('/ajax', ajax);
app.use('/user', users);
app.use('/topics', topics);
app.use('/events', messageEvent);
app.use('/image', images);
app.use('/gallery', gallery);
app.use('/wp-api', wpApi);
app.use('/mediabook', mediabook);
app.use('/campaign', campaign);
app.use('/adsimage', adsimage);
app.use('/cron', cron);
app.use('/feedback', feedback);
app.use('/category', category);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/email-directory', EmailDirectoryRoutes);
// app.use('/search', searchRoutes);

if (app.get('env') === 'development') {
    app.use(function(err, req, res, next) {
        if (req.headers.os != undefined) {
            res.status(HttpStatus.INTERNAL_SERVER_ERROR).send({
                error: HttpStatus.getStatusText(HttpStatus.INTERNAL_SERVER_ERROR),
                reply: err.message
            });
        } else {
            res.render('errors/404', { title: 'EWO' });
        }
    });
}

// production error handler
// no stacktraces leaked to user
app.use(function(err, req, res, next) {
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).send({
        error: HttpStatus.getStatusText(HttpStatus.INTERNAL_SERVER_ERROR),
        reply: err.message
    });
});

// error handler 
app.use(function(err, req, res, next) {
    // set locals, only providing error in development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};
    // render the error page
    console.log('abid');
    console.log(err);
    res.status(err.status || 500);
    res.render('error');
});

// app.use(express.static(path.join(__dirname, 'browser')));
// app.get("/*", (req, res) =>
//   res.sendFile(path.join(__dirname, "browser/index.html"))
// );

module.exports = app;
