var express = require("express");
var router = express.Router();
const moment = require("moment-timezone");
const ConfigurationHome =
  require("../models/ConfigurationHome.js").ConfigurationHome;
const ConfigurationExploreFeature =
  require("../models/ConfigurationExploreFeatures.js").ConfigurationExploreFeature;
const {
  ProIndustriesCategory,
  ProSearchLog,
  ProConfigCtrl
} = require("../controllers/pro-config");
const { Role } = require("../models/Role");
const { IndConfigModel } = require("../models/Industry");
const { BusinessConfig } = require("../controllers/users");
/* GET zip code by state and city */
router.get("/zipcode", BusinessConfig.getZipcode);

/* GET galleries listing. */
router.get("/home_content", async function (req, res) {
  ConfigurationHome.findOne({}).lean().exec(function (err, result) {
    if (err) {
      return res.json({ status: true, data: {} });
    } else {
       
      if(result.maintenance_mode==true){ 
      const currentDate = moment();
      const startDate = moment(result.start_date);
      const endDate=moment(result.end_date);
      result.currentDate=currentDate;
      result.start_date1=result.start_date;
      result.end_date1=result.end_date;
        console.log('abid');
        console.log(startDate);
        console.log(endDate);
        
      if(startDate.isBefore(currentDate) && endDate.isAfter(currentDate)){
         
       
        const startDatePST = startDate.tz('America/Los_Angeles');
         const endDatePST = endDate.tz('America/Los_Angeles');
 
         result.start_date1 = startDatePST.format('dddd, MMM DD - hA');
        result.end_date1 = endDatePST.format('dddd, MMM DD - hA');
      }
      else
      {
        result.maintenance_mode=false;
      }
    }

    
      return res.json({ status: true, data: result });
    }
  }); 
});

// Home page edit form.
router.all("/home", FUNC.Auth, function (req, res) {
  if (req.method === "GET") {
    ConfigurationHome.findOne({}, function (err, homeData) {
      if (err) {
        req.flash("error", DM.SOMETHING_WRONG);
        res.redirect("/");
      } else {
        return res.render("configurations/home", {
          data: homeData,
        });
      }
    });
  } else {
    
    req.body.maintenance_mode=req.body.maintenance_mode=="on"?true:false;
    
    ConfigurationHome.findOneAndUpdate(
      {
        _id: req.body._id,
      },
      {
        $set: req.body,
      },
      function (err) {
        if (err) {
          req.flash("error", DM.SOMETHING_WRONG);
          res.redirect("/configuration/home");
        } else {
          req.flash("success", "Home configuration successfully updated.");
          res.redirect("/configuration/home");
        }
      }
    );
  }
});

// Home page edit form.
router.all("/maintenance", FUNC.Auth, function (req, res) {
  if (req.method === "GET") {
    ConfigurationHome.findOne({}).lean().exec(function (err, homeData) {
      if (err) {
        req.flash("error", DM.SOMETHING_WRONG);
        res.redirect("/");
      } else {
         
        if(homeData.maintenance_mode==true){
          const currentDate = moment();
           const endDate=moment(homeData.end_date);
            
          if(currentDate.isAfter(endDate)){
            homeData.start_date='';
            homeData.end_date='';
            homeData.maintenance_mode=false;
          }
          else{ 
           homeData.start_date=moment(homeData.start_date).tz('America/Los_Angeles').format('YYYY-MM-DD HH:mm A');
          homeData.end_date=moment(homeData.end_date).tz('America/Los_Angeles').format('YYYY-MM-DD HH:mm A');
          }

        }
        else
        {
            
            homeData.start_date='';
            homeData.end_date='';
         
        }
        return res.render("configurations/maintenance", {
          data: homeData,
        });
      }
    });
  } else {
    
    req.body.maintenance_mode=req.body.maintenance_mode=="on"?true:false;
    // Convert from IST (India Standard Time) to UTC
req.body.start_date = moment.tz(req.body.start_date, "America/Los_Angeles").utc().format();
req.body.end_date = moment.tz(req.body.end_date, "America/Los_Angeles").utc().format();
 console.log('abid);');
 console.log(req.body);
    ConfigurationHome.findOneAndUpdate(
      {
        _id: req.body._id,
      },
      {
        $set: req.body,
      },
      function (err) {
        if (err) {
          req.flash("error", DM.SOMETHING_WRONG);
          res.redirect("/configuration/maintenance");
        } else {
          req.flash("success", "Maintenance configuration successfully updated.");
          res.redirect("/configuration/maintenance");
        }
      }
    );
  }
});
// Explore features page edit form.
router.all("/explore-features", FUNC.Auth, function (req, res, next) {
  if (req.method === "GET") {
    ConfigurationExploreFeature.findOne({}, function (err, newData) {
      if (err) {
        req.flash("error", DM.SOMETHING_WRONG);
        res.redirect("/");
      } else {
        if (req.query && req.query.action && req.query.action === "addTab") {
          newData.tabs.push({ title: "", content: "" });
        }
        if (req.query && req.query.action && req.query.action === "delTab") {
          newData.tabs.splice(req.query.index, 1);
        }
        return res.render("configurations/explore-features", {
          data: newData,
        });
      }
    });
  } else {
    if (req.body && req.body._id === "") {
      delete req.body._id;
      var cef = new ConfigurationExploreFeature(req.body);
      cef.save(function (err) {
        if (err) {
          req.flash("error", DM.SOMETHING_WRONG);
          res.redirect("/configuration/explore-features");
        } else {
          req.flash(
            "success",
            "Explore features configuration successfully updated."
          );
          res.redirect("/configuration/explore-features");
        }
      });
    } else {
      if (req.body && !req.body.tabs) {
        req.body.tabs = [];
      }
      ConfigurationExploreFeature.findOneAndUpdate(
        {
          _id: req.body._id,
        },
        {
          $set: req.body,
        },
        function (err) {
          if (err) {
            req.flash("error", DM.SOMETHING_WRONG);
            res.redirect("/configuration/explore-features");
          } else {
            req.flash(
              "success",
              "Explore features configuration successfully updated."
            );
            res.redirect("/configuration/explore-features");
          }
        }
      );
    }
  }
});

/* GET explore features page content. */
router.get("/explore_features", async function (req, res) {
  ConfigurationExploreFeature.findOne({}, function (err, result) {
    if (err) {
      return res.json({ status: true, data: {} });
    } else {
      return res.json({ status: true, data: result });
    }
  });
});

/* Industries content api and ajax */
router.get("/pro-industry", ProIndustriesCategory.getProIndustriesAjax);
router.post("/pro-industry", ProIndustriesCategory.createProIndustries);
router.put("/pro-industry/:id", ProIndustriesCategory.updateProIndustries);
router.delete("/pro-industry/:id", ProIndustriesCategory.deleteProIndustries);

/* Business categories */
router.get("/get-categories", ProIndustriesCategory.getProCategory);
router.get(
  "/industries/categories",
  ProIndustriesCategory.getIndustriesCategory
);
router.get("/get-all-data", ProIndustriesCategory.getCompleteMapping);
router.get("/get-service-groups", ProIndustriesCategory.getServiceGroups);

/* Industry Group content apis. */
router.all(
  "/pro-industry_group",
  ProIndustriesCategory.proIndustriesGroupCategory
);
router.put(
  "/pro-industry_group/:id",
  ProIndustriesCategory.updateProIndustriesGroupCategory
);
router.delete(
  "/pro-industry_group/:id",
  ProIndustriesCategory.deleteProIndustriesGroupCategory
);
// router.put('/pro-category/:id',ProIndustriesCategory.updateProCategory);
// router.delete('/pro-category/:id', ProIndustriesCategory.deleteProCategory);
router.get("/plans", ProConfigCtrl.getPricePlans);
router.get("/plan/:id", ProConfigCtrl.getPricePlans);

/* Search Logs*/
router.post("/searchlog", ProSearchLog.createSearchLog);
router.get("/trending-search", ProSearchLog.trendingSearch);
router.get("/trendingsearch", ProSearchLog.getTrendingSearch);

// get Insurance Companies by state
router.get('/insurance/:state', ProConfigCtrl.getInsuranceCompany);

module.exports = router;
