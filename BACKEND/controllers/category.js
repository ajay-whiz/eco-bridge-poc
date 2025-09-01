const async = require("async");
var formidable = require("formidable");
const {
  BusinessCategoriesModel: CategoryModel,
} = require("../models/Business.js");
const { Gallery } = require("../models/Gallery.js");
const fs = require("fs");
const { BusinessCategoriesModel,BusinessSubCategoriesModel,BusinessModel,BusinessNamesModel } = require("../models/Business.js");
 
const { IndConfigModel } = require("../models/Industry");
const { uploadCategoryImage } = require("./../functions/s3bucket.js");

var dummyCategory = {
  status: 1,
  prem: false,
  name: "Simulated Gallery Category",
  clks: 50,
  views: 200,
  contents: [],
  st_dt: new Date().toISOString(),
  end_dt: new Date(),
};
//unused function
function listCategorys(req, res, next) {
  
   
  return res.render("category/dimension");
  //console.log('test');
}
//used function
function addCategoryProcess(req, res, reqData) {
  var userId =
    req.user && req.user._id ? req.user._id : "5ec29f77c94c832836b2e132";
  if (!reqData) {
    return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
      status: "error",
      message: "Contents details are missing.",
    });
  }
  reqData.user_id = userId;
  async.waterfall(
    [
      function (cb) {
        if (reqData.image_url) {
          const file = reqData.image_url;

          const originalFilename = file.originalFilename;
          const filepath = file.filepath;
          const ext = path.extname(originalFilename);

          const key = "categories/" + file.newFilename + ext;

          const image_url = `https://${process.env.USER_IMG_BUCKET}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`;

          console.log("image_url: ", image_url);
          uploadCategoryImage(
            {
              inputKey: key,
              size: file.size,
              path: filepath,
              mimetype: file.mimetype,
            },
            cb
          );
          reqData.image_url = image_url;

          //#region

          // reqData.image_url =
          //   [reqData.image_url].map(function (file) {
          //     const originalFilename = file.originalFilename;
          //     const filepath = file.filepath; // Temporary filepath
          //     const ext = path.extname(originalFilename);

          //     const destinationDir = path.join(__dirname, "../uploads");

          //     if (!fs.existsSync(destinationDir)) {
          //       fs.mkdirSync(destinationDir, { recursive: true });
          //     }

          //     const destinationPath = path.join(
          //       destinationDir,
          //       file.newFilename + ext
          //     );

          //     try {
          //       // Read the file data synchronously
          //       const rawData = fs.readFileSync(filepath);

          //       // Write the file data synchronously to the destination path
          //       fs.writeFileSync(destinationPath, rawData);

          //       console.log(
          //         `File "${originalFilename}" saved successfully to "${destinationPath}"`
          //       );
          //     } catch (err) {
          //       console.error(`Error saving file "${originalFilename}"`, err);
          //       // Handle error appropriately
          //     }

          //     return file.newFilename + ext;
          //   })[0] || "";

          //#endregion
        }

        var Category = new CategoryModel(reqData);
        Category.save(function (err, cmpn) {
          if (err) {
            return cb("Error while creating Category");
          }
          cb(null, cmpn);
        });
      },
    ],
    function (err, cmpn) {
      if (err)
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: err });
      res.json({ status: "success", data: cmpn });
    }
  );
}
//used for dimension category add from home page function
function createCategory(req, res, next) {
  var reqData = req.body;
  reqData.name = reqData.category_name;
  reqData.industry = reqData.industry_id;
  reqData.status = true;

  // Check only active categories with status=true
  BusinessCategoriesModel.findOne({ 
    name: { $regex: new RegExp('^' + reqData.category_name + '$', 'i') },
    status: true,
    industry: reqData.industry_id
  })
  .exec(function (err, existingCategory) {
    if (err) {
      res.json({ status: "error", message: "Error while updating Category" });
    } else if (existingCategory) {
      res.json({ status: "error", message: "Category already exists" });
    } else {
      // Check if a subcategory with the same name exists under any category in this industry
      BusinessSubCategoriesModel.findOne({
        name: { $regex: new RegExp('^' + reqData.category_name + '$', 'i') },
        status: true,
      }).populate({
        path: 'category',
        match: { industry: reqData.industry_id }
      }).exec(function(err, existingSubcat) {
        if (err) {
          res.json({ status: "error", message: "Error while checking subcategories" });
        } else if (existingSubcat && existingSubcat.category) {
          res.json({ status: "error", message: "A subcategory with this name already exists in this industry" });
        } else {
          // Create category with original case preserved
          BusinessCategoriesModel.create({
            name: reqData.category_name,
            industry: reqData.industry_id,
            status: true,
            search_status: true,
          }, function(err, Category) {
            if (err) {
              res.json({ status: "error", message: "Error while updating Category" });
            } else {
              res.json({ status: "success", data: Category });
            }
          });
        }
      });
    }
  });
}
//used for dimension category add from home page function
function createSubcategory(req, res, next) {
  var reqData = req.body;
  reqData.name = reqData.subcategory_name; 
  reqData.category = reqData.category_id;
  reqData.status = true;

  // First, find the parent category to get its industry
  BusinessCategoriesModel.findOne({ _id: reqData.category_id }, function(err, parentCategory) {
    if (err || !parentCategory) {
      return res.json({ status: "error", message: "Parent category not found" });
    }
    // Check only active subcategories with status=true
    BusinessSubCategoriesModel.findOne({ 
      name: { $regex: new RegExp('^' + reqData.subcategory_name + '$', 'i') },
     // category: reqData.category_id,
      status: true
    }).populate({
      path: 'category',
      match: { industry: parentCategory.industry }
    }).exec(function (err, existingSubcategory) {
      if (err) {
        res.json({ status: "error", message: "Error while updating Subcategory" });
      } else if (existingSubcategory) {
        res.json({ status: "error", message: "Subcategory already exists" }); 
      } else {
        // Check if a category with the same name exists in this industry
        BusinessCategoriesModel.findOne({
          name: { $regex: new RegExp('^' + reqData.subcategory_name + '$', 'i') },
          industry: parentCategory.industry,
          status: true
        }, function(err, existingCategory) {
          if (err) {
            res.json({ status: "error", message: "Error while checking categories" });
          } else if (existingCategory) {
            res.json({ status: "error", message: "A category with this name already exists in this industry" });
          } else {
            // Create subcategory with original case preserved
            BusinessSubCategoriesModel.create({
              name: reqData.subcategory_name,
              category: reqData.category_id,
              status: true,
              search_status: true,
            }, function(err, subCategory) {
              if (err) {
                res.json({ status: "error", message: "Error while updating Subcategory" });
              } else {
                res.json({ status: "success", data: subCategory });
              }
            });
          }
        });
      }
    });
  });
}
//used function
function addCategory(req, res, next) {
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    addCategoryProcess(req, res, {
      name: fields.name,
      status: fields.status,
      search_status: fields.search_status,
      description: fields.description,
      seq_no: fields.seq_no,
      display_on_find_pro: fields.display_on_find_pro,
      image_url: files?.image_url,
    });
  });
}
//unused function
function updateCategory(req, res, next) {
  var reqData = req.body,
    CategoryId = req.params.id;

  if (reqData.contents && reqData.contents.length) {
    reqData.contents = reqData.contents.map(function (c) {
      c.url = "/image-gallery/" + c.content;
      return c;
    });
  }

  CategoryModel.findOneAndUpdate(
    { _id: CategoryId },
    reqData,
    { new: true },
    function (err, cmpn) {
      if (err) {
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: "Error while updating Category" });
      }
      res.json({ status: "success", data: cmpn });
    }
  );
}
function updateCategoryDimensionProcess(req, res, reqData) {
  var CategoryId = req.params.id;
  async.waterfall(
    [
      function (cb) {
       

        BusinessCategoriesModel.findOneAndUpdate(
          { _id: CategoryId },
          reqData,
          { new: false },
          function (err, cmpn) {
            console.log("err: ", err);
            if (err) {
              return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
                status: "error",
                message: "Error while updating Category",
              });
            }
            res.json({ status: "success", data: cmpn });
          }
        );
      },
    ],
    function (err, cmpn) {
      if (err)
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: err });
      res.json({ status: "success", data: cmpn });
    }
  );
}
function updateSubcategoryDimensionProcess(req, res, reqData) {
  var SubcategoryId = req.params.id;
  async.waterfall(
    [
      function (cb) {
       

        BusinessSubCategoriesModel.findOneAndUpdate(
          { _id: SubcategoryId },
          reqData,
          { new: false },
          function (err, cmpn) {
            console.log("err: ", err);
            if (err) {
              return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
                status: "error",
                message: "Error while updating Sub Category",
              });
            }
            res.json({ status: "success", data: cmpn });
          }
        );
      },
    ],
    function (err, cmpn) {
      if (err)
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: err });
      res.json({ status: "success", data: cmpn });
    }
  );
}
function updateCategoryProcess(req, res, reqData) {
  var CategoryId = req.params.id;
  async.waterfall(
    [
      function (cb) {
        if (reqData?.image_url) {
          const file = reqData.image_url;

          const originalFilename = file.originalFilename;
          const filepath = file.filepath;
          const ext = path.extname(originalFilename);

          const key = "categories/" + file.newFilename + ext;

          const image_url = `https://${process.env.USER_IMG_BUCKET}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`;

          console.log("image_url: ", image_url);
          uploadCategoryImage(
            {
              inputKey: key,
              size: file.size,
              path: filepath,
              mimetype: file.mimetype,
            },
            cb
          );
          reqData.image_url = image_url;

          //#region

          // reqData.image_url =
          //   [reqData.image_url].map(function (file) {
          //     const originalFilename = file.originalFilename;
          //     const filepath = file.filepath; // Temporary filepath
          //     const ext = path.extname(originalFilename);

          //     const destinationDir = path.join(__dirname, "../uploads");

          //     if (!fs.existsSync(destinationDir)) {
          //       fs.mkdirSync(destinationDir, { recursive: true });
          //     }

          //     const destinationPath = path.join(
          //       destinationDir,
          //       file.newFilename + ext
          //     );

          //     try {
          //       // Read the file data synchronously
          //       const rawData = fs.readFileSync(filepath);

          //       // Write the file data synchronously to the destination path
          //       fs.writeFileSync(destinationPath, rawData);

          //       console.log(
          //         `File "${originalFilename}" saved successfully to "${destinationPath}"`
          //       );
          //     } catch (err) {
          //       console.error(`Error saving file "${originalFilename}"`, err);
          //       // Handle error appropriately
          //     }

          //     return file.newFilename + ext;
          //   })[0] || "";

          //#endregion
        } else {
          delete reqData?.image_url;
        }

        BusinessCategoriesModel.findOneAndUpdate(
          { _id: CategoryId },
          reqData,
          { new: false },
          function (err, cmpn) {
            console.log("err: ", err);
            if (err) {
              return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
                status: "error",
                message: "Error while updating Category",
              });
            }
            res.json({ status: "success", data: cmpn });
          }
        );
      },
    ],
    function (err, cmpn) {
      if (err)
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: err });
      res.json({ status: "success", data: cmpn });
    }
  );
}

function editCategory(req, res, next) {
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    updateCategoryProcess(req, res, {
      updated_name: fields.name,
      // status: fields.status,
      // search_status: fields.search_status,
      description: fields.description,
      seq_no: fields.seq_no,
      display_on_find_pro: fields.display_on_find_pro,
      image_url: files?.image_url,
    });
  });
}

function editCategoryDimension(req, res, next) {
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    var reqData = {
      name: fields.name,
      description: fields.description,
      parent_id: fields.parent_id,
      convert: fields.convert,
      industry: fields.industry // update industry if changed
    };

    // First check for existing subcategories if trying to convert
    if (reqData.convert === 'Yes' && reqData.parent_id) {
      BusinessSubCategoriesModel.countDocuments({ 
        category: req.params.id,
        status: true 
      }, function(err, count) {
        if (err) {
          return res.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .json({ status: "error", message: "Error checking subcategories" });
        }
        if (count > 0) {
          return res.status(HttpStatus.BAD_REQUEST)
            .json({ status: "error", message: "Illegal operation: Category cannot be converted to sub-category while sub-tree exists" });
        }
        
        // Continue with name check and conversion if no subcategories exist
        proceedWithEdit();
      });
    } else {
      proceedWithEdit(); 
    }

    function proceedWithEdit() {
      // Check if category name exists
      BusinessCategoriesModel.findOne({ name: reqData.name, _id: { $ne: req.params.id } }, function (err, existingCategory) {
        if (err) {
          return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "Error while checking category name" });
        }
        if (existingCategory) {
          return res.status(HttpStatus.CONFLICT).json({ status: "error", message: "Category name already exists" });
        }

        if (reqData.convert === 'Yes' && reqData.parent_id) {
          // Existing conversion code
          async.waterfall([
            function (cb) {
              // Find the parent category to get its industry
              BusinessCategoriesModel.findOne({ _id: reqData.parent_id }, function (err, parentCategory) {
                if (err || !parentCategory) {
                  return cb("Parent category not found");
                }
                cb(null, parentCategory);
              });
            },
            function (parentCategory, cb) {
              // Create a new subcategory
              var newSubcategory = new BusinessSubCategoriesModel({
                name: reqData.name,
                category: reqData.parent_id,
                industry: parentCategory.industry,
                status: true,
                search_status: true,
                description: reqData.description,
              });
              newSubcategory.save(function (err, subcategory) {
                if (err) {
                  return cb("Error while creating subcategory");
                }
                cb(null, subcategory, parentCategory);
              });
            },
            function (subcategory, parentCategory, cb) {
              // Update the business table
              BusinessModel.updateMany(
                { category: req.params.id },
                { $set: { category: reqData.parent_id, subcategory: subcategory._id, industry: parentCategory.industry } },
                function (err, result) {
                  if (err) {
                    return cb("Error while updating business records");
                  }
                  cb(null, subcategory);
                }
              );
            },
            function (subcategory, cb) {
              // Delete the original category
              BusinessCategoriesModel.deleteOne({ _id: req.params.id }, function (err) {
                if (err) {
                  return cb("Error while deleting original category");
                }
                cb(null, subcategory);
              });
            }
          ], function (err, subcategory) {
            if (err) {
              return res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({ status: "error", message: err });
            }
            res.json({ status: "success", data: subcategory });
          });
        } else {
          // Update the category as usual
          updateCategoryDimensionProcess(req, res, reqData);
        }
      });
    }
  });
}

function editSubcategoryDimension(req, res, next) {
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    var reqData = {
      name: fields.name,
      description: fields.description,
      tags: fields.tags
    };

    // Check if the subcategory name already exists category: reqData.category_id,
    BusinessSubCategoriesModel.findOne({ name: reqData.name, _id: { $ne: req.params.id } }, function (err, existingSubcategory) {
      if (err) {
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "Error while checking subcategory name" });
      }
      if (existingSubcategory) {
        return res.status(HttpStatus.CONFLICT).json({ status: "error", message: "Subcategory name already exists" });
      }

      updateSubcategoryDimensionProcess(req, res, reqData);
    });
  });
}
//delete dimension
function deleteDimension(req, res, next) {
    const { id, type } = req.body;
    let updateQuery = { status: false };

    if (type === 'category') {
        BusinessSubCategoriesModel.countDocuments({ category: id }, function(err, count) {
            if (err) {
                return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "Error checking subcategories" });
            }
            if (count > 0) {
                return res.status(HttpStatus.BAD_REQUEST).json({ status: "error", message: "Cannot delete category with subcategories" });
            }else{  
            CategoryModel.updateOne({ _id: id }, { $set: updateQuery }, function (err, data) {
                if (err) {
                    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "Error deleting category" });
                }
                res.json({ status: "success", message: "Category deleted successfully" });
            });
          }
        });
    } else if (type === 'subcategory') {
        BusinessSubCategoriesModel.updateOne({ _id: id }, { $set: updateQuery }, function (err, data) {
            if (err) {
                return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "Error deleting subcategory" });
            }
            res.json({ status: "success", message: "Subcategory deleted successfully" });
        });
    } else {
        res.status(HttpStatus.BAD_REQUEST).json({ status: "error", message: "Invalid type" });
    }
}
//unused function
function updateCategoryStatus(req, res, next) {
  var CategoryId = req.params.id,
    { status } = req.body;
  async.waterfall(
    [
      function (cb) {
        // Get Category details and check for active Category
        BusinessCategoriesModel.findOne(
          { _id: CategoryId },
          { name: 1, status: 1 },
          function (err, Category) {
            if (err) {
              return cb("Error: While fetching Category activity details");
            }
            cb(null, Category);
          }
        );
      },
      function (Category, cb) {
        if (Category.status == status) {
          return cb(
            "Category is already in" +
              (status == true ? "true" : "false") +
              " status"
          );
        }
        BusinessCategoriesModel.findOneAndUpdate(
          { _id: CategoryId },
          { status: status },
          { new: true },
          function (err, cmpn) {
            if (err) {
              return cb("Error while updating Category status");
            }
            cb(null, cmpn);
          }
        );
      },
    ],
    function (err, results) {
      if (err)
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: err });
      res.json({ status: "success", data: results });
    }
  );
}
//unused function
function listCategoryActivity(req, res, next) {
  var condition = {},
    statsProject = "-cmpn";
  if (req.params.fltr && req.params.fltr == "active") {
    condition.status = 1;
    statsProject += " -_id -cmp_on -last_act -actvts";
  }
  CategoryModel.find(condition)
    .populate({ path: stats, select: statsProject })
    .lean()
    .exec(function (err, results) {
      if (err) {
        return res
          .status(HttpStatus.NO_CONTENT)
          .json({ status: "error", message: "No Category found" });
      }
      res.json({ status: "success", data: results });
    });
  var CategoryId = req.params.id;
  async.waterfall(
    [
      function (cb) {
        // Get Category details and check for active Category
        CategoryModel.findOne(
          { _id: CategoryId, status: { $in: [0, 1, 2, 3] } },
          { name: 1, status: 1 },
          function (err, Category) {
            if (err) {
              return cb("Error: While fetching Category activity details");
            }
            cb(null, Category);
          }
        );
      },
      function (Category, cb) {
        CategoryStatsModel.findOne(
          { cmpn: CategoryId },
          { _id: 0, cmpn: 0 },
          function (err, stats) {
            if (err) {
              return cb("Error while fetching Category activity stats");
            }
            if (Category && stats) {
              return cb(null, Object.assign({}, Category, stats));
            }
            cb(null, {});
          }
        );
      },
    ],
    function (err, results) {
      if (err)
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: err });
      res.json({ status: "success", data: results });
    }
  );
}
//unused function
function addCategoryActivity(req, res, next) {
  var reqData = req.body,
    CategoryId = req.params.id,
    update = {};
  if (isNaN(reqData.act) || !reqData.url) {
    return res
      .status(HttpStatus.BAD_REQUEST)
      .json({ status: "error", message: "Url or activity type is missing." });
  }
  if (reqData.act == 0) {
    update = {
      $inc: {
        views: 1,
      },
      $push: {
        actvts: {
          act: "View",
          url: reqData.url,
        },
      },
    };
  }
  if (reqData.act == 1) {
    update = {
      $inc: {
        clks: 1,
      },
      $push: {
        actvts: {
          act: "Click",
          url: reqData.url,
        },
      },
    };
  }
  async.waterfall(
    [
      function (cb) {
        // Get Category details and check for active Category
        CategoryModel.findOne(
          { _id: CategoryId, status: { $in: [0, 1, 2, 3] } },
          function (err, Category) {
            if (err) {
              return cb("Error: While fetching active Category details");
            }
            if (!Category || Category.status !== 1) {
              return cb("This Category is not active.");
            }
            cb();
          }
        );
      },
      function (cb) {
        CategoryStatsModel.findOneAndUpdate(
          { cmpn: CategoryId },
          update,
          { new: true },
          function (err, cmpn) {
            if (err) {
              return cb("Error while updating Category activity");
            }
            cb();
          }
        );
      },
    ],
    function (err) {
      if (err)
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: err });
      res.json({ status: "success", message: "Activity updated successfully" });
    }
  );
}

function searchCategorys(req, res, next) {}
//unused function
function syncCategoryActivities(req, res, next) {
  var reqData = req.body;
  var activityData = reqData.data;
  async.eachSeries(
    function (CategoryActivity, nextCategory) {
      var CategoryId = CategoryActivity.Category_id;
      async.waterfall(
        [
          function (cb) {
            CategoryModel.findOne({ _id: CategoryId }, function (err, cmpn) {
              if (err) {
                console.log(
                  "Error: while fetching Category for Category activity check",
                  err
                );
                return cb("Couldn't fetch Category for activity update.");
              }
              cb(null, cmpn);
            });
          },
          function (cmpn, cb) {
            var viewsData = [],
              clicksData = [],
              update = {};
            if (
              new Date(cmpn.last_act) <
                new Date(CategoryActivity.updated_at * 1000) &&
              (CategoryActivity.click || CategoryActivity.impression)
            ) {
              if (CategoryActivity.impression) {
                var viewsData = CategoryActivity.impression_data
                  .filter(function (a) {
                    if (
                      new Date(cmpn.last_act) < new Date(a.updated_at * 1000)
                    ) {
                      return true;
                    }
                    return false;
                  })
                  .map(function (a) {
                    return {
                      image: a.image_id,
                      user: a.UID !== "" ? a.UID : undefined,
                      vst_on: new Date(a.updated_at * 1000),
                    };
                  });
              }
              if (CategoryActivity.click) {
                var viewsData = CategoryActivity.click_data
                  .filter(function (a) {
                    if (
                      new Date(cmpn.last_act) < new Date(a.updated_at * 1000)
                    ) {
                      return true;
                    }
                    return false;
                  })
                  .map(function (a) {
                    return {
                      act: "Click",
                      image: a.image_id,
                      user: a.UID !== "" ? a.UID : undefined,
                      vst_on: new Date(a.updated_at * 1000),
                    };
                  });
              }
              if (viewsData.length) {
                update.views = { $inc: viewsData.length };
              }
              if (clicksData.length) {
                update.clks = { $inc: clicksData.length };
              }
              if (viewsData.length || clicksData.length) {
                update["$addToSet"] = {
                  actvts: {
                    $each: viewsData.concat(clicksData).sort(function (a, b) {
                      return a.vst_on > b.vst_on;
                    }),
                  },
                };
              }
              if (Object.keys(update).length > 0) {
                CategoryStatsModel.update(
                  { cmpn: CategoryId },
                  update,
                  { new: true },
                  function (err, CategoryStats) {
                    if (err) {
                      console.log(
                        "Error: while updating Category for Category activity",
                        err
                      );
                      return cb(
                        "Couldn't update Category for activity updates."
                      );
                    }
                    cb(null, CategoryStats);
                  }
                );
              } else {
                cb(null, cmpn);
              }
            } else {
              cb(null, cmpn);
            }
          },
        ],
        function (err, results) {
          if (err) {
            return req
              .status(HttpStatus.UNPROCESSABLE_ENTITY)
              .json({ status: "error", message: err });
          }
          nextCategory();
        }
      );
    },
    function (err) {
      res.json({ status: "success", message: "Activity updated successfully" });
    }
  );
}
//used function abid 
function renderCategorys(req, res, next) {
  IndConfigModel.find({ status: true })
    .sort({ name: 1 })
    .exec(function (err, data) {
      // console.log("data: ", data);
      if (err) {
        return res
          .status(HttpStatus.NOT_FOUND)
          .json({ status: "error", message: "Something went wrong." });
      }
      return res.render("category/index", { data: data });
    });
}
//used function 
function addCategoryPage(req, res, next) {
  return res.render("category/add");
}
//used function 
function editCategoryPage(req, res, next) {
  var CategoryId = req.params.id;
  BusinessCategoriesModel.findOne({ _id: CategoryId }, function (err, data) {
    if (err) {
      return res
        .status(HttpStatus.NOT_FOUND)
        .json({ status: "error", message: "Something went wrong." });
    }
    return res.render("category/edit", { data: data });
  });
}
//used function
function loadCategorys(req, res, next) {
  var reqData = req.query;
  // var searchString = reqData.search.value;
  var searchString = "";
  var columnNo =
    reqData.order[0] != undefined ? parseInt(reqData.order[0].column) : "";
  var sortOrder = reqData.order[0].dir == "desc" ? -1 : 1;
  var industry_id = reqData?.industry_id;
  var status = reqData?.status;
  let matchFields = {};

  if (industry_id && industry_id != "0") {
    matchFields.industry = ObjectId(industry_id);
  }
  if (status && status !== "all") {
    matchFields.display_on_find_pro = status == "true" ? true : false;
  }

  var search_criteria = "";
  if (
    typeof reqData.search_criteria != "undefined" &&
    reqData.search_criteria != ""
  ) {
    search_criteria = reqData.search_criteria;
  }

  var search_string = "";
  if (
    typeof reqData.search_string != "undefined" &&
    reqData.search_string != ""
  ) {
    search_string = reqData.search_string;
  }

  switch (columnNo) {
    case 3:
      var sortCond = { $sort: { category: sortOrder } };
      break;
    case 2:
      var sortCond = { $sort: { seq_no: sortOrder } };
      break;
    default:
      var sortCond = { $sort: { seq_no: 1 } };
      break;
  }

  var project = {
    $project: {
      name: 1,
      updated_name: 1,
      image_url: 1,
      status: 1,
      search_status: 1,
      description: 1,
      seq_no: 1,
      display_on_find_pro: 1,
      clicks: 1,
      visible_to_users: 1,
      providers:{ '$arrayElemAt': ['$businesses.count', 0] },
      created: 1,
      updated: 1,
    },
  };

  var matchCond = {
    $match: { ...matchFields },
  };
  if (search_string != undefined && search_string != "") {
    search_string = search_string.replace("+", "");
    searchString = search_string.replace(/[()]/g, "");
    if (search_criteria.length == 0) {
      search_criteria = "all";
    }
    if (search_criteria.includes("all")) {
      var or_condition = [
        { name: new RegExp(searchString.trim(), "i") },
        // { description: new RegExp(searchString.trim(), "i") },
        { seq_no: new RegExp(searchString.trim(), "i") },
        // { seq_no: { $exists: true } },
      ];
    } else {
      var or_condition = [];
      if (search_criteria.includes("name")) {
        var objs = { name: new RegExp(searchString.trim(), "i") };
        or_condition.push(objs);
      }
      // if (search_criteria.includes("description")) {
      //   var objs = { description: new RegExp(searchString.trim(), "i") };
      //   or_condition.push(objs);
      // }
      if (search_criteria.includes("seq_no")) {
        var objs = { seq_no: new RegExp(searchString.trim(), "i") };

        or_condition.push(objs);
        // or_condition.push({ seq_no: { $exists: true } });
      }
    }
    matchCond = {
      $match: {
        $or: or_condition,
        ...matchFields,
      },
    };
  }

  var total = 0;
  var response = {};
  response.draw = 0;
  if (reqData.draw != undefined) {
    response.draw = parseInt(reqData.draw) + 1;
  }
  response.recordsTotal = total;
  response.recordsFiltered = total;
  response.data = new Array();
  var skip = parseInt(reqData.start);
  var serial_no = skip + 1;
  var limit = parseInt(reqData.length);

  async.waterfall(
    [
      function (callback) {
        BusinessCategoriesModel.aggregate([
          matchCond,
          {
            $project: {
              name: 1,
            },
          },
        ])
          .cursor({})
          .exec()
          .on("data", (record) => {
            if (typeof record != "undefined" && record) {
              total = record.length;
              response.recordsTotal += 1;
              response.recordsFiltered += 1;
            }
          })
          .on("end", () => callback(null, total));
      },
      function (totalCategorys, callback) {
        BusinessCategoriesModel.aggregate([
          matchCond,
          {
            '$lookup': {
              from: 'businesses',
              let: { category_id: '$_id' },
              pipeline: [
                {
                  '$match': {
                    $expr: {
                      $and: [
                        { $eq: ['$category', '$$category_id'] },
                        { $eq: ['$is_deleted', false] },
                        { $eq: ['$status', true] }
                      ]
                    }
                  }
                },
                {
                  '$group': {
                    _id: null,
                    count: { '$sum': 1 }
                  }
                }
              ],
              as: 'businesses'
            }
          },
          project,
          sortCond,
          { $skip: skip },
          { $limit: limit },
        ])
          .cursor({})
          .exec()
          .on("data", (Category) => {
            // console.log("Category: ", Category);
            if (typeof Category != "undefined" && Category) {
              var value = Category;

              const check_box =
                '<input class="is_selected" type="checkbox" data-toggle="toggle" data-bs-toggle="tooltip" title="Delete" id="' +
                value._id +
                '" >';
              if (req.session.user.role == "access") {
                var actionHtml =
                  '<div class="dropdown"><button class="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> Action </button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton"><a href="/category/edit/' +
                  value._id +
                  '" class="dropdown-item" data-bs-toggle="tooltip" title="Edit" data-id="' +
                  value._id +
                  '"  ><i class="ti-pencil"></i> Edit</a><a href="javascript:;" attr-url="/category/delete/' +
                  value._id +
                  '" class="dropdown-item delete_any_item" data-bs-toggle="tooltip" title="Delete" data-id="' +
                  value._id +
                  '"  ><i class="ti-trash"></i> Delete</a></div></div>';
              } else {
                var actionHtml =
                  '<div class="dropdown"><button class="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> Action </button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton"></div></div>';
              }
              var objectData = {
                // serial_no: serial_no,

                // edit:
                //   '<td><a class="btn-sm btn-success edit-button" style="background-color: #3AA757 !important; border: 1px solid #3AA757 !important;" href="/category/edit/' +
                //   value._id +
                //   '"><i class="fa fa-pencil"></i></a><span> </span><a href="javascript:;" attr-url="/category/delete/' +
                //   value._id +
                //   '" class="delete_any_item btn-sm btn-danger delete-button" data-bs-toggle="tooltip" title="Delete" data-id="' +
                //   value._id +
                //   '"  ><i class="fa fa-trash"></i></a></td>',

                edit: `<td><a class="edit-button" href="/category/edit/${
                  value._id
                }" data-bs-toggle="tooltip" title="Edit tile"><i class="fa fa-pencil"></i></a>&nbsp;&nbsp;&nbsp;<span> </span>${
                  value?.display_on_find_pro
                    ? `<a class="btn-delete-findpro delete-button" data-bs-toggle="tooltip" title="Delete tile" id="${value._id}"><i class="fa fa-trash"></i></a>`
                    : ""
                }</td>`,

                name: value?.updated_name ? value.updated_name : value.name,
                name_new: value.name,
                // description: value?.description || "",
                //   seq_no: `<span class="editable-cell" id="${value._id}" value="${
                //     value._id
                //   }">
                //   <span class="text" data-bs-toggle="tooltip" title="search_status">
                //      ${value.seq_no ? value.seq_no : 0}
                //   </span>
                //   <input class="input-box" type="text" style="width: 40px; height: 30px; display: none;">
                // </span>`,

                seq_no: `<input class="input-box" type="text" style="width: 40px; height: 30px;text-align:center;border-color:#00000017 !important; font-size: 18px; padding: 5px; line-height: 1.5; " id=${
                  value._id
                }  value=${value.seq_no ? value.seq_no : 0} >`,

                // seq_no:
                //   '<input class="text-box editable-cell" disabled="true" type="text"  style="width: 40px; height: 30px;" data-bs-toggle="tooltip" title="search_status" id="' +
                //   value._id +
                //   '" value="' +
                //   (value?.seq_no ? value.seq_no : 0) +
                //   '">',

                // display_on_find_pro: value?.display_on_find_pro ? "Enabled" : "Disabled",
                display_on_find_pro: `
                <button class="btn-findpro btn ${
                  value?.display_on_find_pro ? "btn-success" : "btn-danger"
                }" data-bs-toggle="tooltip"  id="${value._id}" ${
                  value?.display_on_find_pro ? "data-checked='true'" : ""
                }>
                  ${value?.display_on_find_pro ? "Enabled" : "Disabled"}
                </button>
              `,
                // display_on_find_pro:
                //   '<input class="checkbox" type="checkbox" data-toggle="toggle" data-bs-toggle="tooltip" title="search_status" id="' +
                //   value._id +
                //   '"' +
                //   (value?.display_on_find_pro ? " checked" : "") +
                //   ">",
                status: value?.status ? "Enabled" : "Disabled",
                // status:
                //   '<input class="checkbox" type="checkbox" data-toggle="toggle" data-bs-toggle="tooltip" title="status" id="' +
                //   value._id +
                //   '"' +
                //   (value.status ? " checked" : "") +
                //   ">",
                search_status: value?.search_status ? "Enabled" : "Disabled",
                // search_status:
                //   '<input class="checkbox" type="checkbox" data-toggle="toggle" data-bs-toggle="tooltip" title="search_status" id="' +
                //   value._id +
                //   '"' +
                //   (value.search_status ? " checked" : "") +
                //   ">",
                providers: value?.providers || 0,
                clicks: value?.clicks,
                visible_to_users: `<button class="btn-visible-to-usr btn ${
                  value?.visible_to_users ? "btn-success" : "btn-danger"
                }" data-bs-toggle="tooltip"  id="${value._id}" ${
                  value?.visible_to_users ? "data-checked='true'" : ""
                }>
                  ${value?.visible_to_users ? "Active" : "Inactive"}
                </button>`,
                images: `<img src="${
                  value.image_url
                }" alt="preview" onerror="this.src='https://ewodemo.s3.us-west-2.amazonaws.com/categories/noimage.jpg';" id="${value._id}" class="thumbnail" style="width: ${130}px; max-height:${105}px;">`,
                updated:
                  "<div class='text-center'>" +
                  moment(value.updated).format("DD/MM/YYYY") +
                  "</div>",
                // check_box, max-height: ${55}px
                action: actionHtml,
              };
              response.data.push(objectData);
              serial_no++;
            }
          })
          .on("end", () => callback(null));
      },
    ],
    function (err) {
      if (err) {
        res.status(400).json(JSON.parse(JSON.stringify(response)));
      }
      res.json(JSON.parse(JSON.stringify(response)));
    }
  );
}
 
//used function
function dimensionajax(req, res, next) {
  var reqData = req.query;
  // var searchString = reqData.search.value;
 
 
    let matchFields = {};

  // if (industry_id && industry_id != "0") {
  //   matchFields.industry = ObjectId(industry_id);
  // }
  // if (status && status !== "all") {
  //   matchFields.display_on_find_pro = status == "true" ? true : false;
  // }
  

  var matchCond = {
    $match: { ...matchFields },
  };
  

  var total = 0;
  var response = {};
  response.draw = 0;
 
  response.recordsTotal = total;
  response.recordsFiltered = total;
  response.data = new Array();
  var skip = 0;
   var limit = 1000;

  async.waterfall(
    [
      function (callback) {
        BusinessCategoriesModel.aggregate([
          matchCond,
          {
            $project: {
              name: 1,
            },
          },
        ])
          .cursor({})
          .exec()
          .on("data", (record) => {
            if (typeof record != "undefined" && record) {
              total = record.length;
              response.recordsTotal += 1;
              response.recordsFiltered += 1;
            }
          })
          .on("end", () => callback(null, total));
      },
      function (totalCategorys, callback) {
        var condition = { status: true  }
   

        BusinessCategoriesModel.aggregate([
          { $match: condition },
          {
            $lookup: {
              from: 'businesssubcategories',
              localField: '_id',
              foreignField: 'category',
              as: 'subcategories'
            },
          },
          {
            $lookup: {
              from: 'industries',
              localField: 'industry',
              foreignField: '_id',
              as: 'industry',
            },
          },
          {
            $lookup: {
              from: 'businesses',
              let: { category_id: '$_id' },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ['$category', '$$category_id'] },
                        { $eq: ['$is_deleted', false] },
                        { $eq: ['$status', true] }
                      ]
                    }
                  }
                },
                {
                  $group: {
                    _id: null,
                    count: { $sum: 1 }
                  }
                }
              ],
              as: 'businesses'
            }
          },
          {
            $unwind: {
              path: '$subcategories',
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: 'businesses',
              let: { subcategory_id: '$subcategories._id' },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ['$subcategory', '$$subcategory_id'] },
                        { $eq: ['$is_deleted', false] },
                        { $eq: ['$status', true] }
                      ]
                    }
                  }
                },
                {
                  $group: {
                    _id: null,
                    count: { $sum: 1 }
                  }
                }
              ],
              as: 'subcategories_businesses'
            }
          },
          {
            $unwind: {
              path: '$industry',
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $group: {
              _id: '$_id',
              name: { $first: '$name' },
              status: { $first: '$status' },
              description: { $first: '$description' },
              seq_no: { $first: '$seq_no' },
              updated_name: { $first: '$updated_name' },
              industry: { $first: '$industry.name' },
              industry_id: { $first: '$industry._id' },
              business_count: { $first: { $arrayElemAt: ['$businesses.count', 0] } },
              subcategories: {
                $push: {
                  _id: '$subcategories._id',
                  name: '$subcategories.name',
                  description:'$subcategories.description',
                  status:'$subcategories.status',
                  business_count: { $arrayElemAt: ['$subcategories_businesses.count', 0] }
                }
              },
            },
          },
          {
            $group: {
              _id: { industry: '$industry', industry_id: '$industry_id' },
              business_count: { $sum: '$business_count' },
              categories: {
                $push: {
                  _id: '$_id',
                  name: '$name',
                  status: '$status',
                  description: '$description',
                  seq_no: '$seq_no',
                  updated_name: '$updated_name',
                  business_count: '$business_count',
                  subcategories: '$subcategories'
                }
              }
            }
          },
          {
            $project: {
              _id: 0,
              industry: '$_id.industry',
              industry_id: '$_id.industry_id',
              business_count: 1,
              categories: 1
            }
          },
          { $sort: { industry: 1 } } // Sort industries alphabetically
        ]).cursor({})
          .exec()
          .on("data", (Industry) => {
            if (typeof Industry != "undefined" && Industry) {
              var industryData = {
                industries: "<div class='text-left'>" + Industry.industry + "</div>",
                categories: "",
                subcategories: "",
                business_count: Industry.business_count || 0,
                action: "",
                industry_id: Industry.industry_id,
                description:''
              };

              response.data.push(industryData);

              Industry.categories.sort((a, b) => a.name.localeCompare(b.name)); // Sort categories alphabetically

              Industry.categories.forEach(category => {

                
                var actionHtml =
                  '<div class="dropdown"><button class="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> Action </button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton"><a href="/category/dimension/edit/' +
                  category._id +
                  '" class="dropdown-item" data-bs-toggle="tooltip" title="Edit" data-id="' +
                  category._id +
                  '"  ><i class="ti-pencil"></i> Edit</a><a href="javascript:;" attr-url="' +
                  category._id +
                  '" class="dropdown-item delete_any_item" data-bs-toggle="tooltip" title="Delete" data-id="' +
                  category._id +
                  '"  ><i class="ti-trash"></i> View</a></div></div>';

                var categoryData = {
                  industries: "<div class='text-left semiBold'>" + Industry.industry+ "</div>",
                  categories: "<div class='text-left'>" + category.name + "</div>",
                  subcategories: "",
                  business_count: category.business_count || 0,
                  action: actionHtml,
                  category_id: category._id,
                  industry_id: Industry.industry_id,
                  description:category.description
                };
                response.data.push(categoryData);
                 
                
                

                
                category.subcategories.sort((a, b) => a.name.localeCompare(b.name)); // Sort subcategories alphabetically

                category.subcategories.forEach(subcategory => {
                  if (subcategory.name != undefined && subcategory.name != "" && subcategory.status==true) {
                    var subcategoryData = {
                      industries: "<div class='text-left semiBold'>" + Industry.industry + "</div>",
                      categories: "<div class='text-left semiBold'>" + category.name + "</div>",
                      subcategories: "<div class='text-left'>" + subcategory.name + "</div>",
                      business_count: subcategory.business_count || 0,
                      action: actionHtml,
                      subcategory_id: subcategory._id,
                      category_id: category._id,
                      industry_id: Industry.industry_id,
                      description:subcategory.description
                    };
                    response.data.push(subcategoryData);
                  }
                });
              });
            }
          })
          .on("end", () => callback(null));
      },
    ],
    function (err) {
      if (err) {
        res.status(400).json(JSON.parse(JSON.stringify(response)));
      }
      res.json(JSON.parse(JSON.stringify(response)));
    }
  );
}
//used function 
function editCategoryDimensionPage(req, res, next) {
  var CategoryId = req.params.id;
  BusinessCategoriesModel.findOne({ _id: CategoryId }).populate({
    path: 'industry'
  }).exec(function(err, category) {
    if (err || !category) {
      return res
        .status(HttpStatus.NOT_FOUND)
        .json({ status: "error", message: "Something went wrong." });
    }
    // Only fetch parent categories from the same industry, excluding the current category
    BusinessCategoriesModel.find({
      status: true,
      _id: { $ne: CategoryId },
      industry: category.industry ? category.industry._id : null
    }).exec(function(err, parentCategories) {
      if (err) {
        return res
          .status(HttpStatus.NOT_FOUND)
          .json({ status: "error", message: "Something went wrong." });
      }
      IndConfigModel.find({ status: true }).sort({ name: 1 }).exec(function(err, industries) {
        if (err) {
          return res
            .status(HttpStatus.NOT_FOUND)
            .json({ status: "error", message: "Something went wrong." });
        }
        return res.render("category/editdimension", {
          data: category,
          parentCategories: parentCategories,
          industries: industries // always pass industries
        });
      });
    });
  });
}

function editSubcategoryDimensionPage(req, res, next) {
  var SubcategoryId = req.params.id;
  BusinessSubCategoriesModel.findOne({ _id: SubcategoryId }).populate({
    path: 'category',  
    populate: {
      path: 'industry',  
    }
  }).exec( function (err, data) {
    if (err) {
      return res
        .status(HttpStatus.NOT_FOUND)
        .json({ status: "error", message: "Something went wrong." });
    }
    return res.render("category/editsubcatdimension", { data: data });
  });
}
function deleteDimensionPage(req, res, next) {
    IndConfigModel.find({ status: true })
        .sort({ name: 1 })
        .exec(function (err, industries) {
            if (err) {
                return res
                    .status(HttpStatus.NOT_FOUND)
                    .json({ status: "error", message: "Something went wrong." });
            }
            BusinessCategoriesModel.find({ status: true })
                .populate({
                    path: 'industry'
                })
                .exec(function (err, categories) {
                    if (err) {
                        return res
                            .status(HttpStatus.NOT_FOUND)
                            .json({ status: "error", message: "Something went wrong." });
                    }
                    BusinessSubCategoriesModel.find({ status: true })
                        .exec(function (err, subcategories) {
                            if (err) {
                                return res
                                    .status(HttpStatus.NOT_FOUND)
                                    .json({ status: "error", message: err });
                            }
                            const allCategories = categories.map(category => ({
                                name: category.name,
                                _id: category._id,
                                type: 'category',
                                industry: category.industry._id
                            })).concat(subcategories.map(subcategory => {
                                const parentCategory = categories.find(category => category._id.equals(subcategory.category));
                                return {
                                    name: subcategory.name,
                                    _id: subcategory._id,
                                    type: 'subcategory',
                                    industry: parentCategory ? parentCategory.industry._id : null
                                };
                            }).filter(subcategory => subcategory.industry));
                            return res.render("category/deletedimension", { industries: industries, categories: allCategories });
                        });
                });
        });
}

function getProCount(req, res, next) {
    const { id, type } = req.params;
    let query = { is_deleted: false, status: true };

    if (type === 'category') {
        query.category = id;
    } else if (type === 'subcategory') {
        query.subcategory = id;
    }

    BusinessModel.countDocuments(query, function(err, count) {
        if (err) {
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "Error fetching pro count" });
        }
        res.json({ proCount: count });
    });
}

function movePros(req, res, next) {
    const { sourceId, sourceType, destinationId, destinationType } = req.body;

    let updateQuery = {};
    if (sourceType === 'subcategory' && destinationType === 'subcategory') {
        // Get the category of the destination subcategory
        BusinessSubCategoriesModel.findOne({ _id: destinationId }, function(err, subcategory) {
            if (err || !subcategory) {
                return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "Error finding destination subcategory" });
            }
            updateQuery = { subcategory: destinationId, category: subcategory.category };
            updatePros();
        });
    } else if (sourceType === 'category' && destinationType === 'category') {
        updateQuery = { category: destinationId, subcategory: null };
        updatePros();
    } else if (sourceType === 'subcategory' && destinationType === 'category') {
        updateQuery = { category: destinationId, subcategory: null };
        updatePros();
    } else if (sourceType === 'category' && destinationType === 'subcategory') {
        // Get the category of the destination subcategory
        BusinessSubCategoriesModel.findOne({ _id: destinationId }, function(err, subcategory) {
            if (err || !subcategory) {
                return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "Error finding destination subcategory" });
            }
            updateQuery = { category: subcategory.category, subcategory: destinationId };
            updatePros();
        });
    }

    function updatePros() {
        BusinessModel.updateMany({ [sourceType]: sourceId }, { $set: updateQuery }, function(err, result) {
            if (err) {
                return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "Error moving pros" });
            }
            res.json({ status: "success", message: "Pros moved successfully" });
        });
    }
}

exports.Category = {
  listCategorys: listCategorys, //unused // now used for dimension
  createCategory: createCategory, //used now for dimension 
  createSubcategory: createSubcategory, //used now for dimension 
  updateCategory: updateCategory,//unused
  updateCategoryStatus: updateCategoryStatus, //unused
  listCategoryActivity: listCategoryActivity,//unused
  addCategoryActivity: addCategoryActivity,//unused
  searchCategorys: searchCategorys,
  syncCategoryActivities: syncCategoryActivities, //unused
  renderCategorys: renderCategorys, //used
  loadCategorys: loadCategorys, //used function
  addCategoryPage: addCategoryPage, //used function
  addCategory: addCategory, // used for add category 
  editCategoryPage: editCategoryPage,//used
  editCategory: editCategory, //used function
  editCategoryDimension: editCategoryDimension, //used function
  editSubcategoryDimension: editSubcategoryDimension, //used function
   dimensionajax:dimensionajax, //used for dimension 
  editCategoryDimensionPage:editCategoryDimensionPage, // used for dimension edit
  editSubcategoryDimensionPage:editSubcategoryDimensionPage, // used for dimension edit
  deleteDimensionPage:deleteDimensionPage, // used for dimension edit
  deleteDimension: deleteDimension, //used function
  getProCount: getProCount, //used function
  movePros: movePros, //used function
};
