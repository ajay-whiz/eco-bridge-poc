/**
 * Theme: Ubold Admin Template
 * Author: Coderthemes
 * Component: Datatable
 * 
 */
var handleDataTableButtons = function() {
        "use strict";
        0 !== $("#datatable-buttons").length && $("#datatable-buttons").DataTable({
            "initComplete": function(settings, json) {
                $("body").loading('stop')
                // alert('DataTables has finished its initialisation.');
            },
            dom: "Bfrtip",
            buttons: [{
                extend: "copy",
                className: "btn-sm"
            }, {
                extend: "csv",
                className: "btn-sm"
            }, {
                extend: "excel",
                className: "btn-sm"
            }, {
                extend: "pdf",
                className: "btn-sm"
            }, {
                extend: "print",
                className: "btn-sm"
            }],

            responsive: !0
        })
    },
    handleDataTableButtons2 = function() {
        "use strict";
        0 !== $("#datatable-buttons_2").length && $("#datatable-buttons_2").DataTable({
            "initComplete": function(settings, json) {
                $("body").loading('stop')
                // alert('DataTables has finished its initialisation.');
            },
            "processing": true,
            "serverSide": true,
            "ajax": {
                "url":"/users/usersajax",
                "data": function ( d ) {
                    d.cluster =  $("#cluster").val();
                    d.industry =  $("#industry").val();
                    d.state =  $("#state").val();
                    d.branchName =  $("#branchName").val();
                    d.startdate =  $("#start").val();
                    d.enddate =  $("#end").val();
                }
            },
            dom: "Bfrtip",
            buttons: [{
                extend: "copy",
                className: "btn-sm"
            }, {
                extend: "csv",
                className: "btn-sm"
            }, {
                extend: "excel",
                className: "btn-sm"
            }, {
                extend: "pdf",
                className: "btn-sm"
            }, {
                extend: "print",
                className: "btn-sm"
            }],

            responsive: !0
        })
    },
    TableManageButtons = function() {
        "use strict";
        return {
            init: function() {
                handleDataTableButtons();
                handleDataTableButtons2();
            }
        }
    }();