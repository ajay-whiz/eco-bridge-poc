const async = require("async");
var formidable = require("formidable");
const commonConfig = require("../config/common");
const { FeedbackModel } = require("../models/Feedback.js");
const { Gallery } = require("../models/Gallery.js");
const fs = require("fs");

var dummyFeedback = {
  status: 1,
  prem: false,
  name: "Simulated Gallery Feedback",
  clks: 50,
  views: 200,
  contents: [],
  st_dt: new Date().toISOString(),
  end_dt: new Date(),
};
function listFeedbacks(req, res, next) {
  if (["all", "active"].indexOf(req.params.fltr) == -1) {
    return res
      .status(HttpStatus.BAD_REQUEST)
      .json({ status: "error", message: "Bad request" });
  }
  var condition = {},
    statsProject = "-cmpn",
    activeOnly = req.params.fltr && req.params.fltr == "active" ? true : false;
  if (activeOnly) {
    // condition.status = 1;
    condition["$or"] = [
      { status: 1 },
      { st_dt: { $lte: new Date() }, end_dt: { $gt: new Date() } },
    ];
    statsProject += " -_id -cmp_on -last_act -actvts";
  }
  async.waterfall(
    [
      function (cb) {
        FeedbackModel.find(condition)
          .populate({ path: "stats", select: statsProject })
          .populate({ path: "contents.content", select: "title link picture" })
          .lean()
          .exec(function (err, results) {
            if (err) {
              return res
                .status(HttpStatus.NO_CONTENT)
                .json({ status: "error", message: "No Feedback found" });
            }
            cb(null, results);
          });
      },
      function (Feedbacks, cb) {
        if (activeOnly && (!Feedbacks || Feedbacks.length < 5)) {
          Gallery.find(
            { is_deleted: false },
            { image_id: 1, title: 1, picture: 1 }
          )
            .limit(20)
            .sort({ seq: -1 })
            .populate({ path: "image_id", select: "title picture" })
            .exec(function (err, galleries) {
              if (err) {
                return res
                  .status(HttpStatus.NO_CONTENT)
                  .json({ status: "error", message: "No Feedback found" });
              }
              cb(null, Feedbacks, galleries);
            });
        } else {
          cb(null, Feedbacks, null);
        }
      },
      function (Feedbacks, galleries, cb) {
        if (galleries && galleries.length) {
          var simulatedFeedbacks = [],
            uniq = [];
          var end_dt = new Date().setDate(new Date().getDate() + 1);
          async.eachSeries(
            galleries,
            function (gallery, nextGal) {
              if (
                gallery &&
                gallery._id &&
                gallery.image_id &&
                uniq.indexOf(gallery._id) == -1
              ) {
                var contents = [];
                contents.push({
                  content: gallery.image_id,
                  url: "/image-gallery/" + gallery.image_id._id,
                });
                var endDate = new Date(end_dt).toISOString();
                var cmp = Object.assign({}, dummyFeedback, {
                  _id: gallery._id,
                  contents: contents,
                  end_dt: endDate,
                });
                simulatedFeedbacks.push(cmp);
                uniq.push(gallery._id);
              }
              nextGal();
            },
            function (err) {
              cb(null, Feedbacks, simulatedFeedbacks);
            }
          );
        } else cb(null, Feedbacks, null);
      },
    ],
    function (err, data, simulated) {
      res.json({
        status: "success",
        data,
        simulated,
        paths: {
          picture_url: process.env.IMAGE_URL,
          picture_thumb_url: process.env.AWS_IMAGE_URL_375,
          picture_1500_url: process.env.AWS_IMAGE_URL_1500,
          picture_458_url: process.env.AWS_IMAGE_URL_458,
          picture_800_url: process.env.AWS_IMAGE_URL_800,
        },
      });
    }
  );
}

function addFeedbackProcess(req, res, reqData) {
  
  async.waterfall(
    [
      function (cb) {
        if (reqData && reqData.images.length >0) {
        reqData.images = reqData.images.map(function (file) {
          const originalFilename = file.originalFilename;
          const filepath = file.filepath; // Temporary filepath
          const ext = path.extname(originalFilename);

          const destinationDir = path.join(__dirname, "../uploads");

          if (!fs.existsSync(destinationDir)) {
            fs.mkdirSync(destinationDir, { recursive: true });
          }

          const destinationPath = path.join(
            destinationDir,
            file.newFilename + ext
          );

          try {
            // Read the file data synchronously
            const rawData = fs.readFileSync(filepath);

            // Write the file data synchronously to the destination path
            fs.writeFileSync(destinationPath, rawData);

            console.log(
              `File "${originalFilename}" saved successfully to "${destinationPath}"`
            );
          } catch (err) {
            console.error(`Error saving file "${originalFilename}"`, err);
            // Handle error appropriately
          }

          return file.newFilename + ext;
        });
      }

        var Feedback = new FeedbackModel(reqData);
        Feedback.save(function (err, cmpn) {
          if (err) {
            return cb("Error while creating Feedback");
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

function createFeedback(req, res, next) {
  var reqData = req.body,
    userId = "5ec29f77c94c832836b2e132"; //req.user._id;
  addFeedbackProcess(req, res, reqData);
}

function addFeedback(req, res, next) {
  const userId = req.user ? req.user._id : "5ec29f77c94c832836b2e132"; // Store user ID before form parsing
  var form = new formidable.IncomingForm();
  const datafiles = [];
  form.on("file", function (field, file) {
    datafiles.push(file);
  });
  form.parse(req, function (err, fields, files) {
    addFeedbackProcess(req, res, {
      user_id:userId,
      category: fields.category,
      page_url: fields.page_url,
      description: fields.description,
      images: datafiles,
    });
  });
}

function updateFeedback(req, res, next) {
  var reqData = req.body,
    FeedbackId = req.params.id;

  if (reqData.contents && reqData.contents.length) {
    reqData.contents = reqData.contents.map(function (c) {
      c.url = "/image-gallery/" + c.content;
      return c;
    });
  }

  FeedbackModel.findOneAndUpdate(
    { _id: FeedbackId },
    reqData,
    { new: true },
    function (err, cmpn) {
      if (err) {
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: "Error while updating Feedback" });
      }
      res.json({ status: "success", data: cmpn });
    }
  );
}

function updateFeedbackProcess(req, res, reqData) {
  var FeedbackId = req.params.id;

  FeedbackModel.findOneAndUpdate(
    { _id: FeedbackId },
    reqData,
    { new: false },
    function (err, cmpn) {
      if (err) {
        return res
          .status(HttpStatus.UNPROCESSABLE_ENTITY)
          .json({ status: "error", message: "Error while updating Feedback" });
      }
      res.json({ status: "success", data: cmpn });
    }
  );
}

function editFeedback(req, res, next) {
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    updateFeedbackProcess(req, res, {
      status: fields.status,
      zira_url: fields.zira_url,
      description: fields.description,
      category: fields.category,
      priority: fields.priority,
    });
  });
}

function updateFeedbackStatus(req, res, next) {
  var FeedbackId = req.params.id,
    { status } = req.body;
  async.waterfall(
    [
      function (cb) {
        // Get Feedback details and check for active Feedback
        FeedbackModel.findOne(
          { _id: FeedbackId, status: { $in: [0, 1, 2, 3] } },
          { name: 1, status: 1 },
          function (err, Feedback) {
            if (err) {
              return cb("Error: While fetching Feedback activity details");
            }
            cb(null, Feedback);
          }
        );
      },
      function (Feedback, cb) {
        if (Feedback.status == status) {
          return cb(
            "Feedback is already in" +
              (status == 1 ? "Live" : "Pause") +
              " status"
          );
        }
        FeedbackModel.findOneAndUpdate(
          { _id: FeedbackId },
          { status: status },
          { new: true },
          function (err, cmpn) {
            if (err) {
              return cb("Error while updating Feedback status");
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

function listFeedbackActivity(req, res, next) {
  var condition = {},
    statsProject = "-cmpn";
  if (req.params.fltr && req.params.fltr == "active") {
    condition.status = 1;
    statsProject += " -_id -cmp_on -last_act -actvts";
  }
  FeedbackModel.find(condition)
    .populate({ path: stats, select: statsProject })
    .lean()
    .exec(function (err, results) {
      if (err) {
        return res
          .status(HttpStatus.NO_CONTENT)
          .json({ status: "error", message: "No Feedback found" });
      }
      res.json({ status: "success", data: results });
    });
  var FeedbackId = req.params.id;
  async.waterfall(
    [
      function (cb) {
        // Get Feedback details and check for active Feedback
        FeedbackModel.findOne(
          { _id: FeedbackId, status: { $in: [0, 1, 2, 3] } },
          { name: 1, status: 1 },
          function (err, Feedback) {
            if (err) {
              return cb("Error: While fetching Feedback activity details");
            }
            cb(null, Feedback);
          }
        );
      },
      function (Feedback, cb) {
        FeedbackStatsModel.findOne(
          { cmpn: FeedbackId },
          { _id: 0, cmpn: 0 },
          function (err, stats) {
            if (err) {
              return cb("Error while fetching Feedback activity stats");
            }
            if (Feedback && stats) {
              return cb(null, Object.assign({}, Feedback, stats));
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

function addFeedbackActivity(req, res, next) {
  var reqData = req.body,
    FeedbackId = req.params.id,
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
        // Get Feedback details and check for active Feedback
        FeedbackModel.findOne(
          { _id: FeedbackId, status: { $in: [0, 1, 2, 3] } },
          function (err, Feedback) {
            if (err) {
              return cb("Error: While fetching active Feedback details");
            }
            if (!Feedback || Feedback.status !== 1) {
              return cb("This Feedback is not active.");
            }
            cb();
          }
        );
      },
      function (cb) {
        FeedbackStatsModel.findOneAndUpdate(
          { cmpn: FeedbackId },
          update,
          { new: true },
          function (err, cmpn) {
            if (err) {
              return cb("Error while updating Feedback activity");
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

function searchFeedbacks(req, res, next) {}

function syncFeedbackActivities(req, res, next) {
  var reqData = req.body;
  var activityData = reqData.data;
  async.eachSeries(
    activityData,
    function (FeedbackActivity, nextFeedback) {
      var FeedbackId = FeedbackActivity.Feedback_id;
      async.waterfall(
        [
          function (cb) {
            FeedbackModel.findOne({ _id: FeedbackId }, function (err, cmpn) {
              if (err) {
                console.log(
                  "Error: while fetching Feedback for Feedback activity check",
                  err
                );
                return cb("Couldn't fetch Feedback for activity update.");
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
                new Date(FeedbackActivity.updated_at * 1000) &&
              (FeedbackActivity.click || FeedbackActivity.impression)
            ) {
              if (FeedbackActivity.impression) {
                var viewsData = FeedbackActivity.impression_data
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
              if (FeedbackActivity.click) {
                var viewsData = FeedbackActivity.click_data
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
                FeedbackStatsModel.update(
                  { cmpn: FeedbackId },
                  update,
                  { new: true },
                  function (err, FeedbackStats) {
                    if (err) {
                      console.log(
                        "Error: while updating Feedback for Feedback activity",
                        err
                      );
                      return cb(
                        "Couldn't update Feedback for activity updates."
                      );
                    }
                    cb(null, FeedbackStats);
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
          nextFeedback();
        }
      );
    },
    function (err) {
      res.json({ status: "success", message: "Activity updated successfully" });
    }
  );
}

function renderFeedbacks(req, res, next) {
  return res.render("feedbacks/index");
}

function addFeedbackPage(req, res, next) {
  return res.render("feedbacks/add");
}

function editFeedbackPage(req, res, next) {
  var FeedbackId = req.params.id;
  FeedbackModel.findOne({ _id: FeedbackId }, function (err, data) {
    if (err) {
      return res
        .status(HttpStatus.NOT_FOUND)
        .json({ status: "error", message: "Something went wrong." });
    }
    return res.render("feedbacks/edit", { data: data });
  });
}

function loadFeedbacks(req, res, next) {
  var reqData = req.query;
  var searchString = reqData.search.value;
  var columnNo =
    reqData.order[0] != undefined ? parseInt(reqData.order[0].column) : "";
  var sortOrder = reqData.order[0].dir == "desc" ? -1 : 1;

  switch (columnNo) {
    case 1:
      var sortCond = { $sort: { category: sortOrder } };
      break;
    case 5:
      var sortCond = { $sort: { status: sortOrder } };
      break;
    case 6:
      var sortCond = { $sort: { updated: sortOrder } };
      break;
    case 4:
      var sortCond = { $sort: { views: sortOrder } };
      break;
    default:
      var sortCond = { $sort: { created: sortOrder } };
      break;
  }

  var project = {
    $project: {
      category: 1,
      status: 1,
      page_url: 1,
      description: 1,
      created: 1,
      updated: 1,
      images: 1,
      zira_url: 1,
      priority:1,
      userInfo: "$userInfo"
    },
  };

  var matchConditions={};
 

  if (searchString != undefined && searchString != "") {
    searchString = searchString.replace("+", "");
    searchString = searchString.replace(/[()]/g, "");
    
    // matchCond = {
    //   $match: {
    //     category: 
    //   },
    // };
    matchConditions['category']=new RegExp(searchString.trim(), "i");
  }
 
 
  if (reqData && typeof reqData.statusType !== 'undefined' && reqData.statusType !== 'undefined' && reqData.statusType !== undefined)  
  {
    if(reqData.statusType!='all')
    {
      matchConditions['status']=reqData.statusType;
    }
    
  }
  else
  {
    matchConditions['status'] = { $ne: "Closed" };
  }

  if (reqData && typeof reqData.userType !== 'undefined' && reqData.userType !== 'undefined' && reqData.userType !== undefined && reqData.userType !='all') {
    matchConditions["userInfo.role"] = new RegExp(reqData.userType.trim(), "i");
  }

  var matchCond = {
    $match: matchConditions,
  };

   
  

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
        FeedbackModel.aggregate([matchCond, project, sortCond ])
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
      function (totalFeedbacks, callback) {
        FeedbackModel.aggregate([
          {
            $lookup: {
              from: "users",
              localField: "user_id",
              foreignField: "_id",
              as: "userInfo",
            },
          },
          { $unwind: { path: "$userInfo", preserveNullAndEmptyArrays: true } },
          matchCond,
          project,
          sortCond,
          { $skip: skip },
          { $limit: limit },
        ])
          .cursor({})
          .exec()
          .on("data", (Feedback) => {
            if (typeof Feedback != "undefined" && Feedback) {
              var value = Feedback;
               if (req.session.user.role == "access") {
                var actionHtml =
                  '<div class="dropdown"><button class="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> Action </button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton"><a href="/feedback/edit/' +
                  value._id +
                  '" class="dropdown-item" data-bs-toggle="tooltip" title="Edit" data-id="' +
                  value._id +
                  '"  ><i class="ti-pencil"></i> Edit</a></div></div>';
              } else {
                var actionHtml =
                  '<div class="dropdown"><button class="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> Action </button><div class="dropdown-menu" aria-labelledby="dropdownMenuButton"></div></div>';
              }

               var actionHtml =
              '<a href="/feedback/edit/' +
              value._id +
              '" class="dropdown-item" data-bs-toggle="tooltip" title="Edit" data-id="' +
              value._id +
              '"  ><i class="ti-pencil"></i></a> ';
              var objectData = {
                 category:
                  "<div class='text-left'>" + `${value.category}` + "</div>",
                page_url: value.page_url,
              userType: "<div class='text-left tags_td'>" + `${value.userInfo.role.replace('_','-')}` + "</div>",
                description: "<div class='text-left tags_td'>" + `${value.description}` + "</div>",
                images:
                  '<img src="' +process.env.IMAGE_THUMB_URL+
                  value.images[0] +
                  '" alt="preview" class="thumbnail" style="max-width: ' +
                  50 +
                  "px; max-height: " +
                  50 +
                  'px">',
                status:
                  "<div class='text-left'>" + `${value.status}` + "</div>",
                  priority:
                  "<div class='text-left'>" + `${value.priority}` + "</div>",
                zira_url: "<div class='text-left'>" + `${value.zira_url}` + "</div>",
                updated:
                  "<div class='text-center'><span style='white-space: pre;'>" +
                   FUNC.date_formate_new(moment(value.created).tz('America/Los_Angeles')) +
                  "</span></div>",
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

function downloadFeedbackReport(req, res, next) {
  var FeedbackId = req.params.id,
    condition = { cmpn: mongoose.Types.ObjectId(FeedbackId) };
  var reportData = [];
  reportData.push([
    "Feedback Name",
    "Start Date",
    "End Date",
    "Target Clicks",
    "Target Views",
    "Started On",
    "Completed On",
    "Activity Type",
    "Image",
    "User",
    "Time",
  ]);

  FeedbackStatsModel.aggregate([
    { $match: condition },
    {
      $project: {
        cmpn: 1,
        clks: 1,
        views: 1,
        strt_on: 1,
        cmp_on: 1,
        last_act: 1,
        actvts: 1,
      },
    },
    {
      $lookup: {
        from: "Feedbacks",
        localField: "cmpn",
        foreignField: "_id",
        as: "Feedback",
      },
    },
    { $unwind: "$Feedback" },
    { $unwind: "$actvts" },
    {
      $lookup: {
        from: "images",
        localField: "actvts.image",
        foreignField: "_id",
        as: "actvts.image",
      },
    },
    { $unwind: "$actvts.image" },
    {
      $lookup: {
        from: "users",
        localField: "actvts.user",
        foreignField: "_id",
        as: "actvts.user",
      },
    },
    { $unwind: "$actvts.user" },
  ]).exec(function (err, stats) {
    if (err || !stats.length) {
      return res.json({
        status: "error",
        message: "Couldn't get Feedback activity details.",
      });
    }
    async.eachSeries(
      stats,
      function (record, nextRecord) {
        if (record && record.Feedback) {
          reportData.push([
            record.Feedback.name,
            record.Feedback.st_dt,
            record.Feedback.end_dt,
            record.Feedback.clks,
            record.Feedback.views,
            record.strt_on,
            record.cmp_on,
            record.actvts.act,
            record.actvts.image && record.actvts.image.title
              ? record.actvts.image.title
              : "",
            record.actvts.user && record.actvts.user.first_name
              ? record.actvts.user.first_name +
                " " +
                record.actvts.user.last_name
              : "",
            record.actvts.vst_on,
          ]);
        }
        nextRecord();
      },
      function (err) {
        if (err) {
          return res.json({ status: "error", message: err });
        } else {
          var fileName = "Feedback_report_" + new Date().getTime() + ".csv";
          csv
            .writeToStream(
              fs.createWriteStream(process.env.DOWNLOADS + fileName),
              reportData,
              { headers: true }
            )
            .on("finish", function () {
              var file = process.env.DOWNLOADS + fileName;
              res.download(file);
            });
        }
      }
    );
  });
}

exports.Feedback = {
  listFeedbacks: listFeedbacks,
  createFeedback: createFeedback,
  updateFeedback: updateFeedback,
  updateFeedbackStatus: updateFeedbackStatus,
  listFeedbackActivity: listFeedbackActivity,
  addFeedbackActivity: addFeedbackActivity,
  searchFeedbacks: searchFeedbacks,
  syncFeedbackActivities: syncFeedbackActivities,
  renderFeedbacks: renderFeedbacks,
  loadFeedbacks: loadFeedbacks,
  addFeedbackPage: addFeedbackPage,
  addFeedback: addFeedback,
  editFeedbackPage: editFeedbackPage,
  editFeedback: editFeedback,
  downloadFeedbackReport: downloadFeedbackReport,
};
