var express = require('express');
var router = express.Router();
const {ProIndustriesCategory, ProConfigCtrl} = require('../controllers/pro-config');
const {Role} = require('../models/Role');
const {IndConfigModel} = require('../models/Industry');

/* Industries content pages. */
router.get('/industries', FUNC.Auth, function(req, res, next) {
  res.render("industries/index");
});
router.get('/industries/add', FUNC.Auth, function(req, res, next) {
  if(req.session.user.role == 'access'||req.session.user.role == 'content_team') {
      var mysort = {name: 1};
      Role.find({}, function(err, roleData) {
          if (err) {
              req.flash('error', 'Unable to get roles.');
              res.redirect("/pros/industries");
          } else {
              res.render("industries/add", {
                  data: {roleData : roleData}
              });
          }
      }).sort(mysort);
  } else {
      req.flash('error', 'Invalid Access');
      return res.redirect('/pros/industries');
  }

});
router.get('/industries/edit/:id', FUNC.Auth, function(req, res, next) {
    IndConfigModel.findOne({
        _id: req.params.id
    }, function(err, data) {
        if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
                error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                reply: "Something went Wrong."
            });
        } else {
          var industry = {};
          Object.keys(data['_doc']).forEach(field=>{
            if(field =='categories'){
              industry.category = data.categories.map(e=>' '+`${e.name}`).join('$#');
            } else {
              industry[field]=data['_doc'][field];
            }
          });
            var mysort = {name: 1};
            Role.find({}, function(err, roleData) {
                if (err) {
                    req.flash('error', 'Unable to get roles.');
                    res.redirect("pros/industries");
                } else {
                  industry.roleData = roleData
                    if(req.session.user._id == req.params.id){
                        return res.render("pros/industries/", {
                            data: industry
                        });
                    }
                    else{
                        return res.render("industries/edit", {
                            data: industry
                        });
                    }
                }
            }).sort(mysort);


        }
    })

});

/* Industries content api and ajax */
router.get('/pro-industry',ProIndustriesCategory.getProIndustriesAjax);
router.post('/pro-industry',ProIndustriesCategory.createProIndustries);
router.put('/pro-industry/:id',ProIndustriesCategory.updateProIndustries);
router.delete('/pro-industry/:id', ProIndustriesCategory.deleteProIndustries);

/* Business categories */
router.get('/get-categories',ProIndustriesCategory.getProCategory);
router.get('/industries/categories',ProIndustriesCategory.getIndustriesCategory);
router.get('/get-all-data',ProIndustriesCategory.getCompleteMapping);

/* Industry Group content apis. */
router.all('/pro-industry_group',ProIndustriesCategory.proIndustriesGroupCategory);
router.put('/pro-industry_group/:id',ProIndustriesCategory.updateProIndustriesGroupCategory);
router.delete('/pro-industry_group/:id', ProIndustriesCategory.deleteProIndustriesGroupCategory);
// router.put('/pro-category/:id',ProIndustriesCategory.updateProCategory);
// router.delete('/pro-category/:id', ProIndustriesCategory.deleteProCategory);
router.get('/plans', ProConfigCtrl.getPricePlans);
router.get('/plan/:id', ProConfigCtrl.getPricePlans);
router.get('/insurance/:state', ProConfigCtrl.getInsuranceCompany);

/* Services and Conditions Treated */
router.get('/services', ProConfigCtrl.getServicesList);
router.post('/service', ProConfigCtrl.addService);
router.get('/conditionstreated', ProConfigCtrl.getConditionsTreatedList);
router.post('/conditiontreated', ProConfigCtrl.addConditionTreated);

module.exports = router;
