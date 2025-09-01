var express = require('express');
var router = express.Router();
const Gallery = require('../models/Gallery').Gallery;
const Image = require('../models/Image').Image;
var formidable = require('formidable');
const User = require('../models/User').User;
var formidable = require('formidable');
const GalleryView = require('../models/GalleryView').GalleryView;
// var dateFormat = require('dateformat');


/* GET galleries listing. */
router.get('/listing/:id', FUNC.Auth, function(req, res, next) {


    Gallery.find({
        image_id: req.params.id,
        is_deleted: false
    }, function(err, gallery) {
        if (err) {
            req.flash("error", DM.SOMETHING_WRONG)
            res.redirect("/gallery");
        } else {
            return res.render("gallery/index", {
                data: gallery,
                image_id: req.params.id
            });
        }
    }).sort({'order_no': -1});

    //res.render("gallery/index");
});

/* GET galleries_new listing. */
router.get('/', FUNC.Auth, function(req, res, next) {
    var user_id = '';
    var is_gallery = '';
    if(typeof req.query.user_id != undefined){
        user_id = req.query.user_id;
    } 
    if(req.query.is_gallery !== 'undefined' && req.query.is_gallery == 'true'){
        is_gallery = true;
    } 
    res.render("gallery/index_new",{user_id:user_id,isgallery:is_gallery});
});

router.post('/status', FUNC.Auth, function(req, res, next) {
    var localData = {};
    var {
        id,
        status
    } = req.body;
    
    if(status == 'true'){
        localData.status = true;
    } else {
        localData.status = false;
    }
    
    Gallery.update({_id:ObjectId(id)}, {
        $set: localData
    }, function(err, result) {
        if (err) return next(err);
        if (result)
            res.status(200).json({
                message: `status changed ${status}`
            });
    });
});

router.all('/galleryajaxnew/', FUNC.Auth, function(req, res, next) {
    var reqData = req.body;  
    var queryParam = req.query;  
    var searchString = reqData.search.value;
    var columnNo = (reqData.order[0] != undefined) ?parseInt(reqData.order[0].column):'';
    var user_id = '';
    if(reqData.user_id != 'undefined'){ 
        user_id = reqData.user_id;
    } 
    var is_xp = false;
    if(typeof queryParam.is_xp != 'undefined' && queryParam.is_xp == '1'){ 
        is_xp = true;
    }

    var is_banner = false;
    if(typeof queryParam.is_banner != 'undefined' && queryParam.is_banner == '1'){ 
        is_banner = true;
    }
    var img_status = false;
    if(typeof queryParam.img_status != 'undefined' && queryParam.img_status != '' && queryParam.img_status != 'all'){ 
        img_status = queryParam.img_status;
    }
    var is_organic = false;
    if(typeof queryParam.is_organic != 'undefined' && queryParam.is_organic == '1'){ 
        is_organic = true;
    }
    var is_adactive = false;
    if(typeof queryParam.is_adactive != 'undefined' && queryParam.is_adactive == '1'){ 
        is_adactive = true;
    } 

    var start_date = "";
    if( typeof queryParam.start_date != 'undefined' && queryParam.start_date != ''){ 
        start_date = queryParam.start_date;
    } 
    var end_date = "";
    if(typeof queryParam.end_date != 'undefined' && queryParam.end_date != ''){ 
        end_date = queryParam.end_date;
    }
    var is_last_day = false;
    if(typeof queryParam.is_last_day != 'undefined' && queryParam.is_last_day){ 
        is_last_day = true;
    }
    
    var rows_selected = [];
    if(typeof queryParam.rows_selected != 'undefined' && queryParam.rows_selected != ''){
        rows_selected = queryParam.rows_selected.split(',');
        rows_selected = rows_selected.map(item => ObjectId(item));
    }

    var date_today = new Date();
    var customeStartDate = '';
    var customeEndDate = '';  
    var search_criteria = "";
    if(typeof queryParam.search_criteria != 'undefined' && queryParam.search_criteria != ''){ 
        search_criteria = queryParam.search_criteria;
    }
    var search_string = "";
    if(typeof queryParam.search_string != 'undefined' && queryParam.search_string != ''){ 
        search_string = queryParam.search_string;
    }

    var sortOrder = reqData.order[0].dir=='desc'?-1:1; 
    switch (columnNo) {
        case 1:
            var sortCond = { $sort: { "title": sortOrder,"created": sortOrder } };
        break;
        case 3:
            var sortCond = { $sort: { "seq": sortOrder } };
        break;
        case 4:
            var sortCond = { $sort: { "title": sortOrder,"created": sortOrder } };
        break;
        case 5:
            var sortCond = { $sort: { "created": sortOrder } };
        break;  
        case 6:
            var sortCond = { $sort: { "created": sortOrder } };
        break;  
        


        case 7:
            var sortCond = { $sort: { "category": sortOrder,"created": sortOrder } };
        break;    
        case 8:
            var sortCond = { $sort: { "image_type": sortOrder } };
        break;   
        case 9:
            var sortCond = { $sort: { "tags": sortOrder } };
        break;              
        case 10:
            var sortCond = { $sort: { "tags_external": sortOrder } };
        break;              
        case 11:
            var sortCond = { $sort: { "promotion_title": sortOrder } };
        break; 
        case 12:
            var sortCond = { $sort: { "image_status": sortOrder } };
        break;
        case 13:
            var sortCond = { $sort: { "is_alert": sortOrder } };
        break;
        case 14:
            var sortCond = { $sort: { "ad_campaign_type": sortOrder } };
        break;
        case 15:
            var sortCond = { $sort: { "notes.description": sortOrder,"created": sortOrder } };
        break;   
        case 16:
            var sortCond = { $sort: { "notes.description": sortOrder,"created": sortOrder } };
        break;              
        case 17:
            var sortCond = { $sort: { "total_click": sortOrder } };
        break;              
        case 18:
            var sortCond = { $sort: { "total_view": sortOrder } };
        break; 
        case 19:
            var sortCond = { $sort: { "total_like": sortOrder } };
        break; 
        case 20:
            var sortCond = { $sort: { "views": sortOrder } };
        break;
        case 21:
            var sortCond = { $sort: { "total_comment": sortOrder } };
        break;
        case 22:
            var sortCond = { $sort: { "author": sortOrder } };
        break;
        case 23:
            var sortCond = { $sort: { "total_comment": sortOrder,"created": sortOrder } };
        break;
        case 24:
            var sortCond = { $sort: { "description": sortOrder,"created": sortOrder } };
        break;
        case 25:
            var sortCond = { $sort: { "created": sortOrder } };
        break;
        case 26:
            var sortCond = { $sort: { "comments": sortOrder } };
        break;

        default:
            var sortCond = { $sort: { "created": sortOrder } };
            break;
    }
    var matchCond = { 
        $match : { 
            "is_deleted":false,
            is_gallery:true
        } 
    };
    
    if(is_xp) {
        var matchCond = { 
            $match : { 
                "is_deleted":false,
                is_gallery:true,
                subject : {"$exists" : true, "$ne" : ""}
            } 
        };
    }
    if(is_organic) {
        var matchCond = { 
            $match : { 
                "is_deleted":false,
                image_type:'Organic',
                is_gallery:true
            } 
        };
    }

    if(is_adactive) {
        var matchCond = { 
            $match : { 
                "is_deleted":false,
                is_promotion:true,
                is_gallery:true
            } 
        };
    }
    if(img_status) {
        var matchCond = { 
            $match : { 
                "is_deleted":false,
                is_gallery:true,
                image_status:img_status,
            } 
        };
    }

    var username = '';
    User.findOne({'role':'access'},function (err,res) {
        username = res.first_name+' '+res.last_name;
    })


    if( search_string!=undefined && search_string!="" ){
        search_string = search_string.replace("+", "");
        searchString = search_string.replace(/[()]/g, "");
        if(search_criteria.length == 0) {
            search_criteria = 'all';
        }
        if(search_criteria.includes("all")) {
            var or_condition = [ 
                            {title: new RegExp((searchString).trim(), 'i') },
                            {subject: new RegExp((searchString).trim(), 'i') },
                            {tags: new RegExp((searchString).trim(), 'i') },
                            {tags_external: new RegExp((searchString).trim(), 'i') },
                            {promotion_title: new RegExp((searchString).trim(), 'i')},
                            {author: new RegExp((searchString).trim(), 'i')},
                            {description: new RegExp((searchString).trim(), 'i')},
                            {comments: new RegExp((searchString).trim(), 'i')},
                            {"notes.description": new RegExp((searchString).trim(), 'i')},
                        ] ;
        } else {
            var or_condition = [];
            if(search_criteria.includes("title")) {
                var objs = {title: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("subject")) {
                var objs = {subject: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("tags")) {
                var objs = {tags: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("tag_external")) {
                var objs = {tags_external: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("labels")) {
                var objs = {promotion_title: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("author")) {
                var objs = {author: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("description")) {
                var objs = {description: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("comments")) {
                var objs = {comments: new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
            if(search_criteria.includes("notes")) {
                var objs = {"notes.description": new RegExp((searchString).trim(), 'i') }
                or_condition.push(objs);
            }
        }
        var matchCond = { 
                $match : 
                { 
                    "is_deleted":false, 
                    is_gallery:true,
                    $or : or_condition
                }
            };

        if(is_banner) {
            var matchCond = { 
                $match : 
                    { 
                        "is_deleted":false, 
                        is_banner:is_banner,
                        is_gallery:true,
                        $or : or_condition
                    }
            };
        }
        if(is_xp) {
            var matchCond = { 
                $match : { 
                    "is_deleted":false,
                    is_gallery:true,
                    subject : {"$exists" : true, "$ne" : ""},
                    $or : or_condition
                } 
            };
        }
        if(is_organic) {
            var matchCond = { 
                $match : 
                    { 
                        "is_deleted":false, 
                        image_type:"Organic",
                        is_gallery:true,
                        $or : or_condition
                    }
            };
        }
        if(is_adactive) {
            var matchCond = { 
                $match : 
                    { 
                        "is_deleted":false, 
                        is_promotion:true,
                        is_gallery:true,
                        $or : or_condition
                    }
            };
        }
        if(img_status) {
            var matchCond = { 
                $match : 
                    { 
                        "is_deleted":false, 
                        is_gallery:true,
                        image_status:img_status,
                        $or : or_condition
                    }
            };
        }
    }

    if(typeof queryParam.is_selected != 'undefined' && queryParam.is_selected == 1) {
        var matchCond = { 
            $match : { 
                "is_deleted":false,
                is_gallery:true,
                "_id": { $in: rows_selected }
            } 
        };
    }
    queryAggregate = [
        matchCond,
        sortCond
    ];
	
	var total = 0;
	var response = {};
	response.draw = 0;
	if(reqData.draw !=undefined  ){
		response.draw = parseInt(reqData.draw)+1;
	}
	response.recordsTotal= total;
	response.recordsFiltered= total;
	response.data	= new Array();
    var imgData	= new Array();
	var skip = parseInt(reqData.start);
    var serial_no =skip + 1;
	var limit = parseInt(reqData.length);
	async.parallel({
		checkTotalUsers: function(callback){
			Image.aggregate(queryAggregate).cursor({}).exec()
			.on('data', record => {
				if(typeof record != "undefined" && record){
					total = record.length;
					response.recordsTotal += 1;
					response.recordsFiltered += 1;
				}
			})
			.on('end', () => callback(null, total)); 
		},
		getUsersData: function(callback){
			Image.aggregate([
				matchCond,
				sortCond,
				{ $skip : skip },
				{ $limit : limit }
			]).cursor({}).exec()
				.on('data', value => {
					if(typeof value != "undefined" && value){
                        imgData.push(value); 
					}
				})
				.on('end', () => { 
                    callback(null,2)});
		}
	}, function(err) {  
        if(err) { res.status(400).json( JSON.parse( JSON.stringify(response) ) ); }
        
        async.eachSeries(imgData, function(value, outCb){ 
            var totalClicks = 0;
            var totalViews = 0;
            var temp =[];  
            async.waterfall([
                function getCounterForReport (innerCallback) {
                    if(start_date != '' || end_date != '' || is_last_day) {
                        var todayDate = '';
                        if(is_last_day){
                            todayDate = new Date();
                            todayDate =  moment(todayDate).format("YYYY-MM-DD"); 
                        }
                        GalleryView.aggregate([
                            { $match: { 
                                "image_id": ObjectId(value._id),
                                "is_deleted": false,
                                "click_date": (is_last_day)?todayDate: {"$gte": start_date, "$lt":end_date}} 
                            },
                            { $group: { _id: null, totalViews: { $sum: "$views" }, totalClicks: { $sum: "$clicks" } } }
                        ]).cursor({}).exec()
                        .on('data', rec => {
                            if(typeof rec != "undefined" && rec){
                                totalClicks = rec.totalClicks;
                                totalViews = rec.totalViews;
                            }
                        })
                        .on('end', () => {
                            innerCallback(null)
                        });  
                    } else {
                        totalClicks = (value.total_click)?value.total_click:0;
                        totalViews = (value.total_view)?value.total_view:0;
                        innerCallback(null);
                    }
                }
            ], function (err) {    
                var picture_url = ' <div data-id="'+value._id+'" data-img="'+process.env.AWS_IMAGE_URL_458+value.picture+'" title="Image" class="image-popup "> <img src="'+process.env.AWS_IMAGE_URL_375+value.picture+'" style="width:120px;" > </div>';
                var created_date = FUNC.date_formate(value.created);
                var age = '0 Weeks';
                var dt1 = new Date(value.created);
                var dt2 = new Date();
                age = FUNC.diff_dates(dt1, dt2);
                var image_type  =   (value.is_promotion)?'Paid ad image':'Organic';
                var checkBoxs = '<td class="bs-checkbox "><input class="checkBoxClass" data-index="'+value._id+'" name="btSelectItem[]" type="checkbox" value="'+value._id+'" data-status="'+value.image_status+'" id="checkbox10'+serial_no+'"></td>';
                
                var is_alert = (value.is_alert && value.is_alert == 'Y')?'<label class="alert-label">On</label>':'Off';
                var ad_campaign_type = (value.ad_campaign_type)?value.ad_campaign_type:'Active';
                var title = '\n\<a href="/gallery/edit/'+value._id+'"  title="Edit"  >'+value.title+'</a>';
                var value_notes_text = 'Add Notes';
                if(value.notes && value.notes.length > 0) {
                        var getValuefor = value.notes.length - 1;
                    if(value.notes[getValuefor]) {
                        var txtx = value.notes[getValuefor].description;
                        if(txtx) {
                            value_notes_text = txtx;
                        }

                    } 
                }
                temp[0] = checkBoxs;
                temp[1] = '<td><a class="btn-sm btn-warning" href="/gallery/edit/'+value._id+'"><i class="fa fa-pencil"></i></a></td>';
                temp[2] = picture_url;
                temp[3] = (value.seq)?"<div class='text-left w-100'>"+"GA-"+value.seq+"</div>":'';
                temp[4] = '<div class="text-left"><span>'+title+'</span></div>';
                temp[5] =  "<div class='text-center'>"+age+"</div>"; 
                temp[6] = "<div class='text-center'>"+created_date+"</div>";  
                temp[7] = '<div class="text-left w-125"><span>'+value.category+'</span></div>';
                temp[8] = "<div class='text-left'>"+((value.image_type)?value.image_type:'')+"</div>";
                temp[9] = '<div class="tags_td text-left">'+value.tags+'</div>'; 
                temp[10] = (value.tags_external)?'<div class="tags_td ext_tag text-left">'+value.tags_external+'</div>':'';
                temp[11] = (value.promotion_title)?'<div class="labels_td w-125 text-left">'+value.promotion_title+'</div>':'';
                temp[12] = (value.image_status)?'<div class="img_status_td text-center">'+value.image_status+'</div>':'<div class="img_status_td text-center">Staging</div>';
                temp[13] = '<div class="text-center"><span class="is_alert">'+is_alert+'</span></div>';
                temp[14] = "<div class='text-center'>"+ad_campaign_type+"</div>"; 
                temp[15] = '<p class="openNotesPop text-left" data-id="'+value._id+'">'+value_notes_text+'<p>';  
                temp[16] = ''; 
                temp[17] = "<div class='text-center'>"+totalClicks+"</div>";
                temp[18] = "<div class='text-center'>"+totalViews+"</div>";  
                temp[19] = "<div class='text-center'>"+((value.total_like)?value.total_like:0)+"</div>";
                temp[20] = "<div class='text-center'>"+ value.total_shares +"</div>";
                temp[21] = "<div class='text-center'>"+ value.total_saves +"</div>";
                temp[22] = (value.subject  != '')?'Yes':'No';  
                temp[23] = "<div class='text-center'>"+((value.total_comment)?value.total_comment:0)+"</div>";
                temp[24] = '<div class="text-left"><span class="">'+((value.author)?value.author:username)+'<span></div>';
                temp[25] = (value.subject)?'<p class="text-left">'+value.subject+' </p>':'';  
                
                temp[26] = '<p class="tags_td text-left">'+value.description+'<p>';  
                response.data.push(temp); 
                serial_no++;
                outCb(null);
            });
		},
        function(err) 
        {
            res.json( JSON.parse( JSON.stringify(response) ));
        });
	})
});

router.post('/get-images-edit-gallery/', FUNC.Auth, function(req, res, next) {
    var image_id = req.body.image_id;
    var reset_flag = false;
    if(image_id) {
        Gallery.find({image_id: image_id, is_deleted : false}, null,{ sort: { 'order_no': 1 }},  function(err, result1) {
            if (err) {
                return res.status(HttpStatus.BAD_REQUEST).send({
                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                    reply: "Something went Wrong."
                });
            } else {
                res.json(result1);
            }
        });
    }
});


router.post('/update-gallery/', FUNC.Auth, function(req, res, next) {
    var image_id = req.body.image_id;
    var gallery_title = req.body.gallery_title;
    var order_nos = req.body.order_nos;
    var gallery_ids = req.body.gallery_ids;
    var is_delete_flags = req.body.is_delete_flags;
    var gallery_pics = req.body.gallery_pics;
    var main_image_ids = req.body.main_image_ids;
    console.log(main_image_ids)
    var imageIdIndex = gallery_ids.findIndex(x=>x == image_id);
    var localData = {};
    var localDataGal = {};
    
    gallery_ids.splice(imageIdIndex, 1); 

    localData.title = gallery_title;
    localData.picture = gallery_pics[0];  
    localData.main_image_id = main_image_ids[0];  
    localData.is_deleted = false;  
    localData.status = true;
    localData.tags = req.body.tags_internal.replace(/,/gi,', ');
    localData.tags_external = req.body.tags_external.replace(/,/gi,', ');
    localData.link = req.body.link;
    localData.description = req.body.description;
    localData.category = req.body.category;
    localData.is_promotion = (req.body.is_promotion && req.body.is_promotion == '1')?true:false;
    localData.promotion_title = req.body.label;
    localData.label_link = req.body.label_link;
    localData.is_banner = (req.body.is_banner && req.body.is_banner == '1')?true:false;
    localData.is_alert = (req.body.is_alert && req.body.is_alert == 'Y')?'Y':'N';
    localData.author = req.body.author;
    localData.author_id = req.session.user._id;
    localData.comments = req.body.comments;
    localData.subject = req.body.subject;
    localData.image_status = req.body.image_status;
    localData.image_type = req.body.image_type;
    localData.ad_campaign_type = req.body.ad_campaign_type;

    Gallery.update({
        image_id:image_id
    }, {
        is_deleted:true
    }, {multi: true}, function(err, res) {
        if (err) { console.log(err);
        } else { 
        }
    });

    Image.update({
        _id: image_id
    }, {
        $set: localData
    },function(err, data) {
        if(err) {
            // callback(null);
        } else {
            for(var i = 0; i < gallery_ids.length;i++) {
                localDataGal.order_no   = i;
                localDataGal.picture    = gallery_pics[i+1];
                localDataGal.is_deleted = false;
                
                localDataGal.main_image_id = main_image_ids[i+1];
                const gallery_id = gallery_ids[i];
                const gallery_pic = gallery_pics[i+1]; 
                Gallery.findOneAndUpdate({
                    _id:gallery_ids[i]
                }, {
                    $set: localDataGal
                },function(err, data) {
                    if (err) {

                    } else {
                        if(data == null) {
                            Image.findOne({
                                _id:gallery_id
                            },function(err, data_new) {
                                if(data_new) { 
                                    var localDataAddGal = {};
                                    localDataAddGal.status = true;
                                    localDataAddGal.image_id = image_id; 
                                    localDataAddGal.picture = gallery_pic;
                                    localDataAddGal.main_image_id = data_new._id;
                                    localDataAddGal.order_no =  i;
                                    localDataAddGal.is_deleted = false;

                                    var image = new Gallery(localDataAddGal); 
                                    image.save(function(err, imageData) {
                                        localDataAddGal = {};
                                    });
                                }
                            })
                        }

                    }
                })
            }
        }
    });
    res.json({'status':'true'});
});

router.post('/delete-multi/', FUNC.Auth, function(req, res, next) { 
    var deleteIds = req.body.checkIds;
    var localData = {};
    localData.is_deleted = true;
    var delete_count = deleteIds.length;
    var success_message = delete_count + " galleries deleted from Gallery Dbs";
    if(deleteIds.length > 0) {
        Image.find({_id: { $in: deleteIds }}, null, null,  function(err, result1) {
            if (err) return next(err); 
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        } else {
                            Gallery.updateMany({image_id: record._id}, {$set: localData} ,function(err, data1) {
                            
                            });
                        }
                    })
                }));
            }
        });

        res.json({"status":"true",'message':success_message});
    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Images."
        });
        return true;
    }
});

router.post('/delete-image/', FUNC.Auth, function(req, res, next) { 
    var image_id = req.body.image_id;
    var localData = {};
    localData.is_deleted = true;
    if(image_id) {
        Gallery.find({_id: image_id}, null, null,  function(err, result1) {
            if (err) return next(err); 
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{
                    
                    Gallery.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        } else {
                            
                        }
                    })
                }));
            }
        });
        res.json({"status":"true"});
    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Images not found."
        });
        res.json({"status":"false"});
        return true;
    }
});

router.post('/delete-image-header/', FUNC.Auth, function(req, res, next) { 
    var image_id = req.body.image_id;
    var localData = {};
    localData.is_deleted = true;
    if(image_id) {
        Image.find({_id: image_id}, null, null,  function(err, result1) {
            if (err) return next(err); 
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{
                    
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        } else {
                            
                        }
                    })
                }));
            }
        });
        res.json({"status":"true"});
    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Images not found."
        });
        res.json({"status":"false"});
        return true;
    }
});

router.post('/reset-alert/', FUNC.Auth, function(req, res, next) { 
    var setIds = req.body.checkIds;
    var statuss = req.body.statuss;
    var localData = {}; 
    var reset_flag = false;
    if(setIds.length > 0) {

        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) return next(err); 
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{ 
                    localData.is_alert = statuss;
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        } else {
                        }
                    })
                }));
            }
        });
        res.json({'status':'true'});

    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Images."
        });
        return true;
    }
});


router.post('/update-tags/', FUNC.Auth, function(req, res, next) {
    var setIds = req.body.editIds;

    var localData = {};
    var tags = req.body.tagPlaces.replace(/,/gi,', ');
    var reset_flag = false;
    if(setIds.length > 0) {

        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) return next(err); 
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{
                    if(req.body.tag_type == 'external'){
                        localData.tags_external = tags;
                    }else{
                        localData.tags = tags;
                    }
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        } else {
                            
                        }
                    })
                }));
            }
        });
        res.json({'status':'true'});
    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Gallery."
        });
        return true;
    }
});


router.post('/update-labels/', FUNC.Auth, function(req, res, next) {
    var setIds = req.body.editIds;

    var localData = {};
    var labels = req.body.labels;
    if(setIds.length > 0) {
        
        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) {
                return res.status(HttpStatus.BAD_REQUEST).send({
                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                    reply: "Something went Wrong."
                });
            } else {
                if(result1 && result1.length > 0){
                    Promise.all(result1.map((record)=>{
                        localData.promotion_title = labels;  //promotion_title field work as label
                        Image.update({
                            _id: record._id
                        }, {
                            $set: localData
                        }, {
                            upsert:false,
                            multi:true
                        }, function(err1, data) {
                            if (err1) {
                                return res.status(HttpStatus.BAD_REQUEST).send({
                                    error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                    reply: "Something went Wrong."
                                });
                            } else {
                                
                            }
                        })
                    }));
                }
            }
        });
        res.json({'status':'true'});
    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Images."
        });
        return true;
    }
});

router.post('/update-gallery-industry/', FUNC.Auth, function(req, res, next) { 
    var setIds = req.body.checkIds;
    var statuss = req.body.statuss;
    var localData = {}; 
    if(setIds.length > 0) {

        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) return next(err); 
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{ 
                    localData.category = statuss;
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        } else {
                        }
                    })
                }));
            }
        });
        res.json({'status':'true'});

    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Gallery."
        });
        return true;
    }
});

router.post('/update-gallery-status/', FUNC.Auth, function(req, res, next) { 
    var setIds = req.body.checkIds;
    var statuss = req.body.statuss;
    var localData = {}; 
    if(setIds.length > 0) {

        Image.find({_id: { $in: setIds }}, null, null,  function(err, result1) {
            if (err) return next(err); 
            if(result1 && result1.length > 0){
                Promise.all(result1.map((record)=>{ 
                    localData.image_status = statuss;
                    Image.update({
                        _id: record._id
                    }, {
                        $set: localData
                    },function(err, data) {
                        if (err) {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        } else {
                        }
                    })
                }));
            }
        });
        res.json({'status':'true'});

    } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Select Gallery."
        });
        return true;
    }
});

router.get('/add/:id', FUNC.Auth, function(req, res, next) {
    res.render("gallery/add", {
        data: {},
        image_id: req.params.id
    });
});

router.post('/add/:id', FUNC.Auth, function(req, res, next) {

    var form = new formidable.IncomingForm(); 
    form.parse(req, function(err, fields, files) {  
    
        var localData = {}; 
        var files1 = [];
        var datafiles = files;
        localData.status = true;
        localData.image_id = fields.image_id;
        localData.title = fields.title;
        localData.tags = fields.tags.replace(/,/gi,', ');
        localData.author_id = req.session.user._id;
        
        files1.push(files.picture);
        var image = new Gallery(localData);
        
        if (files1.length > 0 && files.picture.size > 0) {
                let fileArr = Object.keys(datafiles).map((file) => {
                    datafiles[file].name = datafiles[file].name.replace(/ /gi,'_');
                    datafiles[file].name = `${image._id}`+`${FUNC.randomString(16)}`+datafiles[file].name;
                    image[file] = datafiles[file].name;
                    return datafiles[file];
                });
                Promise.all(fileArr.map((file)=>{  
                    FUNC.localFileUpload(900, 900,file.name,file.path) 
                })).then((files) => {
                        image.save(function(err, imageData) {
                        if (err) {
                            if (err.name === 'ValidationError') {
                                var errMsg = err.message;
                                req.flash("error", errMsg);
                                res.redirect("/gallery/add");
                            } else if (err.name === 'MongoError') {
                                var errMsg = 'Unable to add Gallery Image. Account with this email id or contact no. deleted in past. Use different email id or contact no.';
                                req.flash("error", errMsg);
                                res.redirect("/gallery/add");
                            } else {
                                var errMsg = 'Unable to add Gallery Image.'
                                req.flash("error", errMsg);
                                res.redirect("/gallery/add");
                            }
                        } else {
                            res.redirect("/gallery/"+fields.image_id);
    
                        }
                    });
                });
        } else {
                image.save(function(err, imageData) {
                    if (err) {
                        if (err.name === 'ValidationError') {
                            var errMsg = err.message;
                            req.flash("error", errMsg);
                            res.redirect("/image/add");
                        } else if (err.name === 'MongoError') {
                            var errMsg = 'Unable to add Gallery Image. Account with this email id or contact no. deleted in past. Use different email id or contact no.';
                            req.flash("error", errMsg);
                            res.redirect("/gallery/add");
                        } else {
                            var errMsg = 'Unable to add Gallery Image.'
                            req.flash("error", errMsg);
                            res.redirect("/gallery/add");
                        }
                    } else {
                        res.redirect("/gallery/"+fields.image_id);
                    }
                });
        }
    });
});

router.get('/edit/:id', FUNC.Auth, function(req, res, next) {
    var image_data = [];
    var gallery_data =[];
    async.waterfall([
        
        function getImageData(callback) { 
            
            Image.findOne({
                _id: req.params.id,
                is_deleted : false
            }, function(err, data) {
                image_data = data; 
                var added_date = data.created;
                // var day=dateFormat(new Date(added_date), "yyyy-mm-dd"); //UPGRADE
                var day= new Date(added_date);
                data.added_date = day;

                var age = '0 Weeks';
                var dt1 = new Date(added_date);
                var dt2 = new Date();
                age = FUNC.diff_dates(dt1, dt2);
                data.age_new = age;
                callback(null,data);
            }).populate('author_id', 'first_name last_name name').populate('main_image_id', 'seq');
        },
        function getGalleryData(imageData,callback){
            
            Gallery.find({image_id: req.params.id, is_deleted : false}, null,{ sort: { 'order_no': 1 }},  function(err, result1) {
                gallery_data = {'imageData':imageData, 'galleryData':result1};
                callback(null,gallery_data);
            }).populate('main_image_id','seq'); 
        }
    ], function (err,result) {  
        if(result.imageData) {
            return res.render("gallery/edit", {
                data: result.imageData,
                gallery_data: result.galleryData
            });
        } else {
            req.flash("error", "Gallery not found!");
            res.redirect("/gallery");
        } 
    });
});

router.post('/edit/:id', FUNC.Auth, function(req, res, next) {
    var form = new formidable.IncomingForm(); 
    form.parse(req, function(err, fields, files) {
        
        var localData = {};
        var files1 = [];

        var datafiles = files; 
        localData.status = true;
        localData.image_id = fields.image_id;
        localData.title = fields.title;
        localData.tags = fields.tags.replace(/,/gi,', ');
        localData.author_id = req.session.user._id;
        files1.push(files.picture);
        
        if (files1.length > 0 && files.picture.size > 0) {
            let fileArr = Object.keys(datafiles).map((file) => {
                datafiles[file].name = datafiles[file].name.replace(/ /gi,'_');
                datafiles[file].name = `${req.params.id}`+`${FUNC.randomString(16)}`+datafiles[file].name;
                localData[file] = datafiles[file].name;
                return datafiles[file];
            });
            
            Promise.all(fileArr.map((file)=>{  
                FUNC.localFileUpload(900, 900,file.name,file.path) 
            })).then((files) => {
                Gallery.findOneAndUpdate({
                    _id: req.params.id
                }, {
                    $set: localData
                },function(err, data) {
                    if (err) {
                        if (err.name === 'ValidationError') {
                            var errMsg = err.message;
                            req.flash("error", errMsg);
                            res.redirect("/gallery/edit/"+req.params.id);
                        } else if (err.name === 'MongoError') {
                            var errMsg = 'Unable to update Gallery Image. Account with this email id or contact no. deleted in past. Use different email id or contact no.';
                            req.flash("error", errMsg);
                            res.redirect("/gallery/edit/"+req.params.id);
                        } else {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        }
                        
                    } else {
                        res.redirect("/gallery/"+fields.image_id)
                    }
                });
            });

        } else{       
                Gallery.findOneAndUpdate({
                    _id: req.params.id
                }, {
                    $set: localData
                },function(err, data) {
                    if (err) {
                        if (err.name === 'ValidationError') {
                            var errMsg = err.message;
                            req.flash("error", errMsg);
                            res.redirect("/gallery/"+req.params.id);
                        } else if (err.name === 'MongoError') {
                            var errMsg = 'Unable to update Gallery Image. Account with this email id or contact no. deleted in past. Use different email id or contact no.';
                            req.flash("error", errMsg);
                            res.redirect("/gallery/"+req.params.id);
                        } else {
                            return res.status(HttpStatus.BAD_REQUEST).send({
                                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                                reply: "Something went Wrong."
                            });
                        }
                        
                    } else { 
                        res.redirect("/gallery/"+fields.image_id);
                    }
                });
        }
    });
}); 

router.get('/delete/:id', FUNC.Auth, function(req, res, next) {
    var localData = {};
    localData.is_deleted = true;

    Gallery.findOneAndUpdate({
        _id: req.params.id
    }, {
        $set: localData
    },function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Something went Wrong."
            });
        } else {
            res.redirect("/gallery/"+data.image_id);
        }
    })
});

router.get('/imagegallery/:id', function(req, res, next) {

    _id: req.params.id
    Image.find({status:true}, function(err, result) {
        if (err) return next(err);
        if (result)
            res.status(200).json(result);
    });
});

router.post('/change-order', FUNC.Auth, function(req, res, next) { 
    var localData = {};
    localData.order_no = req.body.order_no;

    Gallery.findOneAndUpdate({
        _id: req.body.gallery_id
    }, {
        $set: localData
    },function(err, data) {
        if (err) {
            res.status(500).json(data);
        } else { 
            res.status(200).json(data);
        }
    }); 
});

router.post('/:id', function(req, res, next) {  
    
    var form = new formidable.IncomingForm(); 
    files = [], 
    form.on('file', function(field, file) { 
        files.push(file);
    })
    form.parse(req, function(err, fields) { 
        //var fields = req.body;
        var files1 = [];
        var imageData = [];
        var datafiles = files;
        var gallery_id = ''; 
        files1.push(files.picture);  
        if (datafiles.length > 0) {
            let fileArr = Object.keys(datafiles).map((file1) => {
                var imageName = {}; 
                imageName.title = datafiles[file1].name.split('.')[0];
                datafiles[file1].name = datafiles[file1].name.replace(/ /gi,'_');
                datafiles[file1].name = `${fields.image_id}`+`${FUNC.randomString(16)}`+datafiles[file1].name;
                imageName.image = datafiles[file1].name;
                imageData.push(imageName);
                return datafiles[file1];
            });  
            var order_no = 0;
            Gallery.count({image_id:fields.image_id,is_deleted:false}, function(err, c1) {
                if((typeof c1 != 'undefined') && c1){ 
                    order_no = c1+1; 
                }else if(c1 == 0){
                    order_no = 1; 
                }  
                
                Promise.all(fileArr.map((file,key)=>{  
                    FUNC.localFileUpload(900, 900,fileArr[key].name,fileArr[key].path) 
                })).then((files) => {
                    Promise.all(imageData.map((data,key)=> { 
                        var localData = {};  
                        localData.status = true;
                        localData.image_id = fields.image_id;
                        localData.title = imageData[key].title; 
                        localData.picture = imageData[key].image; 
                        localData.order_no = (key > 0)?++order_no:order_no;
                    
                        var image = new Gallery(localData);
                        image.save(function(err, imageData) {
                            if (err) {
                                if (err.name === 'ValidationError') {
                                    var errMsg = err.message;
                                    req.flash("error", errMsg);
                                    res.redirect("/gallery/"+fields.image_id);
                                } else if (err.name === 'MongoError') {
                                    var errMsg = 'Unable to add Gallery Image.';
                                    req.flash("error", errMsg);
                                    res.redirect("/gallery/"+fields.image_id);
                                } else {
                                    var errMsg = 'Unable to add Gallery Image.'
                                    req.flash("error", errMsg);
                                    res.redirect("/gallery/"+fields.image_id);
                                }
                            }
                        });
                        gallery_id = image._id; 

                    })).then((files) => {
                        var errMsg = datafiles.length+' Gallery images uploaded successfully. Please edit gallery images to add title and tags.';
                        
                        res.redirect("/gallery/"+fields.image_id);
                    })     
                });
            });
        } else {
            var errMsg = 'Please select image.'
            req.flash("error", errMsg);
            res.redirect("/gallery/"+fields.image_id);
        }
    });
});

router.get('/gallerylist/:image_id', function(req, res, next) { 
    let imageData = []; 
    // get promotion data
    Gallery.find({status:true,is_deleted:false,image_id:req.params.image_id} , null, {sort: {'created': -1}}, function(err, result1) {
        if (err) return next(err); 
        imageData = result1;   
        res.status(200).json(imageData);  
    }).sort({order_no:-1}); 
});


module.exports = router;