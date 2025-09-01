var express = require('express');
var router = express.Router();
ObjectId = mongoose.Types.ObjectId;
const Role = require('../models/Role.js').Role;
const Menu = require('../models/Menu.js').Menu;
const User = require('../models/User.js').User;

/* GET Role listing. */
router.get('/', FUNC.Auth, function(req, res, next) {
    Role.find({}, function(err, data) {
        
        if (err) {
            console.log(err);
        } else {
            res.render("roles/index", {
                role: data
            });
        }

    })
});

router.get('/add', FUNC.Auth, function(req, res, next) {
    Menu.find().sort([['order', 'ascending']]).exec(function( err,menus ){
        if (err) {
            req.flash("error", "Unable to add Role. Please create menus first")
            res.redirect("/role");
        } else {
            var permissions = [];
            menus.forEach(function(menu){
                var menuObj = {
                    _id     : menu._id,
                    title   : menu.title,
                    access  : 0,
                    create  : 0,
                    read    : 0,
                    update  : 0,
                    delete  : 0
                };
                permissions.push(menuObj);
            });
            res.render("roles/add", {
                role : permissions
            });
        }
    });
});

router.post('/add', FUNC.Auth, function(req, res, next) {
    
    var localData = {};
    var fields = req.body;

    localData.name = fields.name;
    localData.slug = fields.slug;
    localData.status = fields.status;
    localData.created_by = mongoose.Types.ObjectId(req.session.user._id);

    Menu.find({}, function(err, menus) {
        if (err) {
            req.flash("error", "Unable to add Role. Please create menus first")
            res.redirect("/role");
        } else {
            var permissionsStr = fields.permissions;
            var permissions    = permissionsStr.split(',');

            var new_per_array  = [];
            
            permissions.forEach(function(permission){
                var newvals = fields[`permissions-${permission}`];
                var menus  = newvals.split('-');
                var menuObj = {
                    menu_id : ObjectId(permission), 
                    access  : menus[0],
                    create  : menus[1],
                    read    : menus[2],
                    update  : menus[3],
                    delete  : menus[4]
                };
                new_per_array.push(menuObj);
            });
            localData.permissions = new_per_array;
            
            var role = new Role(localData);
            
            role.save(function(err, roleData) {
                if (err) {
                    if (err.name === 'ValidationError') {
                        var errMsg = err.message;
                    } else {
                        var errMsg = 'Unable to add Role.'
                    }
                    req.flash("error", errMsg);
                    res.redirect("/role/add");
                } else {
                    req.flash("success", "Role Added successfully.")
                    res.redirect("/role");
                }
            });
        }
    });

});

router.post('/edit/:id', FUNC.Auth, function(req, res, next) {
    var localData = {};
    var fields = req.body;

    localData.name = fields.name;
    //localData.slug = fields.slug;
    localData.status = fields.status;

    var permissionsStr = fields.permissions;
    var permissions    = permissionsStr.split(',');

    var new_per_array  = [];
    
    permissions.forEach(function(permission){
        var newvals = fields[`permissions-${permission}`];
        
       
        var menus  = newvals.split('-');
        
        var menuObj = {
            menu_id : ObjectId(permission), 
            access  : menus[0],
            create  : menus[1],
            read    : menus[2],
            update  : menus[3],
            delete  : menus[4]
        };
        new_per_array.push(menuObj);
    });
    localData.permissions = new_per_array;

    Role.findOneAndUpdate({
        _id: req.params.id
    }, {
        $set: localData
    }, 
    function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Something went Wrong."
            });
        } else {
            req.flash("success", "Role Updated successfully.")
            res.redirect("/role")
        }
    })
});

router.get("/edit/:id", FUNC.Auth, function(req, res, next) {
    Role.findOne({_id: req.params.id})
    .populate(
        {
            'path':'permissions.menu_id',
            //'select':'_id, title, slug',
        }
    )
    .exec(function(err, roleData) {
        if (err) {
            req.flash('error', 'Unable to find Role details.');
            res.redirect("/role");
        } else {
            res.render("roles/edit", {
                role: roleData
            });
        }
    })
});

router.post('/status', FUNC.Auth, function(req, res, next) {
    var {
        id,
        status
    } = req.body;
    Role.findById(id, function(err, result){
        if (err || !result) return next(err);
            Role.update({_id:result._id}, {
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

router.all('/rolesajax', FUNC.Auth, function(req, res, next) {
    var reqData = req.query;
    var searchString = reqData.search.value;
    var columnNo = parseInt(reqData.order[0].column);
    var sortOrder = reqData.order[0].dir=='desc'?-1:1;
    
    switch (columnNo) {
        case 1:
			var sortCond = { $sort: { "name": sortOrder } };
            break;
        case 2:
			var sortCond = { $sort: { "slug": sortOrder } };
            break;
        case 3:
			var sortCond = { $sort: { "created": sortOrder } };
            break; 	
        default:
			var sortCond = { $sort: { "created": sortOrder } };
        break;
    }

    var lookupCond = {
        $lookup:{
            from: "users",
            localField: "slug",
            foreignField: "role",
            as: "users_data"
        }
    };
    
    if( searchString!=undefined && searchString!="" ){
        searchString = searchString.replace("+", "");
        searchString = searchString.replace(/[()]/g, "");

        var matchCond = { 
            $match : 
            { 
                created_by: mongoose.Types.ObjectId(req.session.user._id), 
                $or: [ 
                    {name: new RegExp((searchString).trim(), 'i') },
                    {"users_data.role": new RegExp((searchString).trim(), 'i')}
                ] 
            }
        };
    }else{
        var matchCond = { 
            $match : 
            {
                created_by: mongoose.Types.ObjectId(req.session.user._id) 
            } 
        };	
    }	
    var queryAggregate = [ 
		lookupCond,
        matchCond,
        sortCond
	];

    Role.aggregate(queryAggregate).exec(function( err,total ){

		var total = total.length;
        var response = {};
        response.draw = 0;
        if(  reqData.draw !=undefined  ){
            response.draw = parseInt(reqData.draw)+1;
        }
        response.recordsTotal= total;
        response.recordsFiltered= total;
        var skip = parseInt(reqData.start);
        var limit = parseInt(reqData.length);					
        Role.aggregate([
			lookupCond,
			matchCond,
			sortCond,
			{ $skip : skip },
			{ $limit : limit }
		]).exec(function(err, role) { 
            var  y = new Array();

            if( role && role.length>0){
                var serial_no = skip + 1
                role.forEach(function(value,index){
                    var temp =[];
                    temp[0] = serial_no;
                    temp[1] = value.name;
                    temp[2] = value.slug;
                    temp[3] = FUNC.date_formate(value.created);

                    if(value.slug == 'admin' || value.slug == 'customer' ){
                        temp[4] = 'N/A';
                        temp[5] = 'N/A';
                    } 
                    else {
                        var checked = "";
                        if(value.status == true ){ checked = "checked"  }
                        
                        temp[4] = value.users_data.length;
                        temp[5] = `<input class="check-status" ${checked} type="checkbox" data-toggle="toggle" data-model_id="role" data-id="${value._id}"  data-on-text="" data-off-text="">`;
                        
                        temp[6] = `<div class="button-list">
                                        <a href="/role/edit/`+value._id+`" class="btn btn-icon waves-effect btn-inverse waves-light open-form-popup" data-id="`+value._id+`"  ><i class="glyphicon  glyphicon-edit "></i></a>\n\
                                    </div>`;
                    }
                    y[index] = temp;
                    index++;
                    serial_no++;

                });
            }
            response.data = y;			
            res.json( JSON.parse( JSON.stringify(response) ) );
        });
    });
});

module.exports = router;