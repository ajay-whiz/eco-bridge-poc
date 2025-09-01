var express = require('express');
var router = express.Router();
const Image = require('../models/Image').Image;
const Gallery = require('../models/Gallery').Gallery;
const User = require('../models/User').User;
var formidable = require('formidable');
const WpGalleryView = require('../models/WpGalleryView').WpGalleryView;
const SearchLogs = require('../models/SearchLogs').SearchLogs;
var request = require('request');

router.get('/images', function(req, res, next) {
    var reqData = req.query; 
    var columnNo = (reqData.order != undefined) ?parseInt(reqData.order):'';
    
    var sortByColumn = '';
    switch (columnNo) {
        case 1:
			sortByColumn = { sort: { 'created': -1 }};
        break;
        case 2:
			sortByColumn = { sort: { 'updated': -1 }};
        break;
        case 3:
			sortByColumn = { sort: { 'title': -1 }};
        break;   
        case 4:
			sortByColumn = { sort: { 'total_view': -1 }};
        break;     			
        case 5:
			sortByColumn = { sort: { 'total_click': -1 }};
        break;    			
        case 6:
			sortByColumn = { sort: { 'link': -1 }};
        break; 
        case 7:
			sortByColumn = { sort: { 'category': -1 }};
        break; 
        case 8:
			sortByColumn = { sort: { 'description': -1 }};
        break; 
        case 9:
			sortByColumn = { sort: { 'created': 1 }};
        break;
        case 10:
			sortByColumn = { sort: { 'updated': 1 }};
        break;
        case 11:
			sortByColumn = { sort: { 'title': 1 }};
        break;   
        case 12:
			sortByColumn = { sort: { 'total_view': 1 }};
        break;     			
        case 13:
			sortByColumn = { sort: { 'total_click': 1 }};
        break;    			
        case 14:
			sortByColumn = { sort: { 'link': 1 }};
        break; 
        case 15:
			sortByColumn = { sort: { 'category': 1 }};
        break; 
        case 16:
			sortByColumn = { sort: { 'description': 1 }};
        break;   			
        default:
			sortByColumn = { sort: { 'created': -1 }};
            break;
    }
    let result = [];
    let responseData = {'status':'error','entities':result};
    // get promotion data
    Image.find({status:true,is_deleted:false,image_status:"Published"}, null, sortByColumn,  function(err, result1) {
        if (err) 
        return res.status(400).json(responseData);
        if(result1 && result1.length > 0){
            result1.forEach(element => {
                var label = '';
                var label_link = '';
                if(element.is_promotion) {
                    label = element.promotion_title;
                    label_link = element.label_link;
                }
                result.push({'title':element.title,'content':element.description,'tags':element.tags,
                'image_125':element.picture_125_url,
                'image_375':element.picture_thumb_url,
                'image_458':element.picture_458_280_url,'image_800':element.picture_800_url,'image_1500':element.picture_1500_url,'image_id':element._id,'dimension':element.dimensions,'file_type':element.file_type, 'label': label, 'label_link':label_link});
            });
            responseData.status = 'success';
            responseData.entities = result;
            return res.status(200).json(responseData);
        }else{
            return res.status(200).json(responseData); 
        } 
    });
});

router.post('/images/click',passport.authenticate('jwt', { session: false}), function(req, res, next) {
    var user_id = req.body.user_id;
    var image_id = req.body.image_id;
    var todayDate = new Date();
    todayDate =  moment(todayDate).format("YYYY-MM-DD");

    Image.findOneAndUpdate({ _id: image_id}, { $inc: { total_click: 1 } }, {new: true },function(err, response) { 
    });
    var localData = {};    
    localData.image_id = image_id;
    localData.user_id      = user_id;
    localData.type          = "image"; 
    localData.click_date = todayDate; 
    localData.clicks = 1;
    localData.page      = req.body.page;
    localData.plateform = "wp";
    localData.story_id = req.body.story_id;
    var galleryview = new WpGalleryView(localData); 
    galleryview.save(function(err, imageData) {
        if (err) {
            return res.json({"status" :"error" ,"message": 'Image id not found.' }); 
        } else {
            return res.json({"status" :"success" ,"message":'Image clicked successfully.'});  
        }
    });
});

router.post('/images/view',passport.authenticate('jwt', { session: false}), function(req, res, next) {
    // var user_id = req.body.user_id;
   /*  if(typeof req.body.ip_address == 'undefined' || req.body.ip_address == ''){
        return res.json({"status" :"error" ,"message": 'IP address is required.'});
    } */
    var user_id = req.body.user_id;
    var image_ids = req.body.image_id;
    var todayDate = new Date();
    todayDate =  moment(todayDate).format("YYYY-MM-DD");

    var localData = {};    
    //localData.image_id      = image_ids;
    localData.click_date    = todayDate; 
    if(req.body.type){
        localData.type          = req.body.type; 
    }
    //localData.ip_address    = req.body.ip_address; 
    localData.views         = 1; 
    Image.updateMany({ _id: { $in: image_ids }}, { $inc: { total_view: 1 } }, {new: true },function(err, response) {  
    });
    async.eachSeries(image_ids, function(image_id, outCb){
        localData.user_id      = user_id;
        localData.image_id      = image_id;
        localData.click_date    = todayDate; 
        localData.type          = "image"; 
        localData.page      =   req.body.page;
        localData.plateform =  "wp";
        localData.story_id = req.body.story_id;
        var galleryview = new WpGalleryView(localData); 
        galleryview.save(function(err, imageData) {
            if (err) {
                outCb(null)
            } else {
                outCb(null)  
            }
        }); 
        /* WpGalleryView.findOne({
            //ip_address: req.body.ip_address,
            user_id: user_id,
            image_id: image_id,
            click_date:todayDate
        }, function(err, imageData) {
            if (err) {
                return res.json({"status" :"error" ,"message": 'Data not found.' }); 
            } else { 
                if(imageData && imageData.image_id){
                    WpGalleryView.findOneAndUpdate({ _id: imageData._id}, { $inc: { views: 1 } }, {new: true },function(err, response) {
                        if (err) {
                            outCb(null)
                        } else { 
                            outCb(null)
                        } 
                    });
                } else { 
                    localData.user_id      = user_id;
                    localData.image_id      = image_id;
					localData.click_date    = todayDate; 
					localData.type          = "image"; 
                    var galleryview = new WpGalleryView(localData); 
                    galleryview.save(function(err, imageData) {
                        if (err) {
                            outCb(null)
                        } else {
                            outCb(null)  
                        }
                    }); 
                }
            }
        }); */
    },
    function(err) 
    {
        return res.json({"status" :"success" ,"message":'Image viewed successfully.'});
    }); 
});


router.post('/user/add', function(req, res, next) {
    var formData1 = {
        user_id: ObjectId("5cf7c731b3bb123264a09030").toString(),
        email: "test1123@yopmail.com",
        password: 'password',
        phone_number: '1234567894',
        gender: 'f',
        city: 'city',
        state: 'state',
        country: 'country',
        first_name: 'first_name',
        last_name: 'last_name1',
        text: 'last_name dsfds',
        image: fs.createReadStream(UPLOAD_IMAGE_ROOT_PATH + '/thumb/5cf7b09d7a8b552b3817e73aGyHIL5t1G58mar7Uprofile-pic.jpg'),
      };
      request.post({url:WP_API_URL+'/wp-apis.php?type=register', formData: formData1},function(err, httpResponse, body) {
        if(httpResponse.response_code){
            return res.json({"status" :"success" ,"message":"OK"}); 
        }else{
            return res.json({"status" :"error" ,"message":err}); 
        }
    });
});

router.post('/login',passport.authenticate('jwt', { session: false}), function(req, res, next) { 
    
    var userData = JSON.parse(JSON.stringify(req.user));
    delete userData.password;
    delete userData.user_agent;
    delete userData.ip_address;
    delete userData.email_verify;
    delete userData.is_deleted;

    let responseData = {'status':'success','entities':userData};
    return res.status(200).json(responseData); 
});

router.post('/logout', function(req, res, next) { 
    if(typeof req.body.user_id == 'undefined' || req.body.user_id == ''){
        return res.status(404).json({"status" :"error" ,"message": 'User id is required.'});
    }

    User.findOneAndUpdate({
        _id: req.body.user_id
    }, {
        $set: {
            login_token : '',
            ip_address : '',
            user_agent : '',
            is_login : 0
        }
    },{multi:true});
    let responseData = {'status':'success','message':'You are logged out successfully.'};
    return res.status(200).json(responseData);
});

router.post('/login-update', function(req, res, next) { 
    if(typeof req.body.user_id == 'undefined' || req.body.user_id == ''){
        return res.status(404).json({"status" :"error" ,"message": 'User id is required.'});
    }
    if(typeof req.body.source == 'undefined' || req.body.source == ''){
        return res.status(404).json({"status" :"error" ,"message": 'Source is required.'});
    }
    var setVar = {};
    if(req.body.source == 'nodebb') {
        setVar.nodebb_login = true;
    } else if(req.body.source == 'wordpress') {
        setVar.wp_login = true;
    } else {
        return res.status(404).json({"status" :"error" ,"message": 'Invalid Source.'});
    }
    
    User.findOneAndUpdate({
        _id: req.body.user_id
    }, {
        $set: setVar
    }, {
        upsert: true
    }, function (err, user) {
        let responseData = {'status':'success','message':'Login updated successfully.'};
        return res.status(200).json(responseData);
    });;
});


router.get('/search', function(req, res, next) {  

    if(typeof req.query.keyword == 'undefined'){
        return res.status(404).json({"status" :"error" ,"message": 'Keyword is required.'});
    }

    async.waterfall([
        function getImageData(callback){
			var photos = new Array();
            Image.aggregate([
                { "$match": { 
                    "title": new RegExp((req.query.keyword).trim(), 'i'),
                     "is_deleted" : false,
                     "image_status" : "Published" } 
                 }, 
                 { "$project": { "title":1 }  }, 
                 { "$group": { "_id": { "title" : "$title" } } },
                 { "$limit": 5 }
                
            ])
			.cursor({}).exec()
            .on('data', data => { 
				if(typeof data != "undefined" && data){
					photos.push({search_key:data._id.title})
				}
			})
			.on('end', () => callback(null,photos)); 
        },
        function getSearchLogs(photos, callback){
			var recent_search = new Array();
            SearchLogs.aggregate([
                { "$match": { 
                    "search_str": new RegExp((req.query.keyword).trim(), 'i'),
                     "is_deleted" : false,
                } }, 
                { "$group": { "_id": { "search_str" : { $toLower: "$search_str" }, "category" : "$category" },count: { $sum: 1 } } },
                { "$project": { "search_str":1, "category":1,"count":1 }  }, 
                { "$sort": { "count": -1,"category": -1 } },
                { "$limit": 3 }
            ])
			.cursor({}).exec()
            .on('data', data => { 
				if(typeof data != "undefined" && data){
					recent_search.push({search_key:data._id.search_str, category:data._id.category})
				}
			})
			.on('end', () =>{
                let results = {'photos':photos,'recent_search':recent_search};
                callback(null, results);
			});
        }
    ], function (err,results) { 
        var entities = results;
        let responseData = {'status':'success','entities':entities};
        return res.status(200).json(responseData); 

    });
});

router.post('/search_log', function(req, res, next) { 
    if(typeof req.body.search_str == 'undefined' || typeof req.body.category == 'undefined'){
        return res.status(404).json({"status" :"error" ,"message": 'String and category are required.'});
    }

    var localData = {};   
    localData.search_str = req.body.search_str; 
    localData.category = req.body.category;
    if (req.body.slug) {
        localData.slug = req.body.slug;
    }
    if (req.body.param) {
        localData.param = req.body.param;
    }
    var searchlogs = new SearchLogs(localData); 
    searchlogs.save(function(err, logdata) {
        if (err) {
            return res.json({"status" :"error" ,"message": 'Unable to save logs.' }); 
        } else {
            return res.json({"status" :"success" ,"message":logdata});  
        }
    });
    
});

router.post('/images/story', function(req, res, next) {
    Image.updateMany({"used_stories.story_id":req.body.story_id},{ $pull: { used_stories: { story_id:req.body.story_id } } }, {multi:true},function(err, result){
        if(req.body.story_url){
            Image.updateMany({ _id: { $in : req.body.images } },{ $push: { used_stories: { story_id:req.body.story_id, story_url:req.body.story_url } } }, {multi:true},function(err,result){
                return res.json({"status" :"success" ,"message": "Story info added successfully."});  
            });
        }
        else {
            return res.json({"status" :"success" ,"message": "Story info updated successfully."});
        }
    });
    return;
});

router.get('/trending-search', function(req, res, next) { /*link all direct*/
    var recent_search = new Array();
    async.waterfall([
        function getStoriesLogs(callback){
            SearchLogs.aggregate([
                { "$match": {
                    "is_deleted" : false,
                    "slug": { "$exists": true}
                } }, 
                { "$group": { "_id": { "search_str" : "$search_str", "category" : "$category" }, slug: {$first: "$slug"}, param: {$first: "$param"}, count: { $sum: 1 } } },
                { "$project": { "search_str": 1, "category": 1, "count": 1, "slug": 1, "param": 1 }  }, 
                { "$sort": { "count": -1, "category": -1 } },
                { "$limit": 5 }
            ])
			.cursor({}).exec()
            .on('data', data => {
				if(typeof data != "undefined" && data){
					recent_search.push({search_key: data._id.search_str, category: data._id.category, slug: data.slug, param: data.param, count: data.count});
				}
			})
			.on('end', () =>{
                callback(null);
			});
        }
    ], function (err,results) { 
        let entities = {'trending_search':recent_search}; 
        let responseData = {'status':'success','entities':entities};
        return res.status(200).json(responseData); 
    });
});

module.exports = router;