var express = require("express");
var router = express.Router();
const { Category } = require("../controllers/category");
const { BusinessSubCategoriesModel } = require("../models/Business.js");

const {
  BusinessCategoriesModel: CategoryModel,
} = require("../models/Business.js");
const multer = require("multer");
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + Date.now() + ext); // Appending current timestamp and extension
  },
});
const upload = multer({ storage: storage });

//List all routes of Feedbacks
router.get("/", FUNC.Auth, Category.renderCategorys);
router.get("/add", FUNC.Auth, Category.addCategoryPage);
router.post("/add", Category.addCategory); //used for categoyr add bt form is hidden 
router.get("/edit/:id", FUNC.Auth, Category.editCategoryPage);
router.get("/dimension/edit/:id", FUNC.Auth, Category.editCategoryDimensionPage);
router.get("/dimension/delete", FUNC.Auth, Category.deleteDimensionPage);
router.get("/dimension/editsubcat/:id", FUNC.Auth, Category.editSubcategoryDimensionPage);
router.put("/edit/sequenceupdate", FUNC.Auth, function (req, res, next) {
  if (req.session.user.role == "access") {
    console.log(req.body);
    if (req.body?.seqs?.length > 0) {
      const updates = req.body.seqs.map((item) => {
        return {
          updateOne: {
            filter: { _id: item._id }, // Filter to find the document by its _id
            update: { seq_no: item.seq_no }, // Update the seq_no field
          },
        };
      });
      console.log("updates: ", updates);
      CategoryModel.bulkWrite(updates, function (err, data) {
        if (err) {
          return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Something went Wrong.",
          });
        } else {
          return res.status(HttpStatus.OK).send({
            status: true,
            message: "Sequence updated succesfully.",
          });
        }
      });
    } else {
      return res.status(HttpStatus.BAD_REQUEST).send({
        error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
        reply: "Data not provided",
      });
    }
  } else {
    return res.status(HttpStatus.UNAUTHORIZED).send({
      error: HttpStatus.getStatusText(HttpStatus.UNAUTHORIZED),
      reply: "You don't have necessary permission.",
    });
  }
});
router.put("/edit/:id", FUNC.Auth, Category.editCategory);
router.put("/edit/:id/status", FUNC.Auth, function (req, res, next) {
  if (req.session.user.role == "access") {
    const id = req.params.id;
    const { display_on_find_pro, visible_to_users } = req.body;
    if (display_on_find_pro != undefined && display_on_find_pro != null) {
      CategoryModel.updateOne(
        { _id: id },
        { $set: { display_on_find_pro } },
        function (err, data) {
          console.log("data: ", data);
          if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
              error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
              reply: "Something went Wrong.",
            });
          } else {
            return res.status(HttpStatus.OK).send({
              status: "success",
              messages: "Status updated succesfully.",
            });
          }
        }
      );
    } else if (
      visible_to_users != undefined &&
      visible_to_users != null
    ) {
      CategoryModel.updateOne(
        { _id: id },
        { $set: { visible_to_users } },
        function (err, data) {
          console.log("data: ", data);
          if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
              error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
              reply: "Something went Wrong.",
            });
          } else {
            return res.status(HttpStatus.OK).send({
              status: "success",
              messages: "Status updated succesfully.",
            });
          }
        }
      );
    } else {
      return res.status(HttpStatus.BAD_REQUEST).json({
        status: "error",
        messages: "Data not provided",
        error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
      });
    }
  } else {
    return res.status(HttpStatus.UNAUTHORIZED).json({
      status: "error",
      error: HttpStatus.getStatusText(HttpStatus.UNAUTHORIZED),
      messages: "You don't have necessary permission.",
    });
  }
});

router.get("/ajax", FUNC.Auth, Category.loadCategorys);
router.post("/ajax", FUNC.Auth, Category.loadCategorys);
router.put("/ajax", FUNC.Auth, Category.loadCategorys);

router.get("/delete/:id", FUNC.Auth, function (req, res, next) {
  if (req.session.user.role == "access") {
    CategoryModel.findOne({ _id: req.params.id }, function (err, category) {
      if (category) {
        CategoryModel.deleteOne({ _id: req.params.id }, function (err, data) {
          if (err) {
            return res.status(HttpStatus.BAD_REQUEST).send({
              error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
              reply: "Something went Wrong.",
            });
          } else {
            const { id, status } = req.query;
            return res.redirect(`/category?id=${id}&status=${status}`);
          }
        });
      } else {
        return res.status(HttpStatus.BAD_REQUEST).send({
          error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
          reply: "Something went Wrong.",
        });
      }
    });
  } else {
    req.flash("error", "Invalid Access");
    return res.redirect("/category");
  }
});

router.get("/deleteAll", FUNC.Auth, (req, res, next) => {
  let list = req.query.list.split(",");
  let length = list.length;
  console.log("length: ", length);
  list.forEach((id, i) => {
    if (req.session.user.role == "access") {
      CategoryModel.findOne({ _id: id }, function (err, category) {
        if (category) {
          CategoryModel.deleteOne(
            {
              _id: id,
            },
            function (err, data) {
              if (err) {
                return res.status(HttpStatus.BAD_REQUEST).send({
                  error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
                  reply: "Something went Wrong.",
                });
              } else {
                if (length - 1 == i) {
                  return res.redirect("/category");
                }
              }
            }
          );
        } else {
          return res.status(HttpStatus.BAD_REQUEST).send({
            error: HttpStatus.getStatusText(HttpStatus.BAD_REQUEST),
            reply: "Something went Wrong.",
          });
        }
      });
    } else {
      req.flash("error", "Invalid Access");
      return res.redirect("/category");
    }
  });
});
router.put("/dimension/edit/:id", FUNC.Auth, Category.editCategoryDimension);
router.put("/dimension/delete", FUNC.Auth, Category.deleteDimension);
router.put("/dimension/editsubcat/:id", FUNC.Auth, Category.editSubcategoryDimension);
router.get("/procount/:id/:type", FUNC.Auth, Category.getProCount);
router.post("/movepros", FUNC.Auth, Category.movePros);
//below are unused function
router.get(
  "/dimension",FUNC.Auth, Category.listCategorys
);
router.all(
  "/dimensionajax",FUNC.Auth, Category.dimensionajax
);
router.post(
  "/addnew",
  /*passport.authenticate('jwt', {session: false}),*/ Category.createCategory
); // used for dynaic category in dimension manager now. 
router.post(
  "/addsubcat",
  /*passport.authenticate('jwt', {session: false}),*/ Category.createSubcategory
); // used for dynaic category in dimension manager now. 
router.put(
  "/:id/status",
  /*passport.authenticate('jwt', {session: false}),*/ Category.updateCategoryStatus
);
router.get(
  "/:id/activity",
  /*passport.authenticate('jwt', {session: false}),*/ Category.listCategoryActivity
);
router.post(
  "/:id/activity",
  /*passport.authenticate('jwt', {session: false}),*/ Category.addCategoryActivity
);
router.put(
  "/activities",
  /*passport.authenticate('jwt', {session: false}),*/ Category.syncCategoryActivities
);
router.put(
  "/:id",
  /*passport.authenticate('jwt', {session: false}),*/ Category.updateCategory
);

router.post("/delete", FUNC.Auth, function (req, res, next) {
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
});

module.exports = router;
