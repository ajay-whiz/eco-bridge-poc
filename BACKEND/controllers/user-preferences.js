const async = require("async");
const _ = require("lodash");
const { UserPreferenceModel } = require('../models/UserPreferences');

function getLocation(req, res, next) {
    UserPreferenceModel.findOne(
        {userId: req.user._id, is_deleted: false},
        {location: 1},
        function(err, result){
            if (err) {
                console.log("Error: Unable to get location preference", err);
                return res
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .json({ status: "error", message: err.message });
            }
            else {
                res.json({
                    status:'success', 
                    location: result && result.location
                });
            }
        }
    );
};

function updateLocation(req, res, next) {
    var { location } = req.body;

    if(! location){
        console.log("Error: Invalid input received for location preference");
        return res.status(HttpStatus.BAD_REQUEST).json({ status: "error", message: "Invalid input received for location preference." });
    }

    UserPreferenceModel.findOneAndUpdate(
        {userId: req.user._id},
        {location: location, is_deleted: false},
        {upsert: true, new: true, runValidators: true},
        function(err, result){
            if (err) {
                console.log("Error: Unable to update location preference", err);
                return res
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .json({ status: "error", message: err.message });
            }
            else {
                res.json({
                    status:'success', 
                    message: 'Locaion preference updated successfully'
                });
            }

        }
    );
};

function deleteLocation(req, res, next) {
    UserPreferenceModel.findOneAndUpdate(
        {userId: req.user._id},
        {location: null},
        {new: true},
        function(err, result){
            if (err) {
                console.log("Error: Unable to delete location preference", err);
                return res
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .json({ status: "error", message: err.message });
            }
            else {
                res.json({
                    status:'success', 
                    message: 'Locaion preference deleted successfully'
                });
            }

        }
    );
    
};
function updatePreference(req, res, next) {
 
 if(!Object.keys(req.body).length){
        UserPreferenceModel.findOne(
            {userId: req.user._id, is_deleted: false},
            {allow_message: 1},
            function(err, result){
                if (err) {
                    console.log("Error: Unable to get user preference", err);
                    return res
                        .status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .json({ status: "error", message: err.message });
                }
                else {
                    var allow_message=true;
                    if(result?.allow_message==false){
                      allow_message=false;
                    }
                    res.json({
                        status:'success', 
                        allow_message: allow_message
                    });
                }
            }
        );
    }else{
    UserPreferenceModel.findOneAndUpdate(
        {userId: req.user._id},
        {allow_message: req.body.allow_message, is_deleted: false},
        {upsert: true, new: true, runValidators: false},
        function(err, result){
            if (err) {
                console.log("Error: Unable to update  preference", err);
                return res
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .json({ status: "error", message: err.message });
            }
            else {
                res.json({
                    status:'success', 
                    message: 'User preference updated successfully'
                });
            }

        }
    );
    }
};
module.exports = {
    getLocation: getLocation,
    updateLocation: updateLocation,
	deleteLocation: deleteLocation,
    updatePreference:updatePreference,
}