$('#devices-datatable,#service-type-datatable,#vehicle-types-datatable, #vehicle-makes-datatable, #vehicle-models-datatable, #vehicle-variants-datatable, #vehicles-datatable, #colors-datatable, #datatable-buttons-3,#trips-datatable, #datatable-users-list, #datatable-topics-list, #menus-datatable, #menus-config-datatable, #roles-datatable,#datatable-faqs-list,#device-models-datatable,#datatable-customers-list, #datatable-images-list, #datatable-gallery-list-2', '#datatable-images-report-list', '#datatable-main-images-report-list', '#datatable-industry-list').on('draw.dt', function () {
  $('.check-status').bootstrapToggle();
  $('.check-broken,.check-decommissioned').bootstrapToggle({
    on: 'Yes',
    off: 'No'
  });

  $('[data-toggle="tooltip"]').tooltip();
  // images in modal box 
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
})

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

function getQueryParams(key) {
  var searchParams = new URLSearchParams(window.location.search);
  return searchParams.get(key)
}

$(document).on("click", ".delete_button", function (e) {
  var con = confirm("Are you sure want to delete?");
  if (con) {
    return true;
  } else {
    return false;
  }
});

/**
 *  USERS LISTING 
 * */
var table = $("#datatable-campaigns-list").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 11]
  }],
  "iDisplayLength": 30,
  "bLengthChange": false,
  'aaSorting': [[8, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-toggle="tooltip"]').tooltip();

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
    { "data": 'serial_no' },
    { "data": 'name' },
    { "data": 'status' },
    { "data": 'ctgry' },
    { "data": 'clks' },
    { "data": 'views' },
    { "data": 'st_dt' },
    { "data": 'end_dt' },
    { "data": 'created' },
    { "data": 'stats_clks' },
    { "data": 'stats_views' },
    //{ "data": 'status', "width": "7%" },
    { "data": 'action' }
  ],
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": "/campaign/ajax",
    complete: function (response) {
      window.scroll(0, 0);
    },
    error: function (jqXHR, textStatus, errorThrown) {
      clearCookieData();
      location.reload();
    }
  }

});

/**
 * FEEDBACK LISTING
 */
var table = $("#datatable-feedbacks-list").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 8]
  }],
  "iDisplayLength": 30,
  "bLengthChange": false,
  'aaSorting': [[4, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-toggle="tooltip"]').tooltip();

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
    { "data": 'serial_no' },
    { "data": 'category' },
    { "data": 'page_url' },
    { "data": 'description' },
    { "data": 'images', "width": '100px' },
    { "data": 'zira_url' },
    { "data": 'status' },
    // { "data": 'created'},
    { "data": 'updated' },
    { "data": 'action' }
  ],
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": "/feedback/ajax",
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
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 8]
  }],
  "iDisplayLength": 20,
  "bLengthChange": false,
  'aaSorting': [[4, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-toggle="tooltip"]').tooltip();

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
 *  DEVICES LISTING 
 * */
$("#devices-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -4, -9, -10, -11]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'device');
  },
  //  "pageLength": 5,
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/device/devicesajax",
    "data": function (json) { }
  }
});

/**
 *  VEHICLE TYPE LISTING 
 * */
$("#vehicle-types-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -4]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'vehicle_types');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/vehicle_type/vehicle_typesajax",
    "data": function (json) { }
  }
});

/**
 *  VEHICLE MAKE LISTING 
 * */
$("#vehicle-makes-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -5]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'vehicle_makes');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/vehicle_make/vehicle_makesajax",
    "data": function (json) { }
  },
  "language": {
    "search": "Search By Make Title:"
  }
});

/**
 *  VEHICLE MODELS LISTING 
 * */
$("#vehicle-models-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -6]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'vehicle_models');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/vehicle_model/vehicle_modelsajax",
    "data": function (json) { }
  },
  "language": {
    "search": "Search By Model Title:"
  }

});

/**
 *  VEHICLE VARIANTS LISTING 
 * */
$("#vehicle-variants-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -7]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'vehicle_variants');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/vehicle_variant/vehicle_variantsajax",
    "data": function (json) { }
  },
  "language": {
    "search": "Search By Variant Title:"
  }
});

/**
 *  VEHICLE LISTING 
 * */
$("#vehicles-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -4]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'vehicles');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/vehicle/vehiclesajax",
    "data": function (json) { }
  }
});

/**
 *  COLORS LISTING 
 * */
$("#colors-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -4]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'colors');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/color/colorsajax",
    "data": function (json) { }
  }
});

/**
 *  DRIVERS LISTING 
 * */
$("#datatable-buttons-3").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -4, -5, -7, -8]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'driver');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/driver/driversajax",
    "data": function (json) { }
  }
});

/**
 *  USERS LISTING 
 * */
var table = $("#datatable-users-list1").DataTable({
  "stateSave": true,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 8]
  }],
  "iDisplayLength": 30,
  "bLengthChange": false,
  'aaSorting': [[2, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-toggle="tooltip"]').tooltip();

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
    { "data": 'serial_no' },
    //{ "data": 'picture_url', "width": "10%" },
    { "data": 'role' },
    { "data": 'first_name' },
    { "data": 'last_name' },
    { "data": 'email' },
    { "data": 'news_letter_opt_in' },
    { "data": 'contact_number' },
    //{ "data": 'role', "width": "6%" },
    { "data": 'created_date' },
    { "data": 'check_box' },
    //{ "data": 'status', "width": "7%" },
    { "data": 'action' }
  ],
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": "/user/usersajax",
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

/**
*  TOPICS LISTING FROM NODEBB     
 * */
var table = $("#datatable-topics-list").DataTable({
  dom: "<'row'<'col-sm-12'f>>" +
    "<'row'<'col-sm-7 selected_img_count'i><'col-sm-5'p>>" +
    "<'row'<'col-sm-12'tr>>",
  "iDisplayLength": 30,
  "bStateSave": true,
  "stateSave": false,
  "ordering": false,
  'aaSorting': [[3, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-toggle="tooltip"]').tooltip();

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
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": "/topics/topicsajax",
    complete: function (response) {
      window.scroll(0, 0);
    },
    error: function (jqXHR, textStatus, errorThrown) {
      clearCookieData();
      location.reload();
    }
  }

});


/**
 *  CUSTOMERS LISTING 
 * */
var table = $("#datatable-customers-list").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -10, -11]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },
  "columns": [
    { "data": 'serial_no', "width": "5%" },
    { "data": 'picture_url', "width": "11%" },
    { "data": 'user_type', "width": "11%" },
    { "data": 'first_name', "width": "10%" },
    { "data": 'last_name', "width": "7%" },
    { "data": 'email', "width": "10%" },
    { "data": 'contact_number', "width": "6%" },
    { "data": 'created_date', "width": "14%" },
    { "data": 'device_count', "width": "5%" },
    { "data": 'status', "width": "7%" },
    { "data": 'action', "width": "20%" }
  ],
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/customer/customersajax"
  }
});

$('#datatable-customers-list tbody').on('click', 'a.details-control', function () {
  var tr = $(this).closest('tr');
  var row = table.row(tr);
  if (row.child.isShown()) {
    row.child.hide();
    tr.removeClass('shown');
    $(this).html('<i class="glyphicon glyphicon-chevron-down"></i>');
  }
  else {
    row.child(customer_list_format(row.data())).show();
    tr.addClass('shown');
    $(this).html('<i class="glyphicon glyphicon-chevron-up"></i>');
  }
});

function customer_list_format(data) {
  var deviceData = data.user_devices;
  var tableHtml = '';
  tableHtml += '<table class="table table-striped child-table-bordered child-table">';
  tableHtml += '<thead>';
  tableHtml += '<tr>';
  tableHtml += '<th width="10%">S.No</th>';
  tableHtml += '<th width="15%">' + data.LABEL_DEVICE_SN + '</th>';
  tableHtml += '<th width="10%">Device ID</th>';
  tableHtml += '<th width="30%">Device Name</th>';
  tableHtml += '<th width="15%">Status</th>';
  tableHtml += '<th width="20%">' + data.LABEL_MANUFACTURE_DATE + '</th>';
  tableHtml += '</tr>';
  tableHtml += '</thead>';
  tableHtml += '<tbody>';
  if (deviceData.length > 0) {
    for (var i = 0; i < deviceData.length; i++) {
      var s_no = i + 1;

      tableHtml += '<tr>';
      tableHtml += '<td>' + s_no + '</td>';
      tableHtml += '<td>' + deviceData[i].device_id + '</td>';
      tableHtml += '<td>' + deviceData[i].seq + '</td>';
      tableHtml += '<td>' + deviceData[i].device_name + '</td>';
      tableHtml += '<td style="text-transform:capitalize;">' + deviceData[i].status + '</td>';
      tableHtml += '<td>' + date_formate(deviceData[i].created) + '</td>';
      tableHtml += '</tr>';
    }
  } else {
    tableHtml += '<tr><td class="dataTables_empty" colspan="5">No data available in table</td></tr>';
  }
  tableHtml += '</tbody>';
  tableHtml += '</table>';
  return tableHtml;
}

/**
 *  STATIC PAGES LISTING 
 * */
$("#datatable-pages-list").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -3]
  }],
  'aaSorting': [[0, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/page/pagesajax",
  }
});

/**
 *  CONTACT US LISTING 
 * */
$("#datatable-contactus-list").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': ['nosort']
  }],
  'aaSorting': [[0, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/contact_us/contact_ussajax",
  }
});

/**
 *  MENU  LISTING 
 * */
$("#menus-datatable").DataTable({
  "stateSave": false,
  "pageLength": 50,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -3, -4]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'menu');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/menu/menusajax",
    "data": function (json) { }
  }
});

/**
*  ROLES  LISTING 
* */
$("#roles-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -3, -7]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'role');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/role/rolesajax",
    "data": function (json) { }
  }
});

/**
*  MENU CONFIG  LISTING 
* */
$("#menus-config-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -3, -4]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },
  'bPaginate': false,
  'bFilter': false,
  'bInfo': false,
  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'menu');
  }
});

/**
*  FAQ LISTING 
* */
$("#datatable-faqs-list").DataTable({
  "stateSave": false,
  "columns": [
    { "width": "5%" },
    { "width": "24%" },
    { "width": "40%" },
    { "width": "10%" },
    { "width": "10%" },
    { "width": "11%" }
  ],
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': ['nosort']
  }],
  'aaSorting': [[0, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/faq/faqsajax",
  }
});

/**
 *  TRIPS LISTING
 * */
$("#trips-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -3]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },
  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'trip');
  },
  "order": [[3, "desc"]],
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/trip/tripsajax",
    "data": function (json) { }
  }
});

/**
*  DEVICE MODELS LISTING 
* */
$("#device-models-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -4, -9, -10]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },
  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'device_models');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/device_model/device_modelsajax",
    "data": function (json) { }
  }
});

/**
*  SERVICE TYPE LISTING 
* */
$("#service-type-datatable").DataTable({
  "stateSave": false,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [-1, -2, -4]
  }],
  "initComplete": function (settings, json) {
    $("body").loading('stop')
  },

  'createdRow': function (row, data, dataIndex) {
    for (var i = 0; i <= dataIndex; i++) {
      $(row).attr('id', data[4]);
    }
    $(row).attr('model', 'colors');
  },
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/service_type/service_typesajax",
    "data": function (json) { }
  }
});
/**
 *  USERS LISTING 
 * */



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
  return $(window).height() * 60 / 100;
};

$('#datatable-images-list_length').on('change', function () {
  // localStorage.removeItem('rows_selected');
});

var tableImgs = $("#datatable-images-list").DataTable({
  dom: "<'row'<'col-sm-7 selected_img_count'i><'col-sm-5'p>>" +
    "<'row'<'col-sm-12'tr>>",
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
    { "width": "20px", "targets": 7 },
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
    { "width": "20px", "targets": 23 },
    { "width": "20px", "targets": 24 },
    { "width": "20px", "targets": 25 },
    { "width": "20px", "targets": 26 },
    { "width": "20px", "targets": 27 },
    { "width": "20px", "targets": 28 },
    { "width": "20px", "targets": 29 },
    { "width": "20px", "targets": 30 },
    { "width": "20px", "targets": 31 },
    { "width": "20px", "targets": 32 }
  ],
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 1, 2, 4, 14, 18, 27]
    // 'aTargets': [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28]
  }],
  "bLengthChange": false,
  "searching": false,
  'aaSorting': [[4, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-toggle="tooltip"]').tooltip();

  },
  'rowCallback': function (row, data, dataIndex) {
    // Get row ID 
    var rowId = $(data[0]).find('input').attr("data-index");
    // If row ID is in the list of selected row IDs
    if ($.inArray(rowId, rows_selected) !== -1) {
      $(row).find('input[type="checkbox"]').prop('checked', true);
      $(row).addClass('selected');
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

  if (this.checked) {
    $row.addClass('selected');
  } else {
    $row.removeClass('selected');
  }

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
        var hideFileds = [0, 1, 2, 3, 18, 19, 20, 21, 22, 23];
      } else if (ftname == 'experience') {
        var hideFileds = [0, 1, 2, 3, 13, 25, 26, 27, 28];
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


//gallery listing new
var tableImgss = $("#datatable-gallery-list-2").DataTable({
  dom: "<'row'<'col-sm-7 selected_img_count'i><'col-sm-5'p>>" +
    "<'row'<'col-sm-12'tr>>",
  "iDisplayLength": 31,
  "bStateSave": true,
  "fnStateSave": function (oSettings, oData) {
    localStorage.setItem('offersDataTables_gallery', JSON.stringify(oData));
  },
  "fnStateLoad": function (oSettings) {
    return JSON.parse(localStorage.getItem('offersDataTables_gallery'));
  },
  sScrollY: calcDataTableHeight(),
  scrollX: true,
  scrollCollapse: true,
  fixedColumns: {
    leftColumns: 4
  },
  // "stateSave": false,
  /*"columns": [
    { "width": "7%" },
    { "width": "12%" },
    { "width": "13%" },
    { "width": "9%" },
    { "width": "9%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "7%" },
    { "width": "12%" },
    { "width": "13%" },
    { "width": "9%" },
    { "width": "9%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    { "width": "12%" },
    
  ],*/
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 1, 2, 9, 22]
    // 'aTargets': [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28]
  }],
  'aaSorting': [[4, 'desc']],
  /*  "columnDefs": [
    { className: "bs-checkbox", "targets": [ 0 ] }
  ],*/
  'columnDefs': [
    {
      'aTargets': 0,
      'sClass': 'bs-checkbox'
    }
  ],
  "bLengthChange": false,
  'rowCallback': function (row, data, dataIndex) {
    // Get row ID
    var rowId = $(data[0]).find('input').attr("data-index");
    // If row ID is in the list of selected row IDs
    if ($.inArray(rowId, rows_selected) !== -1) {
      $(row).find('input[type="checkbox"]').prop('checked', true);
      $(row).addClass('selected');
    }
  },
  // images in modal box 
  "fnDrawCallback": function () {
    $(document).on("click", ".image-popup", function () {
      var $this = $(this);
      var gal_id = $this.attr('data-id');
      var header_image = $this.attr('data-img');
      var html_gallery_pop = '';
      html_gallery_pop = html_gallery_pop + '<div class="item active">';
      html_gallery_pop = html_gallery_pop + '<img src="' + header_image + '" alt="0 slide image"  width="100%">';
      html_gallery_pop = html_gallery_pop + '</div>';
      if (typeof gal_id != 'undefined') {
        $url = '/image/get-gallery-data';
        $.ajax({
          url: $url,
          type: 'POST',
          async: false,
          data: { gallary_id: gal_id },
          success: function (response) {
            var gallerySliderTitle = $('#gallery_title').val();
            $('.gallerySliderTitle').html('Gallery [' + gallerySliderTitle + ']');
            if (response.length > 0) {
              var count = response.length;
              var current_count = 0;
              record = response;
              $.each(response, function (i, record) {
                html_gallery_pop = html_gallery_pop + '<div class="item">';
                current_count = current_count + 1;
                html_gallery_pop = html_gallery_pop + '<img src="' + response[i].picture_458_url + '" alt="' + current_count + ' slide image"  width="100%">';
                html_gallery_pop = html_gallery_pop + '</div>';
              });
            }
            $('.gallerySlider').html(html_gallery_pop);
          }
        });
        setTimeout(function () {
          $('#viewGallerySec').modal('show');
        }, 300);
      }

    });
  },
  "processing": true,
  "serverSide": true,
  "responsive": true,

  "ajax": {
    "url": "/gallery/galleryajaxnew?user_id=" + $("#datatable-gallery-list-2").attr('data-userid') + '&is_gallery=' + $("#datatable-gallery-list-2").attr('data-isgallery'),
    "type": "POST",
    complete: function (response) {
      $(".DTFC_LeftHeadWrapper").find("#ckbCheckAll").prop('checked', false);
      var img_count = $(".img_count").html();
      var img_count_new = '0';
      if (typeof rows_selected != "undefined") {
        img_count_new = rows_selected.length;
      }
      if (typeof img_count == "undefined") {
        $(".dataTables_info").before('<div class="selected_img"><b>Selected: <span class="img_count">' + img_count_new + '</span> galleries</b></div>')
      }
      $('.dataTables_scrollBody').animate({
        scrollTop: 0
      }, 'slow');
      // $("#datatable-gallery-list-2_info").append('<small class="small_note">Note: Click any column heading to sort contents.</small>')
    },
    //"data": {'user_id':$("#datatable-images-list").attr('data-userid')}
    error: function (jqXHR, textStatus, errorThrown) {
      clearCookieData();
      location.reload();
    }
  }
});

// Handle click on checkbox
$('#datatable-gallery-list-2 tbody').on('click', 'input[type="checkbox"]', function (e) {
  var imgId = $(this).attr("data-index")
  var $row = $(this).closest('tr');

  // Get row data
  var data = tableImgss.row($row).data();

  // Get row ID
  var rowId = imgId;
  // Determine whether row ID is in the list of selected row IDs
  var index = $.inArray(rowId, rows_selected);

  // If checkbox is checked and row ID is not in list of selected row IDs
  if (this.checked && index === -1) {
    rows_selected.push(rowId);

    localStorage.setItem('rows_selected', JSON.stringify(rows_selected));

    // Otherwise, if checkbox is not checked and row ID is in list of selected row IDs
  } else if (!this.checked && index !== -1) {
    rows_selected.splice(index, 1);
    localStorage.setItem('rows_selected', JSON.stringify(rows_selected));
  }

  if (this.checked) {
    $row.addClass('selected');
  } else {
    $row.removeClass('selected');
  }

  // Update state of "Select all" control
  updateDataTableSelectAllCtrl(tableImgss);

  // Prevent click event from propagating to parent
  e.stopPropagation();
});


// Handle click on "Select all" control
$('thead input[name="checkAll"]', tableImgss.table().container()).on('click', function (e) {
  if (this.checked) {
    $('#datatable-gallery-list-2 tbody input[type="checkbox"]:not(:checked)').trigger('click');
  } else {
    $('#datatable-gallery-list-2 tbody input[type="checkbox"]:checked').trigger('click');
  }

  // Prevent click event from propagating to parent
  e.stopPropagation();
});

// Handle table draw event
tableImgss.on('draw', function () {
  // Update state of "Select all" control
  updateDataTableSelectAllCtrl(tableImgss);
});

//Hide Show Columns
$(document).on("click", ".ft_hideshow_2", function () {
  var this1 = $(this);
  setTimeout(function () {
    if (this1.hasClass('activate')) {
      localStorage.removeItem("ft_hideshow_2_local");
      $('.ft_hideshow_2').removeClass('activate');
      $('#datatable-gallery-list-2 th').each(function () {
        this1.css('display', 'table-cell');  // show all th
      });
      var columsLength = $('#datatable-gallery-list-2').dataTable().fnSettings().aoColumns.length;
      for (var i = 0; i < columsLength; i++) {
        tableImgss.column(i).visible(true, false);
        /* $('#datatable-gallery-list-2 th').each( function(){
           if(this1.attr('data-field') == i) {
             this1.css('display','table-cell'); // show required th
           }
         });*/
      }
      tableImgss.columns.adjust().draw(true);
    } else {
      $('.ft_hideshow_2').each(function () {
        this1.removeClass('activate');
      });
      this1.addClass('activate');
      var ftname = this1.attr('data-ftname');
      localStorage.setItem("ft_hideshow_2_local", ftname);
      //hide all colums
      var columsLength = $('#datatable-gallery-list-2').dataTable().fnSettings().aoColumns.length;
      for (var i = 0; i < columsLength; i++) {
        tableImgss.column(i).visible(false, false);
      }
      /* $('#datatable-gallery-list-2 th').each( function(){
         this1.css('display','none');  // hide all th
       });*/
      var ftname = this1.attr('data-ftname');
      if (ftname == 'controls') {
        var hideFileds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      } else if (ftname == 'metrics') {
        var hideFileds = [0, 1, 2, 3, 13, 14, 15, 16, 17, 18];
      } else if (ftname == 'experience') {
        var hideFileds = [0, 1, 2, 3, 8, 19, 20, 21, 22, 23];
      } else {
        var hideFileds = [0, 1, 2, 3];
      }
      if (hideFileds) {
        for (var i = 0; i < hideFileds.length; i++) {
          var hideFiledIndex = hideFileds[i];
          tableImgss.column(hideFiledIndex).visible(true);
          $('#datatable-gallery-list-2 th').each(function () {
            if (this1.attr('data-field') == hideFiledIndex) {
              this1.css('display', 'table-cell'); // show required th
            }
          });
        }
      }
    }
    $('#spinner').addClass('hide');
  }, 100);
  $('#spinner').removeClass('hide');
});




$("#datatable-images-report-list").DataTable({
  "stateSave": false,
  "columns": [
    { "width": "8%" },
    { "width": "20%" },
    { "width": "20%" },
    { "width": "15%" },
    { "width": "15%" },
    { "width": "22%" }
  ],
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 6]
  }],
  'aaSorting': [[0, 'desc']],
  "iDisplayLength": 30,
  "bLengthChange": false,
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-toggle="tooltip"]').tooltip();
    // images in modal box 

  },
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
  "processing": true,
  "serverSide": true,
  "ajax": {
    "url": "/image/report/imagesajax?user_id=" + $("#datatable-images-report-list").attr('data-userid'),
    complete: function (response) {
      window.scroll(0, 0)
    },
    //"data": {'user_id':$("#datatable-images-list").attr('data-userid')}
  }
});

$("#datatable-main-images-report-list").DataTable({
  "stateSave": false,
  "columns": [
    { "width": "8%" },
    { "width": "15%" },
    { "width": "15%" },
    { "width": "15%" },
    { "width": "15%" },
    { "width": "10%" },
    { "width": "15%" },
    { "width": "15%" },
    { "width": "10%" }
  ],
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 8]
  }],
  "iDisplayLength": 30,
  "bLengthChange": false,
  'aaSorting': [[0, 'desc']],
  "initComplete": function (settings, json) {
    $("body").loading('stop');
    $('[data-toggle="tooltip"]').tooltip();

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
  "processing": true,
  "serverSide": true,
  "responsive": true,
  "ajax": {
    "url": "/image/image-report/imagesajax",
    complete: function (response) {
      window.scroll(0, 0)
    },
    //"data": {'user_id':$("#datatable-images-list").attr('data-userid')}
    error: function (jqXHR, textStatus, errorThrown) {
      clearCookieData();
      location.reload();
    }
  }
});

/**
 *  USERS LISTING 
 * */
var table = $("#datatable-category-dimension-list").DataTable({
  "stateSave": true,
  'aoColumnDefs': [{
    'bSortable': false,
    'aTargets': [0, 3]
  }],
  "columns": [
    { "width": "100px", "targets": 0 },
    { "width": "80px", "targets": 1 },
    { "width": "80px", "targets": 2 },
    { "width": "90px", "targets": 3 }
  ],
  "iDisplayLength": 30,
  "bLengthChange": false,
  "bPaginate": false,
  "searching": true,
  "columns": [

    { "data": 'industries' },
    { "data": 'categories' },
    { "data": 'subcategories' },
    { "data": 'action' },

  ],
  "processing": true,
  "serverSide": false,
  "responsive": true,
  "initComplete": function (settings, json) {
    // Add search inputs to each column header after data is loaded
    $('#datatable-category-dimension-list thead tr').clone(true).appendTo('#datatable-category-dimension-list thead');

    $('#datatable-category-dimension-list thead tr:eq(1) th').each(function (i) {
      var title = $(this).text();
      $(this).html('<input type="text" placeholder="Search ' + title + '" />');

      $('input', this).on('keyup change clear', function () {
        if (table.column(i).search() !== this.value) {
          table
            .column(i)
            .search(this.value)
            .draw();
        }
      });
    });
  },
  "ajax": {
    "url": "/category/dimensionajax",
    complete: function (response) {
      window.scroll(0, 0);
      // checkDisableButton();
      var tableBody = $('#myTable tbody');
      tableBody.empty(); // Clear any existing data
      console.log(response);
      // Loop through the data and append rows to the table
      if (response.responseJSON.data.length > 0) {
        $.each(response.responseJSON.data, function (index, item) {
          var row = $('<tr>');
          row.append($('<td>').text(item.industries));
          row.append($('<td>').text(item.categories));
          row.append($('<td>').text(item.subcategories));
          row.append($('<td>').text(item.action));
          tableBody.append(row);
        });
      }
    },
    error: function (jqXHR, textStatus, errorThrown) {
      // clearCookieData();
      // location.reload();
    }
  }

});

//$("#datatable-gallery-list").DataTable({
//  "stateSave": false,
//  'aoColumnDefs': [{
//    'bSortable': false,
//    'aTargets': [-1, -3]
//  }],
//  'aaSorting': [[1, 'asc']],
//  "initComplete": function (settings, json) {
//    $("body").loading('stop')
//  },
//  "processing": true,
//  "serverSide": true,
//  "ajax": {
//    "url": "/gallery/gallerysajax/"+img_id,
//  }
//});

