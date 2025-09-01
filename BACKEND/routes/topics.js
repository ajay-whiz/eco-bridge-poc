var express = require('express');
var router = express.Router();
var request = require('request');
/* GET users listing. */
router.get('/', FUNC.Auth, function(req, res, next) {
    res.render("topics/index");
});

router.all('/topicsajax', FUNC.Auth, function(req, res, next) {
    var reqData = req.query;
    var response = {};
    response.data	= new Array();
    response.recordsTotal= 10;
    response.recordsFiltered= 10;
    
    var row_topics;
    var topic_count = 10;
    var skip  = parseInt(reqData.start);
    topic_count += skip;
    var serial_no =skip + 1;
    var limit = parseInt(reqData.length);
    var page = 1;
    if(skip>0) {
        page =  skip / limit;
        page = page + 1;
    }
    var apiurl = BB_API_URL+'/api/?perpage='+limit+'&page='+page;
    

    var isSearch = false;
    if(reqData.search && reqData.search != '') {
        var search_string = reqData.search.value;
        if(search_string != '') {
            var apiurl = BB_API_URL+'/api/search?term='+search_string+'&in=titles&matchWords=all&showAs=topics&perpage='+limit+'&page='+page;
            isSearch = true;
        }  
    } 
    async.waterfall([
        function getuserdataapi(callback){
            request(apiurl, { json: true }, (err, res, body) => {
                if (err) { return console.log(err); }
                if(isSearch == true) {
                    row_topics = body.posts;
                    response.recordsTotal = body.matchCount;
                    response.recordsFiltered= body.matchCount;
                } else {
                    row_topics = body.topics;
                    response.recordsTotal = body.topicCount;
                    response.recordsFiltered= body.topicCount;
                }
                
                callback();
            });
        },
        function setuserdataapi(callback){
            if(row_topics.length) {
                for(var i=0; i < row_topics.length; i++)
                {
                    if(row_topics[i]) {
                        var temp = [];
                        if(isSearch == true) {
                            
                            var created_date = FUNC.date_formate(row_topics[i].topic.timestampISO);
                            var fullname = row_topics[i].user.username;
                            if(row_topics[i].user.fullname != '') {
                                fullname = row_topics[i].user.fullname;
                            }
                            var commentCount = 0;
                            if(row_topics[i].topic.postcount > 1) {
                                commentCount = row_topics[i].topic.postcount - 1;
                            }
                            var curated = 'No';
                            if(typeof row_topics[i].curated_url != undefined && row_topics[i].curated_url != '' && row_topics[i].curated_url != null) {
                                curated = 'Yes';
                            }
                            temp[0] = '<td>'+serial_no+'</td>';
                            temp[1] = '<td><div class="text-left">'+ row_topics[i].topic.titleRaw +'</div></td>';
                            temp[2] = '<td><div class="text-left">'+ fullname +'</div></td>';
                            temp[3] = '<td><div class="text-left">'+ row_topics[i].category.name +'  </div></td>';
                            temp[4] = curated;
                            temp[5] = '<td><div class="text-center w-125">'+ created_date +'</div></td>';
                            temp[6] = '<td>'+ row_topics[i].topic.viewcount || 0 +'</td>';
                            temp[7] = '<td>'+ commentCount +'</td>';
                            temp[8] = '<td>'+ row_topics[i].upvotes +'</td>';
                            temp[9] = '<td>0</td>';
                            temp[10] = '<td>0</td>';

                        } else {
                            var created_date = FUNC.date_formate(row_topics[i].timestampISO);
                            var fullname = row_topics[i].user.username;
                            if(row_topics[i].user.fullname != '') {
                                fullname = row_topics[i].user.fullname;
                            }
                            var commentCount = 0;
                            if(row_topics[i].postcount > 1) {
                                commentCount = row_topics[i].postcount - 1;
                            }
                            var curated = 'No';
                            if(typeof row_topics[i].curated_url != undefined && row_topics[i].curated_url != '' && row_topics[i].curated_url != null) {
                                curated = 'Yes';
                            }
                            temp[0] = '<td>'+serial_no+'</td>';
                            temp[1] = '<td><div class="text-left">'+ row_topics[i].titleRaw +'</div></td>';
                            temp[2] = '<td><div class="text-left">'+ fullname +'</div></td>';
                            temp[3] = '<td><div class="text-left">'+ row_topics[i].category.name +'  </div></td>';
                            temp[4] = curated;
                            temp[5] = '<td><div class="text-center w-125">'+ created_date +'</div></td>';
                            temp[6] = '<td>'+ row_topics[i].viewcount +'</td>';
                            temp[7] = '<td>'+ commentCount +'</td>';
                            temp[8] = '<td>'+ row_topics[i].upvotes +'</td>';
                            temp[9] = '<td>0</td>';
                            temp[10] = '<td>0</td>';
                        }
                        response.data.push(temp); 
                        serial_no++;
                    }
                    
                }
            }
            callback();
        }
    ], function(err) { 
        if(err) { res.status(400).json( JSON.parse( JSON.stringify(response) ) ); }
        if(response.data.length) {
            res.json( JSON.parse( JSON.stringify(response) ) );
        } else {
            res.json( JSON.parse( JSON.stringify(response) ) ); 
        }
    })

});

module.exports = router;