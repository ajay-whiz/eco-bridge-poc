var express = require('express');
var router = express.Router();
const Role = require('../models/Role.js').Role;

router.get('/roles', FUNC.Auth, function(req, res, next) {
    var selected = req.query.selected;
    var user_id = mongoose.Types.ObjectId(req.session.user._id);
    if(selected && selected != 'undefined' ){
        var conds = {
            'created_by':user_id,
            '$or':[
                {'status' : true},
                {'slug'   : selected}
            ]
        };
    } else {
        var conds = {
            'created_by':user_id,
            'status':true
        };
    }
    Role.find( conds , 'name slug status', function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Something went Wrong."
            });
        } else {
            res.json(data);
        }
    })
});

router.get('/get_states', FUNC.Auth, function(req, res, next) {
    var locale   = req.query.locale;
    var country  = req.query.country;
    var selected = req.query.selected;

    var stateObj = require(process.cwd() + `/public/data/country-states/${locale}.json`);

    var stats = [];
    stateObj.forEach(function(values){
        if(values.name == country){
            stats = values.states;
        }
    });
    res.json(stats);
});
module.exports = router;
