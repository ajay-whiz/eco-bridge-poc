var async = require("async"),
  csv = require("fast-csv"),
  fs = require("fs"),
  _ = require("lodash"),
  moment = require("moment"),
  mongoose = require("mongoose");

const {
  BusinessCategoriesModel,
  BusinessSubCategoriesModel,
} = require("../models/Business");

var importCategory = function (req, res) {
  console.log("Start");
  var skip = req.body.skip ? parseInt(req.body.skip) : 0;
  var csvData = [];
  var csvStream = csv.parse({
    headers: true,
    trim: true,
    skipRows: skip,
  });

  fs.createReadStream(`data/${req.body.filename}`)
    .on("error", function (error) {
      console.error(error);
      return res.json({
        message: "Invalid CSV file format",
        error: error.message,
      });
    })
    .pipe(csvStream)
    .on("data", function (data) {
      csvData.push(data);
    })
    .on("end", function () {
      console.log(csvData);
      if (csvData.length) {
        processCategories(csvData, function (err, message) {
          res.json({ message: message });
        });
      } else {
        res.json({ message: message });
      }
    });
};

function processCategories(categoriesData, cb) {
  // var businessIndex = parseInt(new Date().getTime()/100000, 10);
  async.eachOfSeries(
    categoriesData,
    function (category, index, next) {
      console.log("category", category);
      if (category.Category.trim() === "") {
        // Skip business with empty name
        next();
      } else {
        console.log("Process category:", category);
        importProCategory(category, function (err, resp) {
          if (err) {
            console.log("Error: ", err);
          }
          next();
        });
      }
    },
    function (err) {
      if (err) {
        console.log("Some error occurred", err);
        return cb(err, "Some error occurred");
      }
      console.log("--- All Category data are imported successfully ---");
      cb(null, "All Category data are imported successfully");
    }
  );
}
function importProCategory(business, callback) {
  async.waterfall([
    function (cb) {
      const category = {};
      category.industry = ObjectId("6034a68d4fc8f86b0d13e0f3");
      category.name = business.Category.trim();
      category.status = true;
      category.image_url = "";
      category.search_status = false;
      category.display_on_find_pro = false;
      category.clicks = 0;
      category.updated_name = "";

      var regEx = new RegExp(
        "^\\s?" +
          category.name.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&") +
          "\\s?$",
        "i"
      );

      BusinessCategoriesModel.findOneAndUpdate({ name: regEx }, category, {
        upsert: true,
        new: true,
      }).exec(function (err, categoryData) {
        if (err) {
          cb(err);
        } else {
          if (categoryData) {
            cb(null, categoryData._id);
          } else {
            cb(new Error("Failed to create or update category."));
          }
        }
      });
    },
    function (categoryId, cb) {
      console.log("categoryId: ", categoryId);
      const subcategory = business.Subcategory.trim();
      if (!subcategory) {
        return cb();
      }

      var regEx = new RegExp(
        "^\\s?" +
          subcategory.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&") +
          "\\s?$",
        "i"
      );

      // Check if subcategory already exists for the given category
      BusinessSubCategoriesModel.findOne({ name: regEx, category: categoryId })
        .exec(function (err, existingSubcategory) {
          if (err) {
            cb(err);
          } else {
            if (existingSubcategory) {
              console.log("Subcategory already exists:", existingSubcategory);
              cb(null, existingSubcategory._id);
            } else {
              // Subcategory does not exist, create it
              BusinessSubCategoriesModel.create({
                name: subcategory,
                category: categoryId,
                status: true,
                search_status: true,
              }, function(err, subCategory) {
                if (err) {
                  cb(err);
                } else {
                  console.log("Created new subcategory:", subCategory);
                  cb(null, subCategory._id);
                }
              });
            }
          }
        });
    },
    function (err) {
      if (err) {
        return callback(err);
      }
      return callback(null, {
        message: "Category has been created successfully.",
        category: business.Category,
      });
    },
  ]);
}
module.exports = function (app) {
  app.post("/importCategories", importCategory);
  return app;
};
