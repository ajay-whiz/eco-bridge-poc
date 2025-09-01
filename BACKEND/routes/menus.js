var express = require('express');
var router = express.Router();
const Menu = require('../models/Menu.js').Menu;

/* GET Menu listing. */
router.get('/', FUNC.Auth, function(req, res, next) {
    Menu.find({}, function(err, data) {
        if (err) {
            console.log(err);
        } else {
            res.render("menus/index", {
                menu: data
            });
        }

    })
});

router.get('/add', FUNC.Auth, function(req, res, next) {
    res.render("menus/add", {
        data: {}
    });

});
// GET office edit form.
router.get('/edit/:id', FUNC.Auth, function(req, res, next) {
    Menu.findOne({
        _id: req.params.id
    }, function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Something went Wrong."
            });
        } else {
            return res.render("menus/edit", {
                data: data,
            });
        }
    })
});

router.post('/add', FUNC.Auth, function(req, res, next) {
    var localData = {};
    var fields = req.body;

    localData.title = fields.title;
    localData.icon = fields.icon;
    localData.slug = fields.slug;
    localData.dashboard_title = fields.dashboard_title;
    localData.order = fields.order;

    if(localData.slug == '' || localData.slug == '/'){
        req.flash("error", "You can't add dashboard in the list.");
        res.redirect("/menu");
    } else {
        var menu = new Menu(localData);
        menu.save(function(err, MenuData) {
            if (err) {
                req.flash("error", "Unable to add Menu.");
                res.redirect("/menu");
            } else {
                req.flash("success", "Menu Added successfully.");
                res.redirect("/menu");
            }
        });
    }
});

router.post('/edit/:id', FUNC.Auth, function(req, res, next) {
    var localData = {};
    var fields = req.body;

    localData.title = fields.title;
    localData.icon = fields.icon;
    localData.slug = fields.slug;
    localData.dashboard_title = fields.dashboard_title;
    localData.order = fields.order;

    Menu.findOneAndUpdate({
        _id: req.params.id
    }, {
        $set: localData
    }, function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Something went Wrong."
            });
        } else {
            req.flash("success", "Menu Updated successfully.")
            res.redirect("/menu")
        }
    })
});

router.post('/status', FUNC.Auth, function(req, res, next) {
    var {
        id,
        status
    } = req.body;
    Menu.findById(id, function(err, result){
        if (err || !result) return next(err);
            Menu.update({_id:result._id}, {
                $set: {
                    status
                }
            }, function(err, result) {
                if (err) return next(err);
                res.status(200).json({
                    message: `status changed ${status}`,
                    error:false
                });
            });
        
    });
});

router.all('/menusajax', FUNC.Auth, function(req, res, next) {
    var reqData = req.query;
    var searchString = reqData.search.value;
    var columnNo = parseInt(reqData.order[0].column);
    var sortOrder = reqData.order[0].dir=='desc'?"descending":"ascending"; 
    if( searchString!=undefined && searchString!="" ){
        searchString = searchString.replace("+", "");
        searchString = searchString.replace(/[()]/g, "");
        var query = { "$or" : [
                {title: new RegExp((searchString).trim(), 'i') },
                {slug: new RegExp((searchString).trim(), 'i')},
                {icon: new RegExp((searchString).trim(), 'i')},
            ]       
        };
        
    }

    var sortField = 'order';

    switch (columnNo) {
        case 1:
            sortField = "title";
        break;

        case 2:
            sortField = "dashboard_title";
        break;
        default:
            sortField = "order";
        break;
    }
    
    Menu.count(query).exec(function( err,total ){
        var response = {};
        response.draw = 0;
        if(  reqData.draw !=undefined  ){
            response.draw = parseInt(reqData.draw)+1;
        }
        response.recordsTotal= total;
        response.recordsFiltered= total;

        var skip = parseInt(reqData.start);
        var limit = parseInt(reqData.length);

        Menu.find(query).sort([[sortField, sortOrder]]).skip(skip).limit(limit).exec(function( err,menu ){
            
            var  y = new Array();
            if( menu && menu.length>0){
                var serial_no =skip + 1
                menu.forEach(function(value,index){
                    var temp =[];
                    temp[0] = serial_no;
                    temp[1] = '<a href="'+value.slug+'">'+value.title+'</a>'; 
                    temp[2] = value.dashboard_title; 
                    temp[3] = value.slug; 
                    temp[4] = '<a href="javascript:;" style="font-size: 24px;" data-bs-toggle="tooltip" title="'+value.icon+'"><i class="'+value.icon+'"></i></a>';
                    temp[5] = value.order; 


                    temp[6] = '<div class="button-list"><a href="/menu/edit/'+value._id+'" class="btn btn-icon waves-effect btn-inverse waves-light open-form-popup" data-id="'+value._id+'"  ><i class="glyphicon  glyphicon-edit "></i></a>\n\</div>';

                    temp[7]  = value._id;    
                    y[index] = temp;
                    index++;
                    serial_no++;
                });
            }
            response.data = y; 
            res.json( JSON.parse( JSON.stringify(response) ) );
        });
    })
    
});

module.exports = router;