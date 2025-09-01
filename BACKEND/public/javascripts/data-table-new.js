var userListtable = $("#datatable-users-list").DataTable({
  "stateSave": true,
  "colReorder": true,
  "searching": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 8]
  }],
  "iDisplayLength": 30,
  "bLengthChange": false,
  "ordering": true,
  'aaSorting': [[2, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-bs-toggle="tooltip"]').tooltip();

  },
  // images in modal box 
  "fnDrawCallback": function () {
    $('.image-popup').magnificPopup({
      type: 'image',
      closeOnContentClick: true,
      mainClass: 'mfp-fade',
      gallery: {
        enabled: false,
        navigateByImgClick: true,
        preload: [0, 1] // Will preload 0 - before current, and 1 after the current image
      }
    });
  },
  "columns": [
    //{ "data": 'picture_url', "width": "10%" },
    { "data": 'check_box' },
    { "data": 'last_name' },
    { "data": 'first_name' },
    { "data": 'UID' },
    { "data": 'role' },
    { "data": 'news_letter_opt_in' },
    { "data": 'email' },

    { "data": 'contact_number' },
    //{ "data": 'role', "width": "6%" },
    { "data": 'created_date' },
    //{ "data": 'status', "width": "7%" },

  ],
  "processing": true,
  "serverSide": true,
  "responsive": true,

  "ajax": {
    "url": "/user/usersajax",
    "type": "GET",
    "data": function (d) {
      // Add additional parameters to the request data
      d.role = $('#role').val();  // Get value from a search input field
      // Any other custom parameters you need can be added here
    },
    complete: function (response) {
      window.scroll(0, 0);
      checkDisableButton();
    },
    error: function (jqXHR, textStatus, errorThrown) {
      clearCookieData();
      location.reload();
    }
  }

});

var table = $("#datatable-industry-list").DataTable({
  "stateSave": false,
  "colReorder": true,
  "ordering": true,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 5]
  }],
  "iDisplayLength": 30,
  "bLengthChange": false,
  'aaSorting': [[5, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-bs-toggle="tooltip"]').tooltip();

  },
  "columns": [
    { "data": 'serial_no' },
    { "data": 'name' },
    { "data": 'status' },
    { "data": 'categories' },
    { "data": 'created_date' },
   // { "data": 'updated_date' },
    { "data": 'action' }
  ],
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": "/pros/pro-industry",
    complete: function (response) {
      window.scroll(0, 0);
    },
    error: function (jqXHR, textStatus, errorThrown) {
      clearCookieData();
      location.reload();
    }
  }


});
function clearCookieData() {
  localStorage.clear();
  sessionStorage.clear();
  var cookies = document.cookie.split(";");

  for (var i = 0; i < cookies.length; i++) {
      var cookie = cookies[i];
      var eqPos = cookie.indexOf("=");
      var name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
      document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT";
  }
  
  // var cookies = document.cookie;
  // if(cookies) {
  //   for (var i = 0; i < cookies.split(";").length; ++i)
  //   {
  //       var myCookie = cookies[i];
  //       var pos = myCookie.indexOf("=");
  //       var name = pos > -1 ? myCookie.substr(0, pos) : myCookie;
  //       document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT";
  //   }
  // }
}
var table = $("#datatable-pros-list").DataTable({
  "stateSave": true,
  "colReorder": true,
  "ordering":true,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0,11,13,14,15,16,18]
  }],
  sScrollY:       $(window).height() * 60 / 100,
  scrollX:        true,
  scrollCollapse: true,
  "autoWidth": false,
  "columns": [
    { "width": "10px", "targets": 0 },  
    { "width": "180px", "targets": 1 },
    { "width": "80px", "targets": 2 },
    { "width": "90px", "targets": 3 },
    { "width": "90px", "targets": 4 },
    { "width": "90px", "targets": 5 },
    { "width": "90px", "targets": 6 },
    { "width": "90px", "targets": 7 },
    { "width": "90px", "targets": 8 },
    { "width": "90px", "targets": 9 },
    { "width": "90px", "targets": 10 },
    { "width": "90px", "targets": 11 },
    { "width": "90px", "targets": 12 },
    { "width": "80px", "targets": 13 },
    { "width": "80px", "targets": 14 },
    { "width": "80px", "targets": 15 },
    { "width": "80px", "targets": 16 },
    { "width": "80px", "targets": 17 },
    { "width": "80px", "targets": 18 },
    { "width": "80px", "targets": 19 },
    { "width": "80px", "targets": 20 },
    { "width": "80px", "targets": 21 },
    { "width": "80px", "targets": 22 },
    { "width": "80px", "targets": 23 },
    { "width": "80px", "targets": 24 },
    { "width": "80px", "targets": 25 },
    { "width": "80px", "targets": 26 },
    { "width": "80px", "targets": 27 },
    { "width": "80px", "targets": 28 },
    { "width": "80px", "targets": 29 },
    { "width": "80px", "targets": 30 },
    { "width": "80px", "targets": 31 },
    { "width": "80px", "targets": 32 },
    
  ], 
  "iDisplayLength": 30,
  "bLengthChange" : false,
  "searching": false,
  'aaSorting': [[3, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-bs-toggle="tooltip"]').tooltip();    
    
  },
  // images in modal box 
  "fnDrawCallback": function () {
    $('.image-popup').magnificPopup({
      type: 'image',
      closeOnContentClick: true,
      mainClass: 'mfp-fade',
      gallery: {
          enabled: false,
          navigateByImgClick: true,
          preload: [0, 1] // Will preload 0 - before current, and 1 after the current image
      }
    });
  },
  "columns": [
      
    { "data": 'check_box'},
    { "data": 'business_name'},
    { "data": 'UID'},
    { "data": 'state_license'},
    { "data": 'subscription_plan'},
    { "data": 'office_type'},
    { "data": 'industry'},
    { "data": 'category'},
    { "data": 'subcategory'},
    { "data": 'alert_flag'},
    { "data": 'alert_trigger'},
    { "data": 'customer_support_notes'},
    { "data": 'newsletter'},
    { "data": 'zips'},
   { "data": 'extended_market'},
    { "data": 'payments'},
    { "data": 'payment_history'},
    
    { "data": 'member_since'},
    { "data": 'website'},
    { "data": 'first_name'},
    { "data": 'last_name'},
     { "data": 'emp_title'},
    { "data": 'contact_number'},
    { "data": 'email'},
    { "data": 'address'},
    { "data": 'city'},
    { "data": 'state'},
    { "data": 'zip'},
    { "data": 'country'},
    
    
  ],
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": "/user/prosajax",
    complete: function (response) {
      window.scroll(0,0);
      checkDisableButton();


      $(document).on('change', '.alert-status', function() {
        let selectedValue = $(this).val(); // Get selected value
        let recordId = $(this).data('id'); // Get record ID
        if (selectedValue=='true') {
          this.classList.add("text-danger");
        } else {
          this.classList.remove("text-danger");
        }
            
        $.ajax({
            url: '/user/update-alert-status', // Update with your API route
            type: 'POST',
            data: { id: recordId, alertStatus: selectedValue },
            success: function(response) {
                console.log("Updated Successfully!", response);
            },
            error: function(xhr, status, error) {
                console.error("Update Failed!", error);
            }
        });
    });


    },
    error: function (jqXHR, textStatus, errorThrown) {
      clearCookieData();
      location.reload();
    }
  }

});  






function updateDataTableSelectAllCtrl(table) {
  var $table = table.table().node();
  var $chkbox_all = $('tbody input[type="checkbox"]', $table);
  var $chkbox_checked = $('tbody input[type="checkbox"]:checked', $table);
  var chkbox_select_all = $('thead input[name="checkAll"]', $table).get(0);

  // If none of the checkboxes are checked
  if ($chkbox_checked.length === 0) {
    chkbox_select_all.checked = false;
    if ('indeterminate' in chkbox_select_all) {
      chkbox_select_all.indeterminate = false;
    }

    // If all of the checkboxes are checked
  } else if ($chkbox_checked.length === $chkbox_all.length) {
    chkbox_select_all.checked = true;
    if ('indeterminate' in chkbox_select_all) {
      chkbox_select_all.indeterminate = false;
    }

    // If some of the checkboxes are checked
  } else {
    chkbox_select_all.checked = true;
    if ('indeterminate' in chkbox_select_all) {
      chkbox_select_all.indeterminate = true;
    }
  }
}

var rows_selected = [];
if (localStorage.getItem('rows_selected')) {
  rows_selected = JSON.parse(localStorage.getItem('rows_selected'));
} else {
  localStorage.setItem('rows_selected', JSON.stringify(rows_selected));
}
var rows_selected = [];
if (localStorage.getItem('rows_selected')) {
  rows_selected = JSON.parse(localStorage.getItem('rows_selected'));
} else {
  localStorage.setItem('rows_selected', JSON.stringify(rows_selected));
}
var calcDataTableHeight = function () {
  return $(window).height() * 50 / 100;
};
var tableImgs = $("#datatable-images-list").DataTable({
  //dom: "<'row'<'col-sm-7 selected_img_count'i><'col-sm-5'p>>" + 
  //"<'row'<'col-sm-12'tr>>",
  "iDisplayLength": 31,
  "bStateSave": true,
  "fnStateSave": function (oSettings, oData) {
    localStorage.setItem('offersDataTables_image', JSON.stringify(oData));
  },
  "fnStateLoad": function (oSettings) {
    return JSON.parse(localStorage.getItem('offersDataTables_image'));
  },
  sScrollY: calcDataTableHeight(),
  scrollX: true,
  scrollCollapse: true,

  // "stateSave": false,
  autoWidth: true,
  fixedColumns: {
    leftColumns: 4
  },
  "columns": [
    { "width": "10px", "targets": 0 },
    { "width": "20px", "targets": 1 },
    { "width": "20px", "targets": 2 },
    { "width": "20px", "targets": 3 },
    { "width": "20px", "targets": 4 },
    { "width": "20px", "targets": 5 },
    { "width": "20px", "targets": 6 },
    { "width": "50px", "targets": 7 },
    { "width": "20px", "targets": 8 },
    { "width": "20px", "targets": 9 },
    { "width": "20px", "targets": 10 },
    { "width": "20px", "targets": 11 },
    { "width": "20px", "targets": 12 },
    { "width": "20px", "targets": 13 },
    { "width": "20px", "targets": 14 },
    { "width": "20px", "targets": 15 },
    { "width": "20px", "targets": 16 },
    { "width": "20px", "targets": 17 },
    { "width": "20px", "targets": 18 },
    { "width": "20px", "targets": 19 },
    { "width": "20px", "targets": 20 },
    { "width": "20px", "targets": 21 },
    { "width": "20px", "targets": 22 },
    { "width": "20px", "targets": 23 }

  ],
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 1, 2, 4,  9,10, 14, 16, 21,22,23]
    // 'aTargets': [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28]
  }],
  "bLengthChange": false,
  "searching": false,
  "colReorder": true,
  "ordering": true,
  'aaSorting': [[4, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-bs-toggle="tooltip"]').tooltip();

  },
  'rowCallback': function (row, data, dataIndex) {
    // Get row ID 
    var rowId = $(data[0]).find('input').attr("data-index");
    // If row ID is in the list of selected row IDs
    if ($.inArray(rowId, rows_selected) !== -1) {
      $(row).find('input[type="checkbox"]').prop('checked', true);
      // $(row).addClass('selected');
    }
  },
  // images in modal box 
  "fnDrawCallback": function () {
    if ($('#gallery_title').val() != "") {
      $('.checkBoxClass').map(function () {
        var selected_status = $(this).closest('tr').find('td>div.img_status_td').text();
        if (selected_status && selected_status != 'Published') {
          $(this).prop("checked", false);
          $(this).prop("disabled", true);
        }
      });
    }
    if ($('#is_gallery_add').val() == "true") {
      $('.checkBoxClass').map(function () {
        var selected_status = $(this).closest('tr').find('td>div.img_status_td').text();
        if (selected_status && selected_status != 'Published') {
          $(this).prop("checked", false);
          $(this).prop("disabled", true);
        }
      });
    }
  },
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": "/image/imagesajax?user_id=" + $("#datatable-images-list").attr('data-userid') + '&is_gallery=' + $("#datatable-images-list").attr('data-isgallery') + '&is_gallery_add=' + $("#is_gallery_add").val() + '&is_xp=' + $("#is_xp").val(),
    "type": "POST",
    complete: function (response) {
      $(".DTFC_LeftHeadWrapper").find("#ckbCheckAll").prop('checked', false);
      var img_count = $(".img_count").html();
      var img_count_new = '0';
      if (typeof rows_selected != "undefined") {
        img_count_new = rows_selected.length;
      }
      if (typeof img_count == "undefined") {
        $(".dataTables_info").before('<div class="selected_img"><b>Selected: <span class="img_count">' + img_count_new + '</span> Images </b></div>')
      }
      $('.dataTables_scrollBody').animate({
        scrollTop: 0
      }, 'slow');
      // $("#datatable-images-list_info").append('<small class="small_note">Note: Click any column heading to sort contents.</small>')
    },
    //"data": {'user_id':$("#datatable-images-list").attr('data-userid')}
    error: function (jqXHR, textStatus, errorThrown) {
      clearCookieData();
      location.reload();
    }
  }
});


// Handle click on checkbox
$('#datatable-images-list tbody').on('click', 'input[type="checkbox"]', function (e) {
  var imgId = $(this).attr("data-index")
  var $row = $(this).closest('tr');

  // Get row data
  var data = tableImgs.row($row).data();

  // Get row ID
  //var rowId = data[0];
  var rowId = imgId;

  // Determine whether row ID is in the list of selected row IDs
  var index = $.inArray(rowId, rows_selected);

  // If checkbox is checked and row ID is not in list of selected row IDs
  if (this.checked && index === -1) {
    rows_selected.push(rowId);
    localStorage.setItem('rows_selected', JSON.stringify(rows_selected));

    // need to update in localstorage

    // Otherwise, if checkbox is not checked and row ID is in list of selected row IDs
  } else if (!this.checked && index !== -1) {
    rows_selected.splice(index, 1);
    localStorage.setItem('rows_selected', JSON.stringify(rows_selected));
    //need to update in localstorage
  }

  // if(this.checked){
  //    $row.addClass('selected');
  // } else {
  //    $row.removeClass('selected');
  // }

  // Update state of "Select all" control
  updateDataTableSelectAllCtrl(tableImgs);

  // Prevent click event from propagating to parent
  e.stopPropagation();
});

// Handle click on "Select all" control
$('.DTFC_LeftWrapper thead input[name="checkAll"]', tableImgs.table().container()).on('click', function (e) {
  if (this.checked) {
    $('#datatable-images-list tbody input[type="checkbox"]:not(:checked)').trigger('click');
  } else {
    $('#datatable-images-list tbody input[type="checkbox"]:checked').trigger('click');
  }

  // Prevent click event from propagating to parent
  //e.stopPropagation();
});

// Handle table draw event
tableImgs.on('draw', function () {
  // Update state of "Select all" control
  updateDataTableSelectAllCtrl(tableImgs);
});

//Hide Show Columns
$(document).on("click", ".ft_hideshow", function () {
  var this2 = $(this);
  setTimeout(function () {
    if (this2.hasClass('activate')) {
      localStorage.removeItem("ft_hideshow_local");
      $('.ft_hideshow').removeClass('activate');
      $('#datatable-images-list th').each(function () {
        this2.css('display', 'table-cell');  // show all th
      });
      var columsLength = $('#datatable-images-list').dataTable().fnSettings().aoColumns.length;
      for (var i = 0; i < columsLength; i++) {
        tableImgs.column(i).visible(true, false);
        /*$('#datatable-images-list th').each( function(){
          if(this2.attr('data-field') == i) {
            this2.css('display','table-cell'); // show required th
          }
        });*/
      }
      tableImgs.columns.adjust().draw(true);
    } else {
      /* $('.ft_hideshow').each(function(){
        $(this).removeClass('activate');
      }); */
      $('.ft_hideshow').removeClass('activate');
      this2.addClass('activate');
      var ftname = this2.attr('data-ftname');
      localStorage.setItem("ft_hideshow_local", ftname);
      var columsLength = $('#datatable-images-list').dataTable().fnSettings().aoColumns.length;

      /*$('#datatable-images-list th').each( function(){
        this2.css('display','none');  // hide all th
      });*/
      if (ftname == 'space') {
        var hideFileds = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      } else if (ftname == 'controls') {
        var hideFileds = [0, 1, 2, 3, 9, 10, 11, 12, 13, 14, 15, 16, 17];
      } else if (ftname == 'metrics') {
        var hideFileds = [0, 1, 2, 3, 18, 19, 20, 21, 22, 19];
      } else if (ftname == 'experience') {
        var hideFileds = [0, 1, 2, 3, 13, 14, 16, 21, 22];
      } else {
        var hideFileds = [0, 1, 2, 3];
      }
      if (hideFileds) {
        for (var i = 0; i < hideFileds.length; i++) {
          var hideFiledIndex = hideFileds[i];
          tableImgs.column(hideFiledIndex).visible(true);
          $('#datatable-images-list th').each(function () {
            if (this2.attr('data-field') == hideFiledIndex) {
              this2.css('display', 'table-cell'); // show required th
              // location.reload();
            }
          });
        }
      }
    }
    $(".DTFC_LeftBodyWrapper .checkBoxClass").map(function () {
      var id = $(this).attr("data-index");
      if ($.inArray(id, rows_selected) !== -1) {
        $(this).prop('checked', true);
      }
    });
    $('#spinner').addClass('hide');
  }, 300);
  $('#spinner').removeClass('hide');
});

$(document).on("click", ".ft_create_all_filter", function () {
  localStorage.clear();
  $url = '/image/unset-filter';
  $.ajax({
    url: $url,
    type: 'POST',
    // async:false,
    success: function (response) { }
  });
  $('.checkBoxClass:checked').map(function () {
    $(this).prop("checked", false);
  });
  location.reload();

});



/**
* FEEDBACK LISTING
*/
var table = $("#datatable-feedbacks-list").DataTable({
  "stateSave": false,
  "colReorder": true,
  "ordering": true,
  "searching": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 1, 2, 5, 6, 7]
  }],
  "iDisplayLength": 30,
  "bLengthChange": false,
  'aaSorting': [[8, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-bs-toggle="tooltip"]').tooltip();

  },
  // images in modal box 
  "fnDrawCallback": function () {
    $('.image-popup').magnificPopup({
      type: 'image',
      closeOnContentClick: true,
      mainClass: 'mfp-fade',
      gallery: {
        enabled: false,
        navigateByImgClick: true,
        preload: [0, 1] // Will preload 0 - before current, and 1 after the current image
      }
    });
  },
  "columns": [
    { "data": 'action' },
    { "data": 'category' },
    { "data": 'userType' },
    
    { "data": 'description'  },
    { "data": 'page_url'  },
    { "data": 'zira_url' },
    { "data": 'status' },
    { "data": 'priority' },
    // { "data": 'created'},
    { "data": 'updated' }

  ],
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": '/feedback/ajax?statusType=' + $('#statusType option:selected').attr('data-value'),
    complete: function (response) {
      window.scroll(0, 0);
    },
    error: function (jqXHR, textStatus, errorThrown) {
      console.log('errorThrown: ', errorThrown);
      clearCookieData();
      location.reload();
    }
  }

});

/**
 * Category LISTING
 */
var table = $("#datatable-category-list").DataTable({
  "stateSave": false,
  "colReorder": true,
  "ordering": true,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 8]
  }],
  "iDisplayLength": 20,
  "bLengthChange": false,
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-bs-toggle="tooltip"]').tooltip();

  }, 'createdRow': function (row, data, dataIndex) {
    $(row).attr('id', `rowId${dataIndex + 1}`);
  },
  // images in modal box 
  "fnDrawCallback": function () {
    $('.image-popup').magnificPopup({
      type: 'image',
      closeOnContentClick: true,
      mainClass: 'mfp-fade',
      gallery: {
        enabled: false,
        navigateByImgClick: true,
        preload: [0, 1] // Will preload 0 - before current, and 1 after the current image
      }
    });
  },
  "columns": [
    { "data": 'edit' },
    { "data": 'images', "width": '150px', "height": '150px' },
    { "data": 'seq_no' },
    { "data": 'name' },
    { "data": 'name_new' },
    { "data": 'providers' },
    { "data": 'visible_to_users' },
    { "data": 'clicks' },
    { "data": 'display_on_find_pro' }
  ],
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "searching": false,
  "ajax": {
    "url": `/category/ajax?industry_id=${getQueryParams('id') || '5fa13a91c72a5415eb8ee42a'}&status=${getQueryParams('status') === '' ? '' : (getQueryParams('status') === 'false' ? 'false' : 'true')}`,
    complete: function (response) {
      window.scroll(0, 0);
    },
    error: function (jqXHR, textStatus, errorThrown) {
      console.log('errorThrown: ', errorThrown);
      clearCookieData();
      location.reload();
    }
  },
  "rowReorder": {
    selector: 'td:nth-child(2),td:nth-child(3),td:nth-child(4)',
    update: false, // Set to false if you want to manually handle the order update,
  },
  "initComplete": function (settings, json) {
    if (getQueryParams('status') === 'false') {
      const table = $("#datatable-category-list").DataTable();
      table.column(4).visible(false);
      table.columns.adjust().draw(false);
    } else {
      const table = $("#datatable-category-list").DataTable();
      table.column(7).visible(false);
      table.column(8).visible(false);
      //Hide the Position Column
      table.column(2).visible(false);

      table.columns.adjust().draw(true);
    }
  }

});

$("#datatable-ads-list").DataTable({
  "stateSave": false,
  "colReorder": true,
  "ordering": true,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  }],
  "iDisplayLength": 30,
  "bLengthChange": false,
  // images in modal box 

  "columns": [
    { "data": 'created_at' },
    { "data": 'user_name' },
    { "data": 'pros_name' },
    { "data": 'image' },
    { "data": 'story' },
    { "data": 'story_title' },
    { "data": 'slot' },
    { "data": 'zip_code' },
    { "data": 'views' },
    { "data": 'clicks' },
    //{ "data": 'status', "width": "7%" },
  ],
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": "/adsimage/list-Ads?pros=" + $("#pros").val() + '&username=' + $("#username").val() + '&story_title=' + $("#story_title").val(),

    complete: function (response) {
      console.log('response: ', response);
      window.scroll(0, 0);





      var uniqueUserNames = response.responseJSON.usernamesList;
      var uniqueProsNames = response.responseJSON.prosList;
      var uniqueStoryNames = response.responseJSON.storyList;



      const selectElement = document.getElementById('username');
      $('#username').empty();


      const option = document.createElement('option');
      option.value = 0;
      option.textContent = "User Name";
      selectElement.appendChild(option);
      uniqueUserNames.map((e) => {
        const option = document.createElement('option');
        option.value = e;
        option.textContent = e;
        selectElement.appendChild(option);
      })
      const selectE = document.getElementById('pros');
      $('#pros').empty();

      const option2 = document.createElement('option');
      option2.value = 0;
      option2.textContent = "Pros Name";
      selectE.appendChild(option2);


      uniqueProsNames.map((e) => {
        const option = document.createElement('option');
        option.value = e;
        option.textContent = e;
        selectE.appendChild(option);
      })
      const story_title = document.getElementById('story_title');
      $('#story_title').empty();

      const option3 = document.createElement('option');
      option3.value = 0;
      option3.textContent = "Story Name";
      story_title.appendChild(option3);


      uniqueStoryNames.map((e) => {
        const option = document.createElement('option');
        option.value = e;
        option.textContent = e;
        story_title.appendChild(option);
      })



      $('#username option[value="' + response.responseJSON.username + '"]').attr("selected", true);
      $('#pros option[value="' + response.responseJSON.pros + '"]').attr("selected", true);
      $('#story_title option[value="' + response.responseJSON.story_title + '"]').attr("selected", true);


      // Populate the dropdown with <option> elements
      // uniqueUserNames.forEach(zipCode => {
      //   const option = document.createElement('option');
      //   option.value = zipCode;
      //   option.textContent = zipCode;
      //   selectElement.appendChild(option);
      // });

      // $("#pros_name_filter").text(uniqueUserNames);
      //////
      // console.log('response:fksdn   ', response);
      //     console.log('response.responseText: ', response.responseText);
      //     window.scroll(0, 0);
      //     var valueToSend = 14; // Replace with the actual value



      //     // Helper object to track seen values
      //     const seenValues = {};
      //     // const filteredData = responseData.data.filter(entry => entry.zip_code === "12345");


      //     // Filter the array to remove duplicates
      //     const uniqueData = response.responseJSON.data.filter(item => {
      //       const key = item.user_name + '-' + item.pros_name;
      //       if (!seenValues[key]) {
      //         seenValues[key] = true;
      //         return true;
      //       }
      //       return false;
      //     });

      //     // console.log(uniqueData);
      //     console.log('uniqueData: ', uniqueData);




    },
    error: function (jqXHR, textStatus, errorThrown) {
      console.log('errorThrown: ', errorThrown);
      clearCookieData();
      // location.reload();
    }
  }


});


/**
 *  USERS LISTING 
 * */
// var table = $("#datatable-category-dimension-list").DataTable({
//   "stateSave": true,
//   'aoColumnDefs': [{
//     'bSortable': false,
//     'aTargets': [0, 1,2,3]
//   }],
//   "columns": [
//     { "width": "100px", "targets": 0 },
//     { "width": "80px", "targets": 1 },
//     { "width": "80px", "targets": 2 },
//     { "width": "90px", "targets": 3 }
//   ],
//   "iDisplayLength": 30,
//   "bLengthChange": false,
//   "bPaginate": false,
//   "searching": false,
//   "ordering":false,
//   "columns": [
//     { "data": 'industries', "width": "100px" },
//     { "data": 'view_categs',data: null, defaultContent: '-' },
//     { "data": 'category_names',data: null, defaultContent: '-' },
//     { "data": 'add_categ',data: null, defaultContent: '-' },
//     { "data": 'edit_form' ,data: null, defaultContent: '-'},
//     { "data": 'categ_alerts',data: null, defaultContent: '-' },
//     { "data": 'view_sub_cats' ,data: null, defaultContent: '-'},
//     { "data": 'add_sub_cat',data: null, defaultContent: '-' },
//     { "data": 'sub_category_names',data: null, defaultContent: '-' },
//     { "data": 'edit_sub_cat',data: null, defaultContent: '-' },
//     { "data": 'sub_cat_alerts',data: null, defaultContent: '-' },
//     { "data": 'industry_name',data: null, defaultContent: '-' },
//     { "data": 'category_name' ,data: null, defaultContent: '-'},
//     { "data": 'subcategory_name',data: null, defaultContent: '-' }
//   ],
// //   'order':[[0, 'asc']],
// //   'rowGroup': {
// //     'dataSrc': 'industries',
// //     "startRender": function (rows, group) {
// //       return $('<tr/>')
// //         .append('<td colspan="4" style="background:#f2f2f2; font-weight:bold;">' + group + '</td>');
// //     }
// // },
//   "processing": true,
//   "serverSide": false,
//   "responsive": true,
//   // "initComplete": function (settings, json) {
//   //   // Add search inputs to each column header after data is loaded
//   //   $('#datatable-category-dimension-list thead tr').clone(true).appendTo('#datatable-category-dimension-list thead');

//   //   $('#datatable-category-dimension-list thead tr:eq(1) th').each(function (i) {
//   //     var title = $(this).text();
//   //     $(this).html('<input type="text" placeholder="Search ' + title + '" />');

//   //     $('input', this).on('keyup change clear', function () {
//   //       if (table.column(i).search() !== this.value) {
//   //         table
//   //           .column(i)
//   //           .search(this.value)
//   //           .draw();
//   //       }
//   //     });
//   //   });
//   // },
//  "ajax": {
//     "url": "/category/dimensionajax",
//     complete: function (response) {
//       window.scroll(0, 0);
//       var tableBody = $('#myTable');
//       tableBody.empty(); // Clear any existing data

//       if (response.responseJSON.data.length > 0) {
//         $.each(response.responseJSON.data, function (index, item) {
//             // Check if the row is an industry row
//             if (item.industry_id && !item.category_id && !item.subcategory_id) {
//                 // Creating Industry Row with expand/collapse functionality
//                 var industryRow = $('<tr class="industry-row" data-industry-id="' + item.industry_id + '">');
//                 industryRow.append($('<td>')
//                     .append('<span class="expand-collapse-icon" data-industry-id="' + item.industry_id + '">[+]</span>')
//                     .append('<div>' + item.industries + '</div>')
//                 );
//                 industryRow.append($('<td>').text('View Categories'));
//                 industryRow.append($('<td>').text('')); // Categories
//                 industryRow.append($('<td>').text('Add Category'));
//                 industryRow.append($('<td>').text('Edit Form'));
//                 industryRow.append($('<td>').text('Category Alerts'));
//                 industryRow.append($('<td>').text('View Sub-categories'));
//                 industryRow.append($('<td>').text('Add Sub-category'));
//                 industryRow.append($('<td>').text('')); // Sub-categories
//                 industryRow.append($('<td>').text('Edit Form'));
//                 industryRow.append($('<td>').text('Sub-category Alerts'));
//                 industryRow.append($('<td>').text(item.industries)); // Industry name
//                 industryRow.append($('<td>').text(''));
//                 industryRow.append($('<td>').text(''));
    
//                 // Append industry row to the table body
//                 tableBody.append(industryRow);
//             }
//             // Check if the row is a category row
//             else if (item.category_id && item.industry_id && !item.subcategory_id) {
//                 // Creating Category Row with expand/collapse functionality
//                 console.log(item.categories);
//                 var categoryRow = $('<tr class="category-row" data-category-id="' + item.category_id + '" data-industry-id="' + item.industry_id + '">');
//                 categoryRow.append($('<td>').text('')); // Industry column
//                 categoryRow.append($('<td>').text('')); // View Categories
//                 categoryRow.append($('<td>')
//                     .append('<span class="expand-collapse-icon" data-category-id="' + item.category_id + '">[+]</span>')
//                     .append('<div>' + item.categories + '</div>')
//                 );
//                 categoryRow.append($('<td>').text('Add Category'));
//                 categoryRow.append($('<td>').text('Edit Form'));
//                 categoryRow.append($('<td>').text('Category Alerts'));
//                 categoryRow.append($('<td>').text('View Sub-categories'));
//                 categoryRow.append($('<td>').text('Add Sub-category'));
//                 categoryRow.append($('<td>').text('')); // Sub-categories
//                 categoryRow.append($('<td>').text('Edit Form'));
//                 categoryRow.append($('<td>').text('Sub-category Alerts'));
//                 categoryRow.append($('<td>').text('')); // Industry name
//                 categoryRow.append($('<td>').text(item.categories)); // Category name
//                 categoryRow.append($('<td>').text(''));
    
//                 // Append category row to the table body
//                 tableBody.append(categoryRow);
//                 tableBody.draw();
//             }
//             // Check if the row is a subcategory row
//             else if (item.subcategory_id && item.category_id && item.industry_id) {
//                 // Creating Sub-category Row
//                 var subcategoryRow = $('<tr class="subcategory-row" data-subcategory-id="' + item.subcategory_id + '" data-category-id="' + item.category_id + '" data-industry-id="' + item.industry_id + '">');
//                 subcategoryRow.append($('<td>').text('')); // Industry column
//                 subcategoryRow.append($('<td>').text('')); // View Categories
//                 subcategoryRow.append($('<td>').text('')); // Category column
//                 subcategoryRow.append($('<td>').text('')); // Add Category
//                 subcategoryRow.append($('<td>').text('')); // Edit Form
//                 subcategoryRow.append($('<td>').text('')); // Category Alerts
//                 subcategoryRow.append($('<td>')
//                     .append('<span class="expand-collapse-icon" data-subcategory-id="' + item.subcategory_id + '">[+]</span>')
//                     .append('<div>' + item.subcategories + '</div>')
//                 );
//                 subcategoryRow.append($('<td>').text('Add Sub-category'));
//                 subcategoryRow.append($('<td>').text('Edit Form'));
//                 subcategoryRow.append($('<td>').text('Sub-category Alerts'));
//                 subcategoryRow.append($('<td>').text('')); // Industry name
//                 subcategoryRow.append($('<td>').text('sdfsdfsdfsdf')); // Category name
//                 subcategoryRow.append($('<td>').text(item.subcategories)); // Sub-category name
    
//                 // Append subcategory row to the table body
//                 tableBody.append(subcategoryRow);
//             }
//         });
//     }
 
    
//     },
    
//     error: function (jqXHR, textStatus, errorThrown) {
//       console.error("Error loading data:", textStatus, errorThrown);
//     }
//   }

// });


 
  //  var table = $("#datatable-category-dimension-list").DataTable({
  //   "stateSave": true,
  //   "columnDefs": [{
  //     'sortable': false,
  //     'targets': [0, 1, 2, 3]
  //   }],
  //   "columns": [
  //     { "data": 'industries', "width": "100px" },
  //     { "data": 'view_categs', "defaultContent": '-' },
  //     { "data": 'category_names', "defaultContent": '-' },
  //     { "data": 'add_categ', "defaultContent": '-' },
  //     { "data": 'edit_form', "defaultContent": '-' },
  //     { "data": 'categ_alerts', "defaultContent": '-' },
  //     { "data": 'view_sub_cats', "defaultContent": '-' },
  //     { "data": 'add_sub_cat', "defaultContent": '-' },
  //     { "data": 'sub_category_names', "defaultContent": '-' },
  //     { "data": 'edit_sub_cat', "defaultContent": '-' },
  //     { "data": 'sub_cat_alerts', "defaultContent": '-' },
  //     { "data": 'industry_name', "defaultContent": '-' },
  //     { "data": 'category_name', "defaultContent": '-' },
  //     { "data": 'subcategory_name', "defaultContent": '-' }
  //   ],
  //   "pageLength": 30,
  //   "lengthChange": false,
  //   "paging": false,
  //   "searching": false,
  //   "ordering": false,
  //   "processing": true,
  //   "serverSide": false,
  //   "responsive": true,
  //    "ajax": {
  //     "url": "/category/dimensionajax",
  //     "dataSrc": function(json) {
  //       var processedData = [];
  //       var categoriesMap = {};
  //       var subcategoriesMap = {};

  //       // First pass: Organize data into maps
  //       $.each(json.data, function(index, item) {
  //         // Industry rows
  //         if (item.industry_id && !item.category_id && !item.subcategory_id) {
  //           processedData.push({
  //             type: 'industry',
  //             industryId: item.industry_id,
  //             industries: item.industries,
  //             view_categs: '',
  //             category_names: '',
  //             add_categ: '',
  //             edit_form: '',
  //             categ_alerts: '',
  //             view_sub_cats: '',
  //             add_sub_cat: '',
  //             sub_category_names: '',
  //             edit_sub_cat: '',
  //             sub_cat_alerts: '',
  //             industry_name: item.business_count,
  //             category_name: '',
  //             subcategory_name: ''
  //           });
  //         }
          
  //         // Category rows
  //         if (item.category_id && item.industry_id && !item.subcategory_id) {
  //           var categoryRow = {
  //             type: 'category',
  //             industryId: item.industry_id,
  //             categoryId: item.category_id,
  //             industries: '',
  //             view_categs: '',
  //             category_names: item.categories,
  //             add_categ: '',
  //             edit_form: '',
  //             categ_alerts: '',
  //             view_sub_cats: '',
  //             add_sub_cat: '',
  //             sub_category_names: '',
  //             edit_sub_cat: '',
  //             sub_cat_alerts: '',
  //             industry_name: '',
  //             category_name: item.business_count,
  //             subcategory_name: ''
  //           };
  //           processedData.push(categoryRow);
            
  //           // Store category for later subcategory mapping
  //           categoriesMap[item.category_id] = categoryRow;
  //         }
          
  //         // Subcategory rows
  //         if (item.subcategory_id && item.category_id && item.industry_id) {
  //           var subcategoryRow = {
  //             type: 'subcategory',
  //             industryId: item.industry_id,
  //             categoryId: item.category_id,
  //             subcategoryId: item.subcategory_id,
  //             industries: '',
  //             view_categs: '',
  //             category_names: '',
  //             add_categ: '',
  //             edit_form: '',
  //             categ_alerts: '',
  //             view_sub_cats: '',
  //             add_sub_cat: '',
  //             sub_category_names: item.subcategories,
  //             edit_sub_cat: '',
  //             sub_cat_alerts: '',
  //             industry_name: '',
  //             category_name: '',
  //             subcategory_name: item.business_count
  //           };
  //           processedData.push(subcategoryRow);
            
  //           // Store subcategory
  //           subcategoriesMap[item.subcategory_id] = subcategoryRow;
  //         }
  //       });

  //       return processedData;
  //     }
  //   },
  //   "createdRow": function(row, data, dataIndex) {
  //     // Add custom classes and data attributes based on row type
  //     if (data.type === 'industry') {
  //       $(row).addClass('industry-row')
  //             .attr('data-industry-id', data.industryId)
  //             .find('td:nth-child(2)').prepend('<span class="expand-collapse-icon industry-icon" data-industry-id="' + data.industryId + '">[+]</span> ')
  //             ;
  //     }
      
  //     if (data.type === 'category') {
  //       $(row).addClass('category-row hidden-category')
  //             .attr('data-industry-id', data.industryId)
  //             .attr('data-category-id', data.categoryId)
  //             .find('td:nth-child(7)').prepend('<span class="expand-collapse-icon category-icon" data-category-id="' + data.categoryId + '" data-industry-id="' + data.industryId + '">[+]</span> ');
  //     }
      
  //     if (data.type === 'subcategory') {
  //       $(row).addClass('subcategory-row hidden-subcategory')
  //             .attr('data-industry-id', data.industryId)
  //             .attr('data-category-id', data.categoryId)
  //             .attr('data-subcategory-id', data.subcategoryId);
  //     }
  //   },
  //   "drawCallback": function() {
  //     // Initially hide all category and subcategory rows
  //     $('.hidden-category, .hidden-subcategory').hide();
  //   }
  // });

  // // Expand/Collapse Industry (Show Categories)
  // $('#datatable-category-dimension-list tbody').on('click', '.industry-icon', function() {
  //   var $icon = $(this);
  //   var industryId = $icon.data('industry-id');
    
  //   if ($icon.text() === '[+]') {
  //     // Expand: Show categories for this industry
  //     $icon.text('[-]');
  //     $('.category-row[data-industry-id="' + industryId + '"]').show();
  //   } else {
  //     // Collapse: Hide categories and their subcategories
  //     $icon.text('[+]');
  //     $('.category-row[data-industry-id="' + industryId + '"]').each(function() {
  //       var categoryId = $(this).data('category-id');
  //       $(this).hide();
  //       $(this).find('.category-icon').text('[+]');
  //       $('.subcategory-row[data-category-id="' + categoryId + '"]').hide();
  //     });
  //   }
  // });

  // // Expand/Collapse Category (Show Subcategories)
  // $('#datatable-category-dimension-list tbody').on('click', '.category-icon', function() {
  //   var $icon = $(this);
  //   var categoryId = $icon.data('category-id');
  //   var industryId = $icon.data('industry-id');
    
  //   if ($icon.text() === '[+]') {
  //     // Expand: Show subcategories for this category
  //     $icon.text('[-]');
  //     $('.subcategory-row[data-category-id="' + categoryId + '"]').show();
  //   } else {
  //     // Collapse: Hide subcategories
  //     $icon.text('[+]');
  //     $('.subcategory-row[data-category-id="' + categoryId + '"]').hide();
  //   }
  // });
 
   // DataTable initialization
// Global variable to hold the current processed table data
// Global variable to track global tree expansion state
// Global variables
var tableData = [];           // Holds the current hierarchical data
var globalTreeExpanded = false;  // Tracks the global expand/collapse state

var table = $("#datatable-category-dimension-list").DataTable({
  "stateSave": false,
  "columnDefs": [{
    'sortable': false,
    'targets': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
  }],
  "columns": [
    { "data": 'industries', "width": "200px" },
    { "data": 'view_categs', "defaultContent": '-' },
    { "data": 'category_names', "defaultContent": '-' },
    { "data": 'add_categ', "defaultContent": '-' },
    { "data": 'edit_form', "defaultContent": '-' },
    { "data": 'categ_alerts', "defaultContent": '-' },
    { "data": 'view_sub_cats', "defaultContent": '-' },
    { "data": 'add_sub_cat', "defaultContent": '-' },
    { "data": 'sub_category_names', "defaultContent": '-' },
    { "data": 'edit_sub_cat', "defaultContent": '-' },
    { "data": 'sub_cat_alerts', "defaultContent": '-' },
    { "data": 'industry_name', "defaultContent": '-' },
    { "data": 'category_name', "defaultContent": '-' },
    { "data": 'subcategory_name', "defaultContent": '-' }
  ],
  "pageLength": 30,
  "lengthChange": false,
  "paging": false,
  "searching": true,
  "ordering": false,
  "processing": true,
  "serverSide": false,
  "responsive": true,
  "scrollY": "500px", // Adjust height as needed
  "scrollCollapse": true,
  "fixedHeader": true, // Enable fixed header
  "ajax": {
    "url": "/category/dimensionajax",
    "dataSrc": function(json) {
      var processedData = [];
      var industriesWithCategories = new Set();
      var categoriesWithSubcategories = new Set();

      // First pass: Identify industries and categories with children
      $.each(json.data, function(index, item) {
        if (item.category_id && item.industry_id && !item.subcategory_id) {
          industriesWithCategories.add(item.industry_id);
        }
        if (item.subcategory_id && item.category_id && item.industry_id) {
          categoriesWithSubcategories.add(item.category_id);
        }
      });

      // Second pass: Process data into a flat array
      $.each(json.data, function(index, item) {
        // Industry rows
        if (item.industry_id && !item.category_id && !item.subcategory_id) {
            processedData.push({
            type: 'industry',
            industryId: item.industry_id,
            hasChildren: industriesWithCategories.has(item.industry_id),
            industries: item.industries.replace(/-\s*(No Industry)/, '$1'),
            view_categs: '',
            category_names: '',
            add_categ: '',  // Will be populated in createdRow
            edit_form: '',
            categ_alerts: '',
            view_sub_cats: '',
            add_sub_cat: '',
            sub_category_names: '',
            edit_sub_cat: '',
            sub_cat_alerts: '',
            industry_name: item.business_count,
            category_name: '',
            subcategory_name: '',
            expanded: false  // collapsed by default
            });
        }
        
        // Category rows
        if (item.category_id && item.industry_id && !item.subcategory_id) {
          processedData.push({
            type: 'category',
            industryId: item.industry_id,
            categoryId: item.category_id,
            hasChildren: categoriesWithSubcategories.has(item.category_id),
            industries: item.industries.replace(/-\s*(No Industry)/, '$1'),
            view_categs: '',
            category_names: item.categories,
            add_categ: '',
            edit_form: '',
            categ_alerts: item.description ? '' : '<i class="fa fa-exclamation-triangle" aria-hidden="true"></i>',
            view_sub_cats: '',
            add_sub_cat: '',  // Will be populated in createdRow
            sub_category_names: '',
            edit_sub_cat: '',
            sub_cat_alerts: '',
            industry_name: '',
            category_name: item.business_count,
            subcategory_name: '',
            expanded: false
          });
        }
        
        // Subcategory rows
        if (item.subcategory_id && item.category_id && item.industry_id) {
          processedData.push({
            type: 'subcategory',
            industryId: item.industry_id,
            categoryId: item.category_id,
            subcategoryId: item.subcategory_id,
            industries: item.industries.replace(/-\s*(No Industry)/, '$1'),
            view_categs: '',
            category_names: item.categories,
            add_categ: '',
            edit_form: '',
            categ_alerts: '',
            view_sub_cats: '',
            add_sub_cat: '',
            sub_category_names: item.subcategories,
            edit_sub_cat: '',
            sub_cat_alerts: item.description ? '' : '<i class="fa fa-exclamation-triangle" title="no description" aria-hidden="true"></i>',
            industry_name: '',
            category_name: '',
            subcategory_name: item.business_count,
            expanded: true  // visible if parent is expanded
          });
        }
      });

      tableData = processedData; // Update our global array.
      return processedData;
    }
  },
  "createdRow": function(row, data, dataIndex) {
  if (data.type === 'industry') {
    $(row).addClass('industry-row').attr('data-industry-id', data.industryId);
    if (data.hasChildren) {
      $(row).find('td:nth-child(2)').prepend(
        '<span class="expand-collapse-icon industry-icon" data-industry-id="' + data.industryId + '"><i class="fa fa-plus-square-o" aria-hidden="true"></i></span> '
      );
    }
    $(row).find('td:nth-child(4)').html(
      '<button class="add-category-btn" data-industry-id="' + data.industryId + '"><i class="fa fa-plus-circle" aria-hidden="true"></i></button>'
    );
     // Add expand icon in 7th column for industry (Full category/subcategory tree)
     if (data.hasChildren) {
      $(row).find('td:nth-child(7)').prepend(
        '<span class="expand-collapse-icon industry-full-tree-icon" data-industry-id="' + data.industryId + '"><i class="fa fa-plus-square-o" aria-hidden="true"></i></span> '
      );
    }
  }
  
  if (data.type === 'category') {
    $(row).addClass('category-row').attr({
      'data-industry-id': data.industryId,
      'data-category-id': data.categoryId
    });
    // If global tree is collapsed, mark as hidden
    if (!globalTreeExpanded) {
      $(row).addClass('hidden-child');
    }
    if (data.hasChildren) {
      $(row).find('td:nth-child(7)').prepend(
        '<span class="expand-collapse-icon category-icon" data-category-id="' + data.categoryId + '" data-industry-id="' + data.industryId + '"><i class="fa fa-plus-square-o" aria-hidden="true"></i></span> '
      );
    }
    $(row).find('td:nth-child(5)').prepend(
      '<a target="_blank" href="/category/dimension/edit/' + data.categoryId + '"><i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>'
    );
    $(row).find('td:nth-child(8)').html(
      '<button class="add-subcategory-btn" data-category-id="' + data.categoryId + '" data-industry-id="' + data.industryId + '"><i class="fa fa-plus-circle" aria-hidden="true"></i></button>'
    );
  }
  
  if (data.type === 'subcategory') {
    $(row).addClass('subcategory-row').attr({
      'data-industry-id': data.industryId,
      'data-category-id': data.categoryId,
      'data-subcategory-id': data.subcategoryId
    });
    // If global tree is collapsed, mark as hidden
    if (!globalTreeExpanded) {
      $(row).addClass('hidden-child');
    }
    $(row).find('td:nth-child(10)').prepend(
      '<a target="_blank" href="/category/dimension/editsubcat/' + data.subcategoryId + '"><i class="fa fa-pencil-square-o" aria-hidden="true"></i></a>'
    );
  }
},
  "drawCallback": function() {
  var $tbody = $('#datatable-category-dimension-list tbody');
  // Remove and reinsert the global expand/collapse row
  $tbody.find('.global-expand-row').remove();
  var globalRow = $(
    '<tr class="global-expand-row">' +
      '<td></td><td><span class="expand-collapse-icon global-tree-icon">' +
      (globalTreeExpanded ? '<i class="fa fa-minus-square-o" aria-hidden="true"></i>' : '<i class="fa fa-plus-square-o" aria-hidden="true"></i>') +
      '</span></td>' +
      '<td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td>' +
    '</tr>'
  );
  $tbody.prepend(globalRow);
  // Do not force hide here; let rows keep their "hidden-child" state.
},
  "columnDefs": [
    {
      "targets": [0], // Assuming the first column is for industry names
      "searchable": true,
      "createdCell": function(td, cellData, rowData, row, col) {
        if (!$(td).closest('tr').hasClass('industry-row')) {
          $(td).addClass('non-searchable');
        }
      }
    },
    {
      "targets": [2], // Assuming the third column is for category names
      "searchable": true,
      "createdCell": function(td, cellData, rowData, row, col) {
        if (!$(td).closest('tr').hasClass('category-row')) {
          $(td).addClass('non-searchable');
        }
      }
    },
    {
      "targets": [8], // Assuming the ninth column is for subcategory names
      "searchable": true,
      "createdCell": function(td, cellData, rowData, row, col) {
        if (!$(td).closest('tr').hasClass('subcategory-row')) {
          $(td).addClass('non-searchable');
        }
      }
    },
    {
      "targets": '_all',
      "searchable": false
    }
  ]
});
 

 $('#searchBoxProButton').on('click', function() {
  var searchTerm = $('#searchBoxPro').val();
   if(searchTerm!="" && searchTerm!=null){
  var $GindustryIcon = $('.global-tree-icon');
   
  globalTreeExpanded = true;
  $GindustryIcon.html('<i class="fa fa-minus-square-o" aria-hidden="true"></i>');
  // Remove the hidden class from all child rows.
  $('.category-row, .subcategory-row').removeClass('hidden-child').show();
  $('.industry-icon, .category-icon').html('<i class="fa fa-minus-square-o" aria-hidden="true"></i>');
   table.search(searchTerm).draw(true);
  }
});

$('#resetBtn').on('click', function() {
  event.preventDefault();
    $('#searchBoxPro').val('');
    table.search('').draw(true);
    $('.global-tree-icon').trigger('click');
    return false;
});

// Global Tree Expand/Collapse
$('#datatable-category-dimension-list').on('click', '.global-tree-icon', function() {
  var $icon = $(this);
  if ($icon.find('i').hasClass('fa-plus-square-o')) {
    globalTreeExpanded = true;
    $icon.html('<i class="fa fa-minus-square-o" aria-hidden="true"></i>');
    // Remove the hidden class from all child rows.
    $('.category-row, .subcategory-row').removeClass('hidden-child').show();
    $('.industry-icon, .category-icon').html('<i class="fa fa-minus-square-o" aria-hidden="true"></i>');
  } else {
    globalTreeExpanded = false;
    $icon.html('<i class="fa fa-plus-square-o" aria-hidden="true"></i>');
    // Add the hidden class back to all child rows.
    $('.category-row, .subcategory-row').addClass('hidden-child').hide();
    $('.industry-icon, .category-icon').html('<i class="fa fa-plus-square-o" aria-hidden="true"></i>');
  }
});



// Expand/Collapse Industry (Show Categories)
$('#datatable-category-dimension-list tbody').on('click', '.industry-icon', function() {
  var $icon = $(this);
  var industryId = $icon.data('industry-id');
  
  if ($icon.find('i').hasClass('fa-plus-square-o')) {
    $icon.html('<i class="fa fa-minus-square-o" aria-hidden="true"></i>');
    $('.category-row[data-industry-id="' + industryId + '"]').show();
  } else {
    $icon.html('<i class="fa fa-plus-square-o" aria-hidden="true"></i>');
    $('.category-row[data-industry-id="' + industryId + '"]').hide();
    $('.subcategory-row[data-industry-id="' + industryId + '"]').hide();
    $('.category-row[data-industry-id="' + industryId + '"] .category-icon').html('<i class="fa fa-plus-square-o" aria-hidden="true"></i>');
  }
});


// Expand/Collapse Full Industry Tree
$('#datatable-category-dimension-list tbody').on('click', '.industry-full-tree-icon', function() {
  var $icon = $(this);
  var industryId = $icon.data('industry-id');
  
  if ($icon.find('i').hasClass('fa-plus-square-o')) {
    $icon.html('<i class="fa fa-minus-square-o" aria-hidden="true"></i>');
    $('.category-row[data-industry-id="' + industryId + '"]').show();
    $('.category-row[data-industry-id="' + industryId + '"] .category-icon').each(function() {
      if ($(this).find('i').hasClass('fa-plus-square-o')) {
        $(this).trigger('click');
      }
    });
  } else {
    $icon.html('<i class="fa fa-plus-square-o" aria-hidden="true"></i>');
    $('.subcategory-row[data-industry-id="' + industryId + '"]').hide();
    $('.category-row[data-industry-id="' + industryId + '"] .category-icon').html('<i class="fa fa-plus-square-o" aria-hidden="true"></i>');
  }
});


// Expand/Collapse Category (Show Subcategories)
$('#datatable-category-dimension-list tbody').on('click', '.category-icon', function() {
  var $icon = $(this);
  var categoryId = $icon.data('category-id');
  
  if ($icon.find('i').hasClass('fa-plus-square-o')) {
    $icon.html('<i class="fa fa-minus-square-o" aria-hidden="true"></i>');
    $('.subcategory-row[data-category-id="' + categoryId + '"]').show();
  } else {
    $icon.html('<i class="fa fa-plus-square-o" aria-hidden="true"></i>');
    $('.subcategory-row[data-category-id="' + categoryId + '"]').hide();
  }
});


// Add Category Button Click Handler
$('#datatable-category-dimension-list tbody').on('click', '.add-category-btn', function() {
  var industryId = $(this).data('industry-id');
  var $industryRow = $('.industry-row[data-industry-id="' + industryId + '"]');
  
  $('.temp-add-category-row').remove();
  
  var tempRow = $(
    '<tr class="temp-add-category-row category-row">' +
      '<td></td>' +
      '<td></td>' +
      '<td><div class="d-flex align-items-center"><input type="text" class="form-control new-category-name" placeholder="Enter category">' +
        '<button class="save-new-category-btn" data-industry-id="' + industryId + '"><i class="fa fa-check-square" aria-hidden="true"></i></button> ' +
        '<button class="cancel-new-category-btn"><i class="fa fa-times-circle" aria-hidden="true"></i></button></div>' +
      '</td>' +
      '<td colspan="10"></td>' +
    '</tr>'
  );
  
  $industryRow.after(tempRow);
  
  var $industryIcon = $('.industry-icon[data-industry-id="' + industryId + '"]');
  if ($industryIcon.find('i').hasClass('fa-plus-square-o')) {
    $industryIcon.trigger('click');
  }
  
  $('.new-category-name').focus();
});


// Save New Category Button Click Handler
$('#datatable-category-dimension-list tbody').on('click', '.save-new-category-btn', function() {
  var industryId = $(this).data('industry-id');
  var categoryName = $('.new-category-name').val().trim();
  
  if (categoryName === '') {
    alert('Please enter a category name');
    return;
  }
  
  $.ajax({
    url: '/category/addnew',
    type: 'POST',
    data: { industry_id: industryId, category_name: categoryName },
    success: function(response) {
      if(response.status === 'error'){
        alert(response.message);
        return;
      }
      var newCategoryId = response.data._id || Math.floor(Math.random() * 1000000);
      var industryName = $('.industry-row[data-industry-id="' + industryId + '"] td:first-child').text().trim();
      var newCategoryRow = {
        type: 'category',
        industryId: industryId,
        categoryId: newCategoryId,
        hasChildren: false,
        industries: "<div class='text-left'>" + industryName + "</div>",
        view_categs: '',
        category_names: "<div class='text-left'>" + categoryName + "</div>",
        add_categ: '',
        edit_form: '',
        categ_alerts: '<i class="fa fa-exclamation-triangle" aria-hidden="true"></i>',
        view_sub_cats: '',
        add_sub_cat: '',
        sub_category_names: '',
        edit_sub_cat: '',
        sub_cat_alerts: '',
        industry_name: '',
        category_name: '0',
        subcategory_name: ''
      };
      
      // Determine insertion index in tableData (global array)
      var insertIndex = -1;
      for (var i = 0; i < tableData.length; i++) {
        var row = tableData[i];
      
        if (row.type === 'category' && row.industryId === industryId) {
          var tempDiv = document.createElement("div");
          tempDiv.innerHTML = row.category_names;
          var cleanCategoryName = tempDiv.textContent || tempDiv.innerText || "";

           if (cleanCategoryName.localeCompare(categoryName) > 0) {  insertIndex = i;
            break;
          }
          else
            insertIndex = i+1;
        }
      }

       
      if (insertIndex === -1) {
        insertIndex = tableData.length;
      }
      tableData.splice(insertIndex, 0, newCategoryRow);
      table.clear().rows.add(tableData).draw(false);
      
       
      $('.temp-add-category-row').remove();
      $('.industry-icon[data-industry-id="'+industryId+'"]').trigger('click');
     },
    error: function() {
      alert('Failed to add category. Please try again.');
    }
  });
});

 
// Cancel New Category Button Click Handler
$('#datatable-category-dimension-list tbody').on('click', '.cancel-new-category-btn', function() {
  $('.temp-add-category-row').remove();
});


// Add Subcategory Button Click Handler
$('#datatable-category-dimension-list tbody').on('click', '.add-subcategory-btn', function() {
  var categoryId = $(this).data('category-id');
  var industryId = $(this).data('industry-id');
  var $categoryRow = $('.category-row[data-category-id="' + categoryId + '"]');
  
  $('.temp-add-subcategory-row').remove();
  
  var tempRow = $(
    '<tr class="temp-add-subcategory-row subcategory-row">' +
      '<td></td>' +
      '<td></td>' +
      '<td></td>' +
      '<td></td>' +
      '<td></td>' +
      '<td></td>' +
      '<td></td>' +
      '<td></td>' +
      '<td><div class="d-flex align-items-center"><input type="text" class="form-control new-subcategory-name" placeholder="Enter subcategory">' +
        '<button class="save-new-subcategory-btn" data-category-id="' + categoryId + '" data-industry-id="' + industryId + '"><i class="fa fa-check-square" aria-hidden="true"></i></button> ' +
        '<button class="cancel-new-subcategory-btn"><i class="fa fa-times-circle" aria-hidden="true"></i></button></div>' +'</td>' +
      '<td colspan="5"></td>' +
    '</tr>'
  );
  
  $categoryRow.after(tempRow);
  
  var $categoryIcon = $('.category-icon[data-category-id="' + categoryId + '"]');
  if ($categoryIcon.find('i').hasClass('fa-plus-square-o')) {
    $categoryIcon.trigger('click');
  }
  
  $('.new-subcategory-name').focus();
});


// Save New Subcategory Button Click Handler
$('#datatable-category-dimension-list tbody').on('click', '.save-new-subcategory-btn', function() {
  var categoryId = $(this).data('category-id');
  var industryId = $(this).data('industry-id');
  var subcategoryName = $('.new-subcategory-name').val().trim();
  
  if (subcategoryName === '') {
    alert('Please enter a subcategory name');
    return;
  }
  
  $.ajax({
    url: '/category/addsubcat',
    type: 'POST',
    data: { industry_id: industryId, category_id: categoryId, subcategory_name: subcategoryName },
    success: function(response) {
      if(response.status === 'error'){
        alert(response.message);
        return;
      }
      var newSubcategoryId = response.data._id || Math.floor(Math.random() * 1000000);
      var industryName = $('.industry-row[data-industry-id="' + industryId + '"] td:first-child').text().trim();
      var categoryName = $('.category-row[data-category-id="' + categoryId + '"] td:nth-child(3)').text().trim();
      var newSubcategoryRow = {
        type: 'subcategory',
        industryId: industryId,
        categoryId: categoryId,
        subcategoryId: newSubcategoryId,
        industries: "<div class='text-left'>" + industryName + "</div>",
        view_categs: '',
        category_names: "<div class='text-left'>" + categoryName + "</div>",
        add_categ: '',
        edit_form: '',
        categ_alerts: '',
        view_sub_cats: '',
        add_sub_cat: '',
        sub_category_names: "<div class='text-left'>" + subcategoryName + "</div>",
        edit_sub_cat: '',
        sub_cat_alerts: '<i class="fa fa-exclamation-triangle" aria-hidden="true"></i>',
        industry_name: '',
        category_name: '',
        subcategory_name: '0'
      };
      
      // Determine insertion index in tableData (global array)
      var insertIndex = -1;
      for (var i = 0; i < tableData.length; i++) {
        var row = tableData[i];
        if (row.type === 'category' && row.categoryId === categoryId) {
          insertIndex = i + 1;
        }
        if (row.type === 'subcategory' && row.categoryId === categoryId) {
          var tempDiv = document.createElement("div");
          tempDiv.innerHTML = row.sub_category_names;
          var cleanSubcategoryName = tempDiv.textContent || tempDiv.innerText || "";

          if (cleanSubcategoryName.localeCompare(subcategoryName) > 0) {
            insertIndex = i;
            break;
          }
          else
            insertIndex=i+1;
        }
      }
      if (insertIndex === -1) {
        insertIndex = tableData.length;
      }
      tableData.splice(insertIndex, 0, newSubcategoryRow);

      // **Update the parent category record to indicate it now has children**
      for (var i = 0; i < tableData.length; i++) {
        if (tableData[i].type === 'category' && tableData[i].categoryId === categoryId) {
          tableData[i].hasChildren = true;
          break;
        }
      }
      
      table.clear().rows.add(tableData).draw(false);
      $('.temp-add-subcategory-row').remove();
      $('.industry-icon[data-industry-id="'+industryId+'"]').trigger('click');
      $('.category-icon[data-category-id="'+categoryId+'"]').trigger('click');
    },
    error: function() {
      alert('Failed to add subcategory. Please try again.');
    }
  });
});



// Cancel New Subcategory Button Click Handler
$('#datatable-category-dimension-list tbody').on('click', '.cancel-new-subcategory-btn', function() {
  $('.temp-add-subcategory-row').remove();
});

function getQueryParams(key) {
  var searchParams = new URLSearchParams(window.location.search);
  return searchParams.get(key)
}






// Existing code for other expand/collapse functionalities remains the same

// Custom search function to exclude non-searchable cells
$.fn.dataTable.ext.search.push(
  function(settings, data, dataIndex) {
    var $row = $(table.row(dataIndex).node());
    var searchTerm = table.search().toLowerCase();

    if ($row.hasClass('industry-row')) {
      return data[0].toLowerCase().includes(searchTerm);
    } else if ($row.hasClass('category-row')) {
      return data[2].toLowerCase().includes(searchTerm);
    } else if ($row.hasClass('subcategory-row')) {
      return data[8].toLowerCase().includes(searchTerm);
    }
    return true;
  }
);