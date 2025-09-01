/*$(document).ajaxStart(function () {
  $.blockUI({ message: '<h1><img src="../images/loader-ajax.gif"></h1>' });
});
$(document).ajaxStop(function() {
  $.unblockUI({});
});*/

var pageName = window.location.pathname.replace("/",'');
$(document).click(function(event) {
  //if you click on anything except the modal itself or the "open modal" link, close the modal
  if (!$(event.target).closest(".modal").length) {
    $("body").find(".modal").removeClass("visible");
  }
});
$(document).ready(function(){

    var create_gallery_ = getUrlParameter('gallery_create');
    if(create_gallery_ != '' && create_gallery_ == 'true') {
        var uri = window.location.href.toString();
        removeURLParameter(uri, 'gallery_create');
        $('#createGallery').modal('show');
    }

    function getUrlParameter(sParam) {
        var sPageURL = window.location.search.substring(1),
            sURLVariables = sPageURL.split('&'),
            sParameterName,
            i;

        for (i = 0; i < sURLVariables.length; i++) {
            sParameterName = sURLVariables[i].split('=');

            if (sParameterName[0] === sParam) {
                return sParameterName[1] === undefined ? true : decodeURIComponent(sParameterName[1]);
            }
        }
    };

    function removeURLParameter(url, parameter) {
        //prefer to use l.search if you have a location/link object
        var urlparts= url.split('?');
        if (urlparts.length>=2) {

            var prefix= encodeURIComponent(parameter)+'=';
            var pars= urlparts[1].split(/[&;]/g);

            //reverse iteration as may be destructive
            for (var i= pars.length; i-- > 0;) {
                //idiom for string.startsWith
                if (pars[i].lastIndexOf(prefix, 0) !== -1) {
                    pars.splice(i, 1);
                }
            }

            url= urlparts[0]+'?'+pars.join('&');
            // return url;
            window.history.replaceState({}, document.title, url);
        } else {
            // return url;
            window.history.replaceState({}, document.title, url);
        }
    }

    $("#submitButton").click(function() {
         
        
        var pros = encodeURIComponent($('#pros').val());
        var username = $('#username').val();
    
        var story_title = encodeURIComponent($('#story_title').val());
         
         
        $('#datatable-ads-list').DataTable().ajax.url("/adsimage/list-Ads?pros="+pros+'&username='+username+'&story_title='+story_title).load();
	 
    });

    $('#editTagsModal').on('show.bs.modal', function() {
        var counts_image = $(".checkBoxClass:checked").map(function(){
            return $(this).val();
          }).get();

          if(counts_image.length == 1){

            var selected = counts_image[0];
            fetch('/image/editImage?field=tags&image_id='+selected)
            .then(
                function(response) {
                    if (response.status !== 200) {
                        console.log('Looks like there was a problem. Status Code: ' + response.status);
                        return;
                    }

                    response.json().then(function(data) {
                            $('#tagPlaces').tagsinput('add', data.tags);
                    });
                }
            )
            .catch(function(err) {
                console.log('Fetch Error :-S', err);
            });
        }
    });
    $('#statusImagesPop').on('show.bs.modal', function() {
        var counts_image = $(".checkBoxClass:checked").map(function(){
            return $(this).val();
          }).get();

          if(counts_image.length == 1){

                var selected = counts_image[0];
                fetch('/image/editImage?field=image_status&image_id='+selected)
                .then(
                    function(response) {
                        if (response.status !== 200) {
                            console.log('Looks like there was a problem. Status Code: ' + response.status);
                            return;
                        }

                        response.json().then(function(data) {
                            $('select[name="imgage_status_pop"] option:selected').attr("selected",null);
                            $('select[name="imgage_status_pop"] option[value="'+data.image_status+'"]').attr("selected","selected");
                            $('select[name="imgage_status_pop"]').selectpicker('refresh');
                        });
                    }
                )
                .catch(function(err) {
                    console.log('Fetch Error :-S', err);
                });
            }
    });

    $('#editLabelsModal').on('show.bs.modal', function() {
        var counts_image = $(".checkBoxClass:checked").map(function(){
            return $(this).val();
          }).get();

          if(counts_image.length == 1){

            var selected = counts_image[0];
            fetch('/image/editImage?field=promotion_title&image_id='+selected)
            .then(
                function(response) {
                    if (response.status !== 200) {
                        console.log('Looks like there was a problem. Status Code: ' + response.status);
                        return;
                    }

                    response.json().then(function(data) {
                        $('#labels').val(data.promotion_title);
                    });
                }
            )
            .catch(function(err) {
                console.log('Fetch Error :-S', err);
            });
        }
    });
    var url_ = document.URL;
    var url_actions = url_.split("/");
    var referrer =  document.referrer;
    var referrer_action = referrer.split("/");
    if(referrer_action[3] !== url_actions[3] && performance.navigation.type != 1) {
        localStorage.removeItem("rows_selected");
        rows_selected = [];
    }
    if(url_actions[3] != 'image') {
        //call API for destroy sessaion
        localStorage.removeItem("offersDataTables_image");
        $url = '/image/unset-filter';
        $.ajax({
            url:$url,
            type:'POST',
            // async:false,
            success:function(response){}
        });
    }
    if(url_actions[3] != 'gallery') {
        localStorage.removeItem("offersDataTables_gallery");
    }
    if(url_actions[3] == 'image' || url_actions[3] == 'gallery') {

    } else {
        localStorage.clear();

    }

    if($('.customer-list').is(':visible')){
        var selected = $('#customer-list-selected').val();
        fetch('/ajax/customers?selected='+selected+'')
        .then(
            function(response) {
                if (response.status !== 200) {
                    console.log('Looks like there was a problem. Status Code: ' + response.status);
                    return;
                }
                response.json().then(function(data) {
                    var option  = `<option value="">Select Customer</option>`;
                    var selected = $('#customer-list-selected').val();
                    data.forEach(function(customer){
                        if(selected && selected == customer._id){
                            var op_select = 'selected';
                        } else {
                            var op_select = '';
                        }
                        option = option+`<option value="`+customer._id+`" `+op_select+` >`+customer.name+`</option>`;
                    });
                    $('.customer-list').html(option);
                });
            }
        )
        .catch(function(err) {
            console.log('Fetch Error :-S', err);
        });
    }

    if($('.vehicle-list').is(':visible')){
        //get all vehicle list
        fetch('/ajax/vehicles')
        .then(
            function(response) {
                if (response.status !== 200) {
                    console.log('Looks like there was a problem. Status Code: ' + response.status);
                    return;
                }
                // Examine the text in the response
                response.json().then(function(data) {
                    var option  = `<option value="">Select Vehicle</option>`;
                    var selected = $('#vehicle-list-selected').val();

                    data.forEach(function(vehicle){
                        if(selected && selected == vehicle._id){
                            var op_select = 'selected';
                        } else {
                            var op_select = '';
                        }
                        option = option+`<option value="`+vehicle._id+`" `+op_select+` >`+vehicle.vehicle_model_id.model_title_en+` (`+vehicle.plate_number+`) </option>`;
                    });
                    $('.vehicle-list').html(option);
                });
            }
        )
        .catch(function(err) {
            console.log('Fetch Error :-S', err);
        });
    }

    if($('.driver-list').is(':visible')){
        //get all drivers list
        fetch('/ajax/drivers')
        .then(
            function(response) {
                if (response.status !== 200) {
                    console.log('Looks like there was a problem. Status Code: ' + response.status);
                    return;
                }
                // Examine the text in the response
                response.json().then(function(data) {
                    var option  = `<option value="">Select Driver</option>`;
                    var selected = $('#driver-list-selected').val();

                    data.forEach(function(driver){
                        if(selected && selected == driver._id){
                            var op_select = 'selected';
                        } else {
                            var op_select = '';
                        }
                        option = option+`<option value="`+driver._id+`" `+op_select+` >`+driver.full_name+`</option>`;
                    });
                    $('.driver-list').html(option);
                });
            }
        )
        .catch(function(err) {
            console.log('Fetch Error :-S', err);
        });
    }

    if($('.role-list').is(':visible')){
        var selected = $('#role-list-selected').val();
        fetch('/ajax/roles?selected='+selected+'')
        .then(
            function(response) {
                if (response.status !== 200) {
                    console.log('Looks like there was a problem. Status Code: ' + response.status);
                    return;
                }
                response.json().then(function(data) {
                    var option  = `<option value="">Select Role</option>`;
                    var selected = $('#role-list-selected').val();
                    data.forEach(function(role){
                        if(selected && selected == role.slug){
                            var op_select = 'selected';
                        } else {
                            var op_select = '';
                        }
                        option = option+`<option value="`+role.slug+`" `+op_select+` >`+role.name+ ' ['+role.slug+']' +`</option>`;
                    });
                    $('.role-list').html(option);
                });
            }
        )
        .catch(function(err) {
            console.log('Fetch Error :-S', err);
        });
    }

    if($('.device-model-list').is(':visible')){
        var selected = $('#device-model-list-selected').val();
        fetch('/ajax/device_models?selected='+selected+'')
        .then(
            function(response) {
                if (response.status !== 200) {
                    console.log('Looks like there was a problem. Status Code: ' + response.status);
                    return;
                }
                response.json().then(function(data) {
                    var option  = `<option value="">Select Device Model</option>`;
                    var selected = $('#device-model-list-selected').val();
                    data.forEach(function(device_model){
                        if(selected && selected == device_model._id){
                            var op_select = 'selected';
                        } else {
                            var op_select = '';
                        }
                        option = option+`<option value="`+device_model._id+`" `+op_select+` >`+ device_model.device_model_title_en +`</option>`;
                    });
                    $('.device-model-list').html(option);
                });
            }
        )
        .catch(function(err) {
            console.log('Fetch Error :-S', err);
        });
    }

    if($('#country').is(':visible')){
        var country = $('#country_selected').val();
        var state   = $('#state_selected').val();
        if(country && state){
            getStates(country,state);
        }
        $('#country').change(function(){
            var country = $(this).val();
            $('#state').html(`<option value="">Select State</option>`);
            if(country){
                getStates(country);
            }
        });
    }
});

$(function() {
    // $(document).on('change','#ckbCheckAll',function(){
    //     if ($(this).prop("checked")){
    //         $(".checkBoxClass").not(':disabled').prop('checked',  true);
    //         $("#ckbCheckAll").prop('checked',  true);
    //     } else {
    //         $(".checkBoxClass").prop('checked', true);
    //         $("#ckbCheckAll").prop('checked',  false);
    //         $(".checkBoxClass").prop('checked',false);
    //     }
    // });

    $(document).on('click','.checkbox-custom',function(){
        var $this = $(this);
        // var fname = $this.find('input').val();
        if($this.find('input').prop('disabled')) {
            $('#alertPop .alert-text').html("Selected images have not been ‘Published’. Please try again after images are ‘Published’");
            $('#alertPop').modal('show');
        }
    });


    $(document).on('click','.checkboxHeader',function(){
        if ($('#ckbCheckAll').prop("checked")){
            //$(".checkBoxClass").not(':disabled').prop('checked',  true);
            $("#ckbCheckAll").prop('checked',  true);
        } else {
            $("#ckbCheckAll").prop('checked',  false);
           // $(".checkBoxClass").prop('checked',false);
        }
    });

    $(document).on("change", ".checkBoxClass", function() {
        if ($('.checkAllCls').is(":checked")){
            if(!$(this).is(":checked")) {
                $(".checkAllCls").prop('checked',  false);
            } else {
                if ($('.checkBoxClass:checked').length == ($('.checkBoxClass').length) / 2) {
                   $(".checkAllCls").prop('checked',  true);
                }
            }
        } else {
            if ($('.checkBoxClass:checked').length == ($('.checkBoxClass').length) / 2) {
               $(".checkAllCls").prop('checked',  true);
            }
        }
        if ($('.checkAll').is(":checked")){
            if(!$(this).is(":checked")) {
                $(".checkAll").prop('checked',  false);
            } else {
                if ($('.checkBoxClass:checked').length == ($('.checkBoxClass').length) / 2) {
                   $(".checkAll").prop('checked',  true);
                }
            }
        } else {
            if ($('.checkBoxClass:checked').length == ($('.checkBoxClass').length) / 2) {
               $(".checkAll").prop('checked',  true);
            }
        }


        //var checked_images = localStorage.getItem("checked_images");
        //checked_images = (typeof checked_images == "undefined" || checked_images == null) ? new Array(): checked_images;
        var index = $(this).attr("data-index");
        var img_count = Number($(".img_count").text());
        if (!$(this).prop("checked")){
           // checked_images.splice(index,1);
            img_count = img_count-1;
            $("#ckbCheckAll").prop("checked",false);
        }else{
            //checked_images.push(index);
            img_count = img_count+1;
        }
       // localStorage.setItem("checked_images",checked_images);
        $(".img_count").text(img_count);
    });

    $(document).on('change','#ckbCheckAll',function(){
        let status = $(this).prop('checked');
        $(".checkBoxClass").each(function() {
            $(this).prop('checked',status)
            setLocalStorage($(this).attr("data-index"),status);
        });
        setTimeout(() => {
            $(".img_count").text(rows_selected.length);
        }, 500);
    });

    $(document).on('change','#ckbCheckAll2',function(){
        $(".checkBoxClass2").prop('checked', $(this).prop('checked'));
    });

    $(document).on("change", ".checkBoxClass2", function() {
        if (!$(this).prop("checked")){
            $("#ckbCheckAll2").prop("checked",false);
        }
    });

    function setLocalStorage(id,checked){
        // Get row ID
        //var rowId = data[0];
        var rowId = id;

        // Determine whether row ID is in the list of selected row IDs
        var index = $.inArray(rowId, rows_selected);

        // If checkbox is checked and row ID is not in list of selected row IDs
        if(checked && index === -1){
            rows_selected.push(rowId);
            localStorage.setItem('rows_selected', JSON.stringify(rows_selected));

            // need to update in localstorage

        // Otherwise, if checkbox is not checked and row ID is in list of selected row IDs
        } else if (!checked && index !== -1){
            rows_selected.splice(index, 1);
            localStorage.setItem('rows_selected', JSON.stringify(rows_selected));
            //need to update in localstorage
        }
    }
    $(document).ready( function() {
        // setTimeout(() => {
        //     var totalImg = Number($(".img_count").text());
        //     $('.checkBoxClass').map(function(){
        //         if ($(this).prop("checked")){
        //             totalImg += 1;
        //         }else if(totalImg > 0){
        //             totalImg -= 1;
        //         }
        //     });
        //     $(".img_count").text(totalImg);
        // }, 3000);
    })

    $(document).on("click", ".openNotesPop", function() {
        var image_id = $(this).attr("data-id");
        $('#image_id').val(image_id);
        $url = '/image/get-notes';
        $.ajax({
            url:$url,
            type:'POST',
            async:false,
            data:{image_id:image_id},
            success:function(response){
                var html = '';
                if(response.status) {
                    if(response.data.notes) {
                        var actual_data = response.data.notes;
                        if(actual_data) {
                            var actual_data_arr = [];
                            //conver obj set to array for show reverse order
                            for( var name in actual_data ) {
                                actual_data_arr[name] = actual_data[name];
                            }
                            for (var i = actual_data_arr.length - 1; i >= 0; i--) {
                                var datas = actual_data_arr[i];
                                if(datas.description) {
                                    var notes_time = '';
                                    if(typeof datas.notes_date !== 'undefined') {
                                        if(datas.notes_date != '') {
                                            var dateNotes = new Date(datas.notes_date);
                                           // var notes_time =  moment(dateNotes).format('hh:mm a - MM/DD/YYYY');
                                            var notes_time=moment(datas.notes_date).subtract('8','hours').format('hh:mm a - MM/DD/YY');
                                        }
                                    }
                                    html = html + '<div class="notesBlock"><div><label>'+datas.author+'</label> . '+notes_time+'</div>';
                                    html = html + '<div class="notesDescription text-333"> '+datas.description+'</div></div>';
                                }
                            }
                        }
                    }
                }
                if(html == '') {
                    // html = html + '<div class="notesBlock"><label>Notes not added yet, Please add first note</label>';
                }
                $('.notes_all').html(html);
            }
        });
        $('#notesListModal').modal('show');
    });

    $(document).on("click", ".savenotesCancel", function() {
        $('#image_id').val('');
        $('#new_note').val('');
        $('#notesListModal').modal('hide');
    });

    $(document).on("click", ".savenotesSubmit", function() {
        var image_id = $('#image_id').val();
        var notes = $('#new_note').val();
        if(notes == '') {
            $('#notesListModal .error_span').css("display", "block");
            return false;
        } else {
            $url = '/image/add-notes';
            $.ajax({
                url:$url,
                type:'POST',
                data:{image_id:image_id, notes: notes},
                success:function(response){
                    $('.checkBoxClass:checked').map(function(){
                        $(this).prop("checked", false);
                    });
                   // location.reload();
                   $(`p[data-id="${image_id}"]`).text(notes);
                   $('#image_id').val('');
        $('#new_note').val('');
        $('#notesListModal').modal('hide');
                }
            });
        }
    });

        // code for pro notes popup 
        $(document).on("click", ".openProNotesPop", function() {
            var pro_id = $(this).attr("data-id");
            $('#pro_id').val(pro_id);
            $url = '/user/get-notes';
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{pro_id:pro_id},
                success:function(response){
                    var html = '';
                    if(response.status) {
                        if(response.data.notes) {
                            var actual_data = response.data.notes;
                            if(actual_data) {
                                var actual_data_arr = [];
                                //conver obj set to array for show reverse order
                                for( var name in actual_data ) {
                                    actual_data_arr[name] = actual_data[name];
                                }
                                for (var i = actual_data_arr.length - 1; i >= 0; i--) {
                                    var datas = actual_data_arr[i];
                                    if(datas.description) {
                                        var notes_time = '';
                                        if(typeof datas.notes_date !== 'undefined') {
                                            if(datas.notes_date != '') {
                                                var dateNotes = new Date(datas.notes_date);
                                               // var notes_time =  moment(dateNotes).format('hh:mm a - MM/DD/YYYY');
                                                var notes_time=moment(datas.notes_date).subtract('8','hours').format('hh:mm a - MM/DD/YY');
                                            }
                                        }
                                        html = html + '<div class="notesBlock"><div><label>'+datas.author+'</label> . '+notes_time+'</div>';
                                        html = html + '<div class="notesDescription text-333"> '+datas.description+'</div></div>';
                                    }
                                }
                            }
                        }
                    }
                    if(html == '') {
                        // html = html + '<div class="notesBlock"><label>Notes not added yet, Please add first note</label>';
                    }
                    $('.pronotes_all').html(html);
                }
            });
            $('#pronotesListModal').modal('show');
        });
    
        $(document).on("click", ".prosavenotesCancel", function() {
            $('#pro_id').val('');
            $('#new_note_pro').val('');
            $('#pronotesListModal').modal('hide');
        });
    
        $(document).on("click", ".prosavenotesSubmit", function() {
            var pro_id = $('#pro_id').val();
            var notes = $('#new_note_pro').val();
            if(notes == '') {
                $('#pronotesListModal .error_span').css("display", "block");
                return false;
            } else {
                $url = '/user/add-notes';
                $.ajax({
                    url:$url,
                    type:'POST',
                    data:{pro_id:pro_id, notes: notes},
                    success:function(response){
                        $('.checkBoxClass:checked').map(function(){
                            $(this).prop("checked", false);
                        });
                       // location.reload();
                       $(`p[data-id="${pro_id}"]`).text(notes);
                       $('#pro_id').val('');
            $('#new_note_pro').val('');
            $('#pronotesListModal').modal('hide');
                    }
                });
            }
        });

    //code for add images
    var _URL = window.URL || window.webkitURL;
    $(document).on("change", "#picture_image", function() {
        var files = event.target.files;
        var formData = new FormData();
        let isValid =  1;
        var file1, img;
        var key = 0;
        var filesName = [];
        if(event.target.files.length > 10){
            $("#picture_image").val('');
            $('#alertPop .alert-text').html("Please select max 10 image.");
            $('#alertPop').modal('show');
            return false;
        }
        $("#loaderImg").show();
        Object.keys(files).map((file) => {
            formData.append('file[]', files[file]);
            if(isValid === 1){
                if (files[file].type != 'image/jpeg' && files[file].type != 'image/png' && files[file].type != 'image/jpg') {
                    alert('Invalid image file, allowed formats are (jpeg, jpg, png).');
                    isValid = 0;
                    $("#loaderImg").hide();
                    return false;
                }else{
                    filesName.push(files[file].name);
                }
            }
        });
        var counter = 0;
        var alert_data = 0;
        for(var i = 0; i < this.files.length; i++) {
            var file = this.files[i];
            var img = new Image();
            img.onload = function() {
                counter++;
                /* if(this.width < 800 && alert_data === 0){
                    alert( "Image width should be minimum 800 px.");
                    isValid = 0;
                    alert_data++;
                    $("#loaderImg").hide();
                }    */
                if(files.length == counter && (isValid == 1)){
                    $("#loaderImg").after("<p class='loader_text'>Uploading...</p>");
                    $.ajax({
                        url:'/image/validate-add-images',
                        type:'POST',
                        data:{'file_names':filesName},
                        success:function(response){
                            if(response.status){
                                var $url = '/image/add-images';
                                $.ajax({
                                    url:$url,
                                    type:'POST',
                                    async:false,
                                    data:formData,
                                    contentType: false,
                                    processData: false,
                                    success:function(response){
                                        $('.checkBoxClass:checked').map(function(){
                                            $(this).prop("checked", false);
                                        });
                                        localStorage.removeItem("offersDataTables_image");
                                        localStorage.clear();
                                        setTimeout(function(){
                                            // $.unblockUI();
                                            $(".loader_text").remove();
                                            $("#loaderImg").hide();
                                            location.reload();
                                        }, 500);
                                    }
                                });
                            }else{
                                $("#picture_image").val('');
                                $(".loader_text").remove();
                                $("#loaderImg").hide();
                                $('#alertPop .alert-text').html(response.message);
                                $('#alertPop').modal('show');
                            }
                        }
                    });
                }
            };
            img.src = _URL.createObjectURL(file);
        }
        // $("#loaderImg").hide();
    });

    // Code for delete Images
    $(document).on("click", ".deleteImages", function(){
        /*var selected_checkboxs = $('.checkBoxClass:checked').map(function(){
          return $(this).val();
        });
        var checkIds = selected_checkboxs.get();*/
        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                checkIds.push(rowId);
            });
        }
        if(checkIds.length < 1) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else {
            $('#deleteImagesPop').modal('show');
        }
    });

    $(document).on("click", ".deleteNow", function(){

        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                checkIds.push(rowId);
            });
        }
        if(checkIds.length < 1) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else {
            var is_gallery_page = '';
            if($('#is_gallery_page').val()) {
                is_gallery_page = $('#is_gallery_page').val();
            }
            if(is_gallery_page) {
                $url = '/gallery/delete-multi';
            } else {
                $url = '/image/delete-multi';
            }
            $.ajax({
                url:$url,
                type:'POST',
                data:{checkIds:checkIds},
                success:function(response){
                    if(response.status == "true"){
                        localStorage.removeItem('rows_selected');
                    }
                    $('#deleteImagesPop').modal('hide');
                    // $('.checkBoxClass:checked').map(function(){
                    //     $(this).prop("checked", false);
                    // });
                    $("#alertPop").find('.modalBtns').attr('onclick', 'location.reload()');
                    $('#alertPop .alert-text').html(response.message);
                    $('#alertPop').modal('show');
                    // location.reload();
                }
            });
        }
    });

    // Code for change alert status of images
    $(document).on("click", ".setAlerts", function(){

        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                checkIds.push(rowId);
            });
        }
        if(checkIds.length < 1) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            // alert('Please select at least one image');
            return false;
        } else {
            var alertYes = '';
            var alertNo = '';
            $('.checkBoxClass:checked').map(function(){
                var alertType = $(this).closest('tr').find('td>span.is_alert').text();
                if(alertType == "On") {
                    alertYes = "On";
                }
                if(alertType == "Off") {
                    alertNo = "Off";
                }
            });
            var alertSetting = ((alertYes == "On" && alertNo == "Off")?"Mix":((alertYes == "On")?"On":"Off"));
            $("#resetImagesPop .modal-body").find("h4").text("Current setting: "+alertSetting);
            $('#resetImagesPop').modal('show');
        }
    })

    $(document).on("click", ".resetNow", function(){
        var statuss = $('#flag_val').val();
        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                checkIds.push(rowId);
            });
        }
        if(checkIds.length < 1) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else {
            var is_gallery_page = '';
            if($('#is_gallery_page').val()) {
                is_gallery_page = $('#is_gallery_page').val();
            }
            if(is_gallery_page) {
                $url = '/gallery/reset-alert';
            } else {
                $url = '/image/reset-alert';
            }
            $.ajax({
                url:$url,
                type:'POST',
                data:{checkIds:checkIds, statuss:statuss},
                success:function(response){
                    $('.checkBoxClass:checked').map(function(){
                         $(this).prop("checked", false);
                    });
                    location.reload();
                }
            });
        }
    });


    // Code for change status of images
    $(document).on("click", ".setStatus", function(){
        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                checkIds.push(rowId);
            });
        }
        if(checkIds.length < 1) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            // alert('Please select at least one image');
            return false;
        } else {
            $('#statusImagesPop').modal('show');
        }
    })

    // Code for change status of images
    $(document).on("click", ".editIndustry", function(){
        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                checkIds.push(rowId);
            });
        }
        if(checkIds.length < 1) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            // alert('Please select at least one image');
            return false;
        } else {
            $('#editIndustryPop').modal('show');
        }
    })

    $(document).on("click", ".updateIndustry", function(){
        var statuss = $('#edit_industry_pop').val();
        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                checkIds.push(rowId);
            });
        }
        if(checkIds.length < 1) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else {
            if(statuss == "") {
                $('#edit_industry_pop').parent().next().css("display", "block");
                return false;
            } else {
                var is_gallery_page = '';
                if($('#is_gallery_page').val()) {
                    is_gallery_page = $('#is_gallery_page').val();
                }
                if(is_gallery_page) {
                    $url = '/gallery/update-gallery-industry';
                } else {
                    $url = '/image/update-image-industry';
                }
                $.ajax({
                    url:$url,
                    type:'POST',
                    data:{checkIds:checkIds, statuss:statuss},
                    success:function(response){
                        $('.checkBoxClass:checked').map(function(){
                            $(this).prop("checked", false);
                        });
                        location.reload();
                    }
                });
            }
        }
    });

    $(document).on("click", ".statusChangeNow", function(){
        var statuss = $('#imgage_status_pop').val();
        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                checkIds.push(rowId);
            });
        }
        if(checkIds.length < 1) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else {
            if(statuss == "") {
                $('#statusImagesPop .error_span').css("display", "block");
                return false;
            } else {
                var is_gallery_page = '';
                if($('#is_gallery_page').val()) {
                    is_gallery_page = $('#is_gallery_page').val();
                }
                if(is_gallery_page) {
                    $url = '/gallery/update-gallery-status';
                } else {
                    $url = '/image/update-image-status';
                }
                $.ajax({
                    url:$url,
                    type:'POST',
                    data:{checkIds:checkIds, statuss:statuss},
                    success:function(response){
                        $('.checkBoxClass:checked').map(function(){
                            $(this).prop("checked", false);
                        });
                        location.reload();
                    }
                });
            }
        }
    });

    // Code for edit image tags
    $(document).on("click", ".editTags", function(){

        var editIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                editIds.push(rowId);
            });
        }
        if(editIds.length < 1 ) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else {
            var counts_tags = 0;
            $('.checkBoxClass:checked').map(function(){
                var selected_tags = $(this).closest('tr').find('td>div.tags_td').text();
                if(selected_tags) {
                    counts_tags = counts_tags + 1;
                }
            });
            if(counts_tags > 0) {
                //open here confirmation modal
                console.log("dsofhnlsaidnf")
                $("#alertPopTags .modal-body").text("One or more of the selected "+((pageName == 'gallery')?'galleries':'images')+" is already tagged. Cancel or Continue?");
                $('#alertPopTags').modal('show');
            } else {
                $('#editTagsModal').modal('show');
            }
        }
    });

    // Code for edit image external tags
    $(document).on("click", ".editExtTags", function(){
        var editIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                editIds.push(rowId);
            });
        }
        if(editIds.length < 1 ) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else {
            var counts_tags = 0;
            $('.checkBoxClass:checked').map(function(){
                var selected_tags = $(this).closest('tr').find('td>div.ext_tag').text();
                if(selected_tags) {
                    counts_tags = counts_tags + 1;
                }
            });
            if(counts_tags > 0) {
                //open here confirmation modal
                $("#alertPopExtTags .modal-body").text("One or more of the selected "+((pageName == 'gallery')?'galleries':'images')+" is already tagged. Cancel or Continue?");
                $('#alertPopExtTags').modal('show');
            } else {
                $('#editExtTagsModal').modal('show');
            }
        }
    });

    $(document).on("click", ".continueTag", function(){
        $('#alertPopTags').modal('hide');
        $('#editTagsModal').modal('show');
    });

    $(document).on("click", ".continueExtTag", function(){
        $('#alertPopExtTags').modal('hide');
        $('#editExtTagsModal').modal('show');
    });
    $(document).on("click", ".savetagsCancel", function(){
        $('#tagPlaces').val('');
    });

    $(document).on("click", ".saveExtTagsSubmit", function(){

        var editIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                editIds.push(rowId);
            });
        }
        var tags = $('#tagExtPlaces').val();
        //var tags = tagPlaces.replace(/,|_/g,' ');
        if(tags == '') {
            $('#tagExtPlaces').next().css("display", "block");
            return false;
        } else {
            var is_gallery_page = '';
            if($('#is_gallery_page').val()) {
                is_gallery_page = $('#is_gallery_page').val();
            }
            if(is_gallery_page) {
                $url = '/gallery/update-tags';
            } else {
                $url = '/image/update-tags';
            }
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{editIds:editIds, tagPlaces: tags,tag_type:'external'},
                success:function(response){
                    $('.checkBoxClass:checked').map(function(){
                        $(this).prop("checked", false);
                    });
                    location.reload();
                }
            });
        }
    });

    $(document).on("click", ".savetagsSubmit", function(){

        var editIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                editIds.push(rowId);
            });
        }
        var tags = $('#tagPlaces').val();
        //var tags = tagPlaces.replace(/,|_/g,' ');
        if(tags == '') {
            $('#editTagsModal .error_span').css("display", "block");
            return false;
        } else {
            var is_gallery_page = '';
            if($('#is_gallery_page').val()) {
                is_gallery_page = $('#is_gallery_page').val();
            }
            if(is_gallery_page) {
                $url = '/gallery/update-tags';
            } else {
                $url = '/image/update-tags';
            }
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{editIds:editIds, tagPlaces: tags,tag_type:'internal'},
                success:function(response){
                    $('.checkBoxClass:checked').map(function(){
                        $(this).prop("checked", false);
                    });
                    location.reload();
                }
            });
        }
    });
    // Code for edit image label
    $(document).on("click", ".editLabels", function(){

        var editIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                editIds.push(rowId);
            });
        }
        if(editIds.length < 1 ) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else {

            var counts_labels = 0;
            $('.checkBoxClass:checked').map(function(){
                var selected_labels = $(this).closest('tr').find('td>div.labels_td').text();
                if(selected_labels) {
                    counts_labels = counts_labels + 1;
                }
            });
            if(counts_labels > 0) {
                //open here confirmation modal
                $("#alertPoplabels .modal-body").text("One or more of the selected "+((pageName == 'gallery')?'galleries':'images')+" is already tagged. Cancel or Continue?");
                $('#alertPoplabels').modal('show');
            } else {
                $('#editLabelsModal').modal('show');
            }

        }
    });

    $(document).on("click", ".savelabelsCancel", function(){
        $('#labels').val('');
    });

    $(document).on("click", ".continueLabel", function(){
        $('#alertPoplabels').modal('hide');
        $('#editLabelsModal').modal('show');
    });

    $(document).on("click", ".savelabelsSubmit", function(){
        var editIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                editIds.push(rowId);
            });
        }
        var labels = $('#labels').val();
        labels = labels.trim();
        var is_gallery_page = '';
        if(labels == '') {
            $('#editLabelsModal .error_span').css("display", "block");
            return false;
        } else {
            if($('#is_gallery_page').val()) {
                is_gallery_page = $('#is_gallery_page').val();
            }
            if(is_gallery_page) {
                $url = '/gallery/update-labels';
            } else {
                $url = '/image/update-labels';
            }
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{editIds:editIds, labels: labels},
                success:function(response){
                    $('.checkBoxClass:checked').map(function(){
                        $(this).prop("checked", false);
                    });
                    location.reload();
                    // console.log(response);
                }
            });
        }
    });

    // Code for edit image form
    $(document).on("click", ".editImageForm", function(){
        var editIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                // var elements = $(rowId);
                // var found = $('.checkBoxClass', elements);
                editIds.push(rowId);
            });
        }
        if(editIds.length < 1 ) {
            $('#alertPop .alert-text').html("Please select 1 image to display the Form");
            $('#alertPop').modal('show');
            return false;
        } else if( editIds.length > 1 ) {
            $('#alertPop .alert-text').html("Please select only 1 image to display the Form");
            $('#alertPop').modal('show');
            return false;
        } else {
            var editId = editIds[0];
            window.location.href = 'image/edit/'+editId;
        }
    });

    $(document).on("click", ".createGalleryNext1", function(){
        $('#createGallery .error_span').text("");
        // validate-gallery-title
        var gallery_title_pop = $('#gallery_title_pop').val();
        if(gallery_title_pop == '') {
            $('#createGallery .error_span').text("The gallery name is required.");
            $('#createGallery .error_span').css("display", "block");
            return false;
        } else {
            $url = '/image/validate-gallery-title';
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{title:$('#gallery_title_pop').val()},
                success:function(response){
                    if(response.status == false){
                        $('#createGallery .error_span').text(response.message);
                        $('#createGallery .error_span').css("display", "block");
                    }else{
                        $('.checkBoxClass').map(function(){
                            var selected_status = $(this).closest('tr').find('td>div.img_status_td').text();
                            if(selected_status && selected_status != 'Published') {
                                $(this).prop("checked", false);
                                $(this).prop("disabled", true);
                            }
                        });

                        // set image status with published and reload the table.
                        // $("#status_drop_head option[value=Published]").attr('selected', 'selected');
                        var start_date = $('#start_date').val();
                        var end_date = $('#end_date').val();
                        rows_selected = [];
                        var qryStr = '&img_status=Published';
                        if(start_date != '' && end_date != '') {
                            qryStr = qryStr + '&start_date='+start_date+'&end_date='+end_date;
                        }
                        if( $('#is_last_day').val() == '1' ) {
                            qryStr = qryStr + '&is_last_day=1';
                        }
                        var searchStrings = $('#searchBox').val();
                        console.log('searchStrings: ', searchStrings);
                        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
                        console.log('searchString: ', searchString);
                        if(searchString != '') {
                            var search_criteria = $('#multi-select-demo').val();
                            var search_criteria = search_criteria.join('_');
                            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
                        }
                        $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();

                        $('.checkBoxClass').map(function(){
                            $(this).prop("checked", false);
                        });
                        $('.error_span').css("display", "none");
                        $('#gallery_title').val(gallery_title_pop);
                        $('.gallerySliderTitlefoot').html('<p>Select Images for Gallery [' + gallery_title_pop + ']: Step 2 of 4</p>');
                        $('#createGallery').modal('hide');
                        $('#gallerySteps2').show(1000);
                    }
                }
            })
        }
    });

    $(document).on("click", ".cancelCreateGallery", function(){
        $('#gallery_title').val('');
        $('#gallery_title_pop').val('');
    });

    $(document).on("click", ".createGalleryNext2", function(){
        $('.checkBoxClass').map(function(){
            var selected_status = $(this).closest('tr').find('td>div.img_status_td').text();
            if(selected_status && selected_status != 'Published') {
                $(this).prop("checked", false);
                $(this).prop("disabled", true);
            }
        });
        // $('#status_drop_head').val("Published");

        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                var elements = $(rowId);
                var found = $('.checkBoxClass', elements);
                var selected_id = found.attr('id');
                var selected_status1 = $('#'+rowId).closest('tr').find('td>div.img_status_td').text();
                // if(selected_status1 == "Published") {
                    checkIds.push(rowId);
                // } else {
                    // $('#'+selected_id).prop("checked", false);
                    // $('#'+selected_id).prop("disabled", true);
                    // rows_selected.splice(index);
                // }
            });
        }
        if(checkIds.length < 1) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else {
            $('#gallerySteps2').hide(1000);
            $url = '/image/get-images-gallery-list';
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{checkIds:checkIds},
                success:function(response){
                    var html = '';
                    var html_gallery_pop = '';
                    var gallerySliderTitle = $('#gallery_title').val();
                    $('.gallerySliderTitle').html('Gallery [' + gallerySliderTitle + ']');
                    if(response.length > 0) {
                        var count = response.length;
                        var current_count = 0;
                        record = response;
                        $.each(response, function (i, record) {
                            if(current_count == 0) {
                                html_gallery_pop = html_gallery_pop + '<div class="item active">';
                            } else {
                                html_gallery_pop = html_gallery_pop + '<div class="item">';
                            }
                            current_count = current_count + 1;
                            html_gallery_pop = html_gallery_pop + '<img src="'+response[i].picture_url+'" alt="'+current_count+' slide image"  width="100%">';
                            html_gallery_pop = html_gallery_pop + '</div>';

                            html = html + '<tr><td><div class="checkbox checkbox-custom"><input id="checkbox11'+current_count+'" class="checkBoxClass2" name="btSelectItem2[]" type="checkbox" value="'+response[i]._id+'" checked="" ><label for="checkbox11'+current_count+'"></label>';
                            html = html + '</div></td><td><img src="'+response[i].picture_thumb_url+'" alt="'+response[i].title+'" width="80"></td>';
                            html = html + '<td class="td_counts_seq">'+ current_count + ' of '+ count +'</td><td class="td_header_img">'+((i==0)?'Header':'')+'</td></tr>';

                        });
                    }
                    $('.sequenceImgTBody').html(html);
                    $('.gallerySlider').html(html_gallery_pop);
                }
            });
            setTimeout(function(){
                $('#sequenceImg').modal('show');
                $('#gallerySteps3').show(1000);
            }, 1000);
        }
    });

    $(document).on("click", ".showGallery", function(){
        var html_gallery_pop = '';
        let current_count = 0;
        $('.sequenceImgTBody tr').each(function (i) {
            if(current_count == 0) {
                html_gallery_pop = html_gallery_pop + '<div class="item active">';
            } else {
                html_gallery_pop = html_gallery_pop + '<div class="item">';
            }
            current_count = current_count + 1;
            html_gallery_pop = html_gallery_pop + '<img src="'+$(this).closest('tr').find('img').attr('src')+'" alt="'+current_count+' slide image"  width="100%">';
            html_gallery_pop = html_gallery_pop + '</div>';
        })
        $('.gallerySlider').html(html_gallery_pop);
        $('#viewGallery').modal('show');
    });

    $(document).on("click", ".backStep3", function(){
        $('#sequenceImg').modal('hide');
        $('#viewGallery').modal('hide');
        $('#gallerySteps3').hide(1000);
        setTimeout(function(){
            $('#gallerySteps2').show(1000);
        }, 1000);
    });

    $(document).on("click", ".backStep2", function(){
        $('#gallerySteps2').hide(1000);
        $('#gallery_title').val('');
        localStorage.removeItem("rows_selected");
        setTimeout(function(){
            $('#createGallery').modal('show');
            // $('#gallerySteps2').show(1000);
        }, 1000);
    });

    //finally save Gallery
    $(document).on("click", ".save-gallery", function(){
        // $('#gallery_title').val('');
        // $('#gallery_title_pop').val('');
        $('.gallerySteps').hide(1000);
        $('#sequenceImg').modal('hide');
        $('#viewGallery').modal('hide');
        var gallery_title = $('#gallery_title').val();
        $('.checkBoxClass').map(function(){
            var selected_status = $(this).closest('tr').find('td>div.img_status_td').text();
            if(selected_status && selected_status != 'Published') {
                $(this).prop("checked", false);
                $(this).prop("disabled", true);
            }
        });

        /*var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                var elements = $(rowId);
                var found = $('.checkBoxClass', elements);
                var selected_id = found.attr('id');
                var selected_status1 = $('#'+selected_id).closest('tr').find('td>div.img_status_td').text();
                // if(selected_status1 == "Published") {
                    checkIds.push(found.val());
                // } else {
                //     $('#'+selected_id).prop("checked", false);
                //     $('#'+selected_id).prop("disabled", true);
                //     rows_selected.splice(index, 1);
                // }
            });
        }*/
        var selected_checkboxs = $('.checkBoxClass2:checked').map(function(){
          return $(this).val();
        });
        var checkIds = selected_checkboxs.get();
        console.log(checkIds);
        if(checkIds.length > 0) {
            $url = '/image/save-gallery';
            $.ajax({
                url:$url,
                type:'POST',
                data:{gallery_title : gallery_title, checkIds: checkIds},
                success:function(response){
                    $('.gallerySteps').hide(1000);
                    $('#sequenceImg').modal('hide');
                    $('#viewGallery').modal('hide');
                    $('#gallery_title').val('');

                    var selected_checkboxss = $('.checkBoxClass').map(function(){
                        $(this).prop("checked", false);
                        $(this).prop("disabled", false);
                    });
                    setTimeout(function(){
                        // $('#saveGallSuccess').modal('show');
                        if(response.status == 'true') {
                            window.location.replace("/gallery");
                        } else {
                            location.reload();
                        }

                    }, 800);

                }
            });
        } else {
            $('#alertPop .alert-text').html("Unable to create gallery. Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            $(this).prop("checked", false);
            $(this).prop("disabled", false);
            $('#gallery_title').val('');
            return false;
        }
    });

    //finally add images to Gallery
    $(document).on("click", ".addImagesToGallery", function(){

        var gallery_id = $('#gallery_id').val();
        $('.checkBoxClass').map(function(){
            var selected_status = $(this).closest('tr').find('td>div.img_status_td').text();
            if(selected_status && selected_status != 'Published') {
                $(this).prop("checked", false);
                $(this).prop("disabled", true);
            }
        });

        var checkIds = [];
        if(rows_selected.length>0) {
            $.each(rows_selected, function(index, rowId){
                checkIds.push(rowId);
            });
        }
        if(checkIds.length > 0) {
            $("#loaderImg").show();
            $url = '/image/get-images-gallery-list';
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{checkIds:checkIds},
                success:function(response){
                    var html = '';
                    var html_gallery_pop = '';
                    var gallerySliderTitle = $('#gallery_title').val();
                    $('.gallerySliderTitle').html('Gallery [' + gallerySliderTitle + ']');
                    if(response.length > 0) {
                        var count = response.length;
                        var current_count = 0;
                        record = response;
                        $.each(response, function (i, record) {
                            if(current_count == 0) {
                                html_gallery_pop = html_gallery_pop + '<div class="item active">';
                            } else {
                                html_gallery_pop = html_gallery_pop + '<div class="item">';
                            }
                            current_count = current_count + 1;
                            html = html + '<tr><td><a href="'+response[i].picture_url+'" title="Image" class="image-popup"><img src="'+response[i].picture_thumb_url+'" alt="" width="80"></a></td><td style="display:none">IM-'+response[i].seq+'</td><td class="td_counts_seq">'+ current_count + ' of '+ count +'</td>';
                            html = html + '<td class="td_del_gal"><input id="main_image_id'+current_count+'" class="main_image_id" name="main_image_ids[]" type="hidden" value="'+response[i]._id+'"><input id="gallery_pic'+current_count+'" class="gallery_pic" name="gallery_pic[]" type="hidden" value="'+response[i].picture+'"><input id="gallery_id'+current_count+'" class="gallery_id" name="gallery_id[]" type="hidden" value="'+response[i]._id+'"><input class="order_no" type="hidden" name="order_no[]" id="order_no'+current_count+'" value="'+current_count+'"><input class="is_delete_flag" type="hidden" name="is_delete_flag[]" id="is_delete_flag'+current_count+'" value="false">';
                            html = html + '<a href="'+response[i].picture_url+'" title="Image" class="image-popup btn btn-xs btn-icon btn-xs waves-effect btn-success waves-light "><i class="glyphicon glyphicon-eye-open"></i></a><a href="javascript:void(0);" class="btn btn-xs btn-icon btn-xs waves-effect btn-danger waves-light delete_gal_item_button" data-bs-toggle="tooltip" data-id="'+response[i]._id+'"><i class="glyphicon glyphicon-trash"></i></a></td></tr>';
                        });
                    }
                    localStorage.setItem('htmlDataAddGallery',html)
                     var selected_checkboxss = $('.checkBoxClass').map(function(){
                        $(this).prop("checked", false);
                        $(this).prop("disabled", false);
                    });

                    window.location.replace("/gallery/edit/"+gallery_id);
                    // $('.sequenceImgTBody').html(html);
                    // $('.gallerySlider').html(html_gallery_pop);
                }
            });
        } else {
            $('#alertPop .alert-text').html("Unable to add images. Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            $(this).prop("checked", false);
            $(this).prop("disabled", false);
            $('#gallery_title').val('');
            return false;
        }
    });


    $(document).on("click", "#viewsFilterAll", function(){
        $(".dropdown_view_filter ul>li>a.active").removeClass("active");
        $(this).addClass('active');
        //var new_html = 'Views (All) ';
        //$('.dropdown_view_filter span.filterName').text(new_html);
        var qryStr = '&is_all_filter=1';

        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
            $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
        $('#is_banner').val('');
        $('#is_organic').val('');
        $('#is_adactive').val('');

    });

    $(document).on("click", "#viewsFilterWithoutTitle", function(){

        $(".dropdown_view_filter >ul>li>a.active").removeClass("active");
        $(this).addClass('active');
        var new_html = 'Images without Title ';
        //$('.dropdown_view_filter span.filterName').text(new_html);

        var start_date = $('#start_date').val();
        var end_date = $('#end_date').val();
        var qryStr = '&is_without_title=1';
        if(start_date != '' && end_date != '') {
            qryStr = qryStr + '&start_date='+start_date+'&end_date='+end_date;
        }
        if( $('#is_last_day').val() == '1' ) {
            qryStr = qryStr + '&is_last_day=1';
        }
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
           $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
    });


    $(document).on("click", "#viewsFilterStaging", function(){

        $(".dropdown_view_filter >ul>li>a.active").removeClass("active");
        $(this).addClass('active');
        var new_html = 'Images - staging ';
        //$('.dropdown_view_filter span.filterName').text(new_html);

        var start_date = $('#start_date').val();
        var end_date = $('#end_date').val();
        var qryStr = '&is_staging=1';
        if(start_date != '' && end_date != '') {
            qryStr = qryStr + '&start_date='+start_date+'&end_date='+end_date;
        }
        if( $('#is_last_day').val() == '1' ) {
            qryStr = qryStr + '&is_last_day=1';
        }
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
           $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
    });


    // Initialize selected values as an object
    var selectedValues = {
        userType: 'all',
        img_status: 'all',
        is_banner: 'all'
    };

    // Function to update selected value and send data to the server immediately
    function updateSelectedValueAndSendData(dropdownId, value) {
        selectedValues[dropdownId] = value;  // Update selected value

        console.log(selectedValues);
 
        // Send data to the server immediately after the value is updated
       sendData(selectedValues);
    }

    // Listen for clicks on dropdown1
    $('#userType .dropdown-option').click(function() {
        $("#userType >li>a.active").removeClass("active");
        $(this).addClass('active');
        var value = $(this).data('value');
        $("#userValue").text(value);
        updateSelectedValueAndSendData('userType', value);  // Update value and send data immediately
    });

    // Listen for clicks on dropdown2
    $('#img_status .dropdown-option').click(function() {
        $("#img_status >li>a.active").removeClass("active");
        $(this).addClass('active');
        var value = $(this).data('value');
        $("#imageValue").text(value);
        updateSelectedValueAndSendData('img_status', value);  // Update value and send data immediately
    });

    // Listen for clicks on dropdown3
    $('#is_banner .dropdown-option').click(function() {
        $("#is_banner >li>a.active").removeClass("active");
        $(this).addClass('active');
        var value = $(this).data('value');
        if(value=='1'){

            $("#ratioValue").text('Banner');
        }
        if(value=='2'){

            $("#ratioValue").text("Standard");
        }
      
        updateSelectedValueAndSendData('is_banner', value);  // Update value and send data immediately
    });

    function sendData(selectedValues){

       
 
        var qryStr = $.param(selectedValues);

        
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
           $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+'&'+qryStr).load();
        }
       
    };

    // Listen for clicks on dropdown1
    $('#statusType').change(function() {
         var value = $(this).val();//('value');
        //userValue").text(value);
        var userTypeFeedback=$('#userTypeFeedback').val();
        $('#datatable-feedbacks-list').DataTable().ajax.url("/feedback/ajax?statusType="+value+"&userType="+userTypeFeedback).load();
    });

    $('#userTypeFeedback').change(function() {
        var value = $(this).val();//('value');
       //userValue").text(value);
       var statusType=$('#statusType').val();
       $('#datatable-feedbacks-list').DataTable().ajax.url("/feedback/ajax?statusType="+statusType+"&userType="+value).load();
   });

     

 

    $(document).on("click", "#viewsFilterBanner", function(){

        $(".dropdown_view_filter >ul>li>a.active").removeClass("active");
        $(this).addClass('active');
        var new_html = 'Banners ';
        //$('.dropdown_view_filter span.filterName').text(new_html);

        var start_date = $('#start_date').val();
        var end_date = $('#end_date').val();
        var qryStr = '&is_banner=1';
        if(start_date != '' && end_date != '') {
            qryStr = qryStr + '&start_date='+start_date+'&end_date='+end_date;
        }
        if( $('#is_last_day').val() == '1' ) {
            qryStr = qryStr + '&is_last_day=1';
        }
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
           $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
        $('#is_banner').val('1');
    });

    $(document).on("click", "#viewsFilterXP", function(){

        $(".dropdown_view_filter >ul>li>a.active").removeClass("active");
        $(this).addClass('active');
        var new_html = 'Banners ';
        //$('.dropdown_view_filter span.filterName').text(new_html);

        var start_date = $('#start_date').val();
        var end_date = $('#end_date').val();
        var qryStr = '&is_xp=1';
        if(start_date != '' && end_date != '') {
            qryStr = qryStr + '&start_date='+start_date+'&end_date='+end_date;
        }
        if( $('#is_last_day').val() == '1' ) {
            qryStr = qryStr + '&is_last_day=1';
        }
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
           $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
        $('#is_xp').val('1');
    });

    $(document).on("click", "#viewsFilterOrganic", function(){
        $(".dropdown_view_filter >ul>li>a.active").removeClass("active");
        $(this).addClass('active');
        var new_html = 'Organic Images ';
        //$('.dropdown_view_filter span.filterName').text(new_html);

        var start_date = $('#start_date').val();
        var end_date = $('#end_date').val();
        var qryStr = '&is_organic=1';
        if(start_date != '' && end_date != '') {
            qryStr = qryStr + '&start_date='+start_date+'&end_date='+end_date;
        }
        if( $('#is_last_day').val() == '1' ) {
            qryStr = qryStr + '&is_last_day=1';
        }
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
            $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
        $('#is_organic').val('1');
    });

    $(document).on("click", "#viewsFilterAdActive", function(){
        $(".dropdown_view_filter >ul>li>a.active").removeClass("active");
        $(this).addClass('active');
        var new_html = 'Active Ads ';
        //$('.dropdown_view_filter span.filterName').text(new_html);
        var start_date = $('#start_date').val();
        var end_date = $('#end_date').val();
        var qryStr = '&is_adactive=1';
        if(start_date != '' && end_date != '') {
            qryStr = qryStr + '&start_date='+start_date+'&end_date='+end_date;
        }
        if( $('#is_last_day').val() == '1' ) {
            qryStr = qryStr + '&is_last_day=1';
        }
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
            $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
        $('#is_adactive').val('1');
    });

    $(document).on("click", ".Last24HrsData", function(){
        var qryStr = '&is_last_day=1';
        $('#is_last_day').val('1');
        $('#start_date').val('');
        $('#end_date').val('');
        if( $('#is_banner').val() == '1' ) {
            qryStr = qryStr + '&is_banner=1';
        }
        if( $('#is_organic').val() == '1' ) {
            qryStr = qryStr + '&is_organic=1';
        }
        if( $('#is_adactive').val() == '1' ) {
            qryStr = qryStr + '&is_adactive=1';
        }
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        console.log(qryStr)
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
            $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
    });

    $(document).on("click", ".imagesWithIssues", function(){
        var qryStr = '&images_with_issues=1';
        $('#start_date').val('');
        $('#end_date').val('');
        if( $('#is_banner').val() == '1' ) {
            qryStr = qryStr + '&is_banner=1';
        }
        if( $('#is_organic').val() == '1' ) {
            qryStr = qryStr + '&is_organic=1';
        }
        if( $('#is_adactive').val() == '1' ) {
            qryStr = qryStr + '&is_adactive=1';
        }
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        console.log(qryStr)
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
            $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
    });

    $(document).on("change", "#status_drop_head", function(){
        var start_date = $('#start_date').val();
        var end_date = $('#end_date').val();
        // rows_selected = [];
        var status=$(this).val();
        if(status == "") {
            var qryStr = '&img_status=all';
        } else {
            var qryStr = '&img_status='+status;
        }
        if(start_date != '' && end_date != '') {
            qryStr = qryStr + '&start_date='+start_date+'&end_date='+end_date;
        }
        if( $('#is_last_day').val() == '1' ) {
            qryStr = qryStr + '&is_last_day=1';
        }
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        if(searchString != '') {
            var search_criteria = $('#multi-select-demo').val();
            var search_criteria = search_criteria.join('_');
            qryStr = qryStr + '&search_criteria='+search_criteria+'&search_string='+searchString;
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
            $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
        $('#is_organic').val('1');
        $(this).val('');
    });

    //Search Functionality
    $("#searchBox1").click(function(){
        var searchStrings = $('#searchBox').val();
        var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
        $('#searchBox').val(searchString);
        var search_criteria = $('#multi-select-demo').val();
        var search_criteria = search_criteria.join('_');
        var start_date = $('#start_date').val();
        var end_date = $('#end_date').val();
        var qryStr = '&search_criteria='+search_criteria+'&search_string='+searchString;
        if(start_date != '' && end_date != '') {
            qryStr = qryStr + '&start_date='+start_date+'&end_date='+end_date;
        }
        if( $('#is_last_day').val() == '1' ) {
            qryStr = qryStr + '&is_last_day=1';
        }
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        // alert(is_gallery_page);
        if(is_gallery_page) {
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        } else {
            $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?user_id="+$("#datatable-images-list").attr('data-userid')+'&is_gallery='+$("#datatable-images-list").attr('data-isgallery')+qryStr).load();
        }
    });
    
        //Search Functionality
        $("#searchBoxCategory1").click(function(){
            var searchStrings = $('#searchBoxCategory').val();
            var searchString = searchStrings.replace(/[^\w-\._\ ()]/gi, '');
            $('#searchBoxCategory').val(searchString);
             var search_criteria ='all';
         
            var queryString = $.param({
                search_criteria,
                search_string:searchString
            });

            var url = "/category/ajax?" + queryString;
          
            $('#datatable-category-list').DataTable().ajax.url(url).load();
        });
    // Code for edit gallery form
    $(document).on("click", ".editGalleryFormm", function(){
        var selected_checkboxs = $('.checkBoxClass:checked').map(function(){
          return $(this).val();
        });
        var editIds = selected_checkboxs.get();
        if(editIds.length < 1 ) {
            $('#alertPop .alert-text').html("Please select 1 image to display the Form");
            $('#alertPop').modal('show');
            return false;
        } else if( editIds.length > 1 ) {
            $('#alertPop .alert-text').html("Please select only 1 image to display the Form");
            $('#alertPop').modal('show');
            return false;
        } else {
            var editId = editIds[0];
            window.location.href = "gallery/edit/"+editId;

            /*$url = '/image/get-image-detail';
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{image_id:editId},
                success:function(response){
                    $('#gallery_name').val(response.title);
                }
            });

            $url = '/gallery/get-images-edit-gallery';
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{image_id:editId},
                success:function(response){
                    var html = '';
                    $('#image_id').val(editId);
                    var add_images_url = '/image?gallery_id='+editId;
                    $('.add_images_url').attr('href', add_images_url);
                    if(response.length > 0) {
                        var count = response.length;
                        var current_count = 0;
                        record = response;
                        $.each(response, function (i, record) {
                            current_count = current_count + 1;
                            // html = html + '<td><div class="checkbox checkbox-custom"><label for="checkbox11'+current_count+'"></label>';
                            html = html + '<tr><td><img src="/uploads/thumb/'+response[i].picture+'" alt="'+response[i].title+'" width="80"></td>';
                            html = html + '<td class="td_counts_seq">'+ current_count + ' of '+ count +'</td><td>'+response[i].title+'<input id="gallery_id'+current_count+'" class="gallery_id" name="gallery_id[]" type="hidden" value="'+response[i]._id+'" ><input class="order_no" type="hidden" name="order_no[]" id="order_no'+current_count+'" value="'+ current_count + '"></td>';
                            html = html + '<td class="td_del_gal"><input class="is_delete_flag" type="hidden" name="is_delete_flag[]" id="is_delete_flag'+current_count+'" value="'+false+'"><a href="javascript:void(0);" class="btn btn-icon btn-xs waves-effect btn-danger waves-light delete_gal_item_button" data-bs-toggle="tooltip" data-id="'+response[i]._id+'"><i class="glyphicon glyphicon-trash"></i></a></td>';
                            html = html + '</tr>';
                        });
                    } else {
                        html = html + '<label>No Images found </label>';
                    }
                    $('.sequenceImgTBody').html(html);

                }
            });
            $('#sequenceImgEdit').modal('show');*/
        }
    });

    $(document).on("click", ".edit_gallery", function(){
        var image_id = $(this).attr("data-id");
        var gallery_title = $(this).attr("data-title");
        $url = '/gallery/get-images-edit-gallery';
        $.ajax({
            url:$url,
            type:'POST',
            async:false,
            data:{image_id:image_id},
            success:function(response){
                var html = '';
                $('#gallery_name').val(gallery_title);
                $('#image_id').val(image_id);
                var add_images_url = '/image?gallery_id='+image_id;
                $('.add_images_url').attr('href', add_images_url);
                if(response.length > 0) {
                    var count = response.length;
                    var current_count = 0;
                    record = response;
                    $.each(response, function (i, record) {
                        current_count = current_count + 1;
                        // html = html + '<td><div class="checkbox checkbox-custom"><label for="checkbox11'+current_count+'"></label>';
                        html = html + '<tr><td><img src="'+response[i].picture_thumb_url+'" alt="'+response[i].title+'" width="80"></td>';
                        html = html + '<td class="td_counts_seq">'+ current_count + ' of '+ count +'</td><td>'+response[i].title+'<input id="gallery_id'+current_count+'" class="gallery_id" name="gallery_id[]" type="hidden" value="'+response[i]._id+'" ><input class="order_no" type="hidden" name="order_no[]" id="order_no'+current_count+'" value="'+ current_count + '"></td>';
                        html = html + '<td class="td_del_gal"><input class="is_delete_flag" type="hidden" name="is_delete_flag[]" id="is_delete_flag'+current_count+'" value="'+false+'"><a href="javascript:void(0);" class="btn btn-icon btn-xs waves-effect btn-danger waves-light delete_gal_item_button" data-bs-toggle="tooltip" data-id="'+response[i]._id+'"><i class="glyphicon glyphicon-trash"></i></a></td>';
                        html = html + '</tr>';
                    });
                } else {
                    html = html + '<label>No Images found </label>';
                }
                $('.sequenceImgTBody').html(html);

            }
        });
        $('#sequenceImgEdit').modal('show');

    });

    $(document).on("click", ".delete_gal_item_button", function(){
        var image_id = $(this).attr("data-id");
        var tmp_class = "rm_tr_"+image_id;
        $('#gal_img_id').val(image_id);
        $('#gal_img_id_cls').val(tmp_class);
        $(this).closest('tr').addClass(tmp_class);
        $('#deleteGalleryImgPop').modal('show');

    });

    $(document).on("click", ".deleteNowGalImg", function(){
        var gal_img_id = $('#gal_img_id').val();
        var tmp_class = $('#gal_img_id_cls').val();
        var count = $('td.td_counts_seq').parent().length;
        if(gal_img_id) {

            $url = '/gallery/delete-image';
            $.ajax({
                url:$url,
                type:'POST',
                data:{image_id:gal_img_id},
                success:function(response){
                    $('.'+tmp_class).remove();
                    resetGalleryOrder();
                }
            });
        }
        $('#deleteGalleryImgPop').modal('hide');

    });

    function resetGalleryOrder(){
        var count = $('td.td_counts_seq').parent().length;
        $('td.td_counts_seq').parent().each(function (i) {
            var current_count = i+1;
            if(current_count == 1) {
                $(this).children('td.td_counts_seq').html(current_count + ' of ' + count + ' H ');
            } else {
                $(this).children('td.td_counts_seq').html(current_count + ' of ' + count);
            }
        });

        $('td .order_no').parent().each(function (e) {
            var current_count = e+1;
            $(this).children('td .order_no').val(current_count);
        });
    }

    /*$(document).on("click", ".delete_gal_item_button1", function(){
        var image_id = $(this).attr("data-id");
        $(this).closest('tr').remove();
        $(this).closest('tr').css('display','none');
        $(this).closest('tr').addClass('deleted');
        $(this).closest('td').attr("data-delId",image_id);
        $(this).closest('td').find("input[name='is_delete_flag[]']").val(true);
    });*/

    $(document).on("click", ".updateGalleryNow", function(){
        var image_id = $('#image_id').val();
        var gallery_title = $('#gallery_name').val();

        var category = $('#category').val();
        var tags_internal = $('#tags_internal').val();
        var tags_external = $('#tags_external').val();
        var is_alert = $('#is_alert').val();
        var image_status = $('#image_status').val();
        var image_type = $('#image_type').val();
        var is_promotion = $("input[name='is_promotion']:checked").val();
        var ad_campaign_type = $('#ad_campaign_type').val();
        var label = $('#label').val();
        var label_link = $('#label_link').val();
        var author = $('#author').val();
        var comments = $('#comments').val();
        var subject = $('#subject').val();
        var description = $('#description').val();

        if(gallery_title == '') {
            $('.g_title_class .error_span').css('display', 'block');
        } else {
            $('.g_title_class .error_span').css('display', 'none');
            var order_no = $('.order_no').map(function(){
              return $(this).val();
            });
            var order_nos = order_no.get();
            var gallery_id = $('.gallery_id').map(function(){
              return $(this).val();
            });
            var gallery_ids = gallery_id.get();
            var is_delete_flag = $('.is_delete_flag').map(function(){
              return $(this).val();
            });
            var is_delete_flags = is_delete_flag.get();

            var gallery_pic = $('.gallery_pic').map(function(){
              return $(this).val();
            });
            var gallery_pics = gallery_pic.get();

            var main_image_ids = $('.main_image_id').map(function(){
              return $(this).val();
            });
            var main_image_ids = main_image_ids.get();
            if(gallery_ids.length > 0){
                //go to ajax for updating
                $.ajax({
                    url:'/gallery/update-gallery',
                    type:'POST',
                    data:{
                        image_id : image_id,
                        gallery_title : gallery_title,
                        order_nos : order_nos,
                        gallery_ids : gallery_ids,
                        main_image_ids : main_image_ids,
                        is_delete_flags : is_delete_flags,
                        gallery_pics:gallery_pics,
                        category : category,
                        tags_internal : tags_internal,
                        tags_external : tags_external,
                        is_alert : is_alert,
                        image_status: image_status,
                        image_type : image_type,
                        is_promotion : is_promotion,
                        ad_campaign_type : ad_campaign_type,
                        label : label,
                        label_link : label_link,
                        author : author,
                        comments : comments,
                        subject : subject,
                        description: description
                    },
                    success:function(response){
                        $('#sequenceImgEdit').modal('hide');
                        $('.checkBoxClass:checked').map(function(){
                            $(this).prop("checked", false);
                        });
                        // location.reload();
                        window.location.href = "/gallery";
                    }
                });
            }
        }
    });

    $(document).on("click", ".delete_gal_item_button1", function(){
        var gal_id = $(this).attr("data-id");
        $('#gal_id').val(gal_id);
        var tmp_class = "rm_tr_"+gal_id;
        $('#gal_img_id_cls1').val(tmp_class);
        $(this).closest('tr').addClass(tmp_class);
        $('#deleteGalleryPop1').modal('show');

    });

    $(document).on("click", ".deleteNowGal1", function(){
        var gal_id = $('#gal_id').val();
        var tmp_class = $('#gal_img_id_cls1').val();
        if(gal_id) {
            $url = '/gallery/delete-image-header';
            $.ajax({
                url:$url,
                type:'POST',
                data:{image_id:gal_id},
                success:function(response){
                    // window.location.href = "/gallery";
                    $('.'+tmp_class).remove();
                    resetGalleryOrder();
                    $('#deleteGalleryPop1').modal('hide');
                }
            });
        }

    });

    $(document).on("click", ".deleteNowGal", function(){
        var gal_id = $('#gal_id').val();
        $('#deleteGalleryPop').modal('hide');
        if(gal_id) {
            var checkIds = [];
            checkIds.push(gal_id);
            $url = '/gallery/delete-multi';
            $.ajax({
                url:$url,
                type:'POST',
                data:{checkIds:checkIds},
                success:function(response){
                    window.location.href = "/gallery";
                }
            });
        }
    });

    // Code for edit experiences
    $(document).on("click", ".createExperience", function(e){
        var counts_tags = rows_selected.length;
        /* counts_tags = $(".DTFC_LeftBodyLiner.checkBoxClass:checked").map(function(){
            return $(this).val();
        }).get(); */
        if(counts_tags.length < 1 ) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        } else if(counts_tags.length > 1) {
            $('#alertPop .alert-text').html("Please select only 1 "+((pageName == 'gallery')?'gallery':'image')+" to display the Form");
            $('#alertPop').modal('show');
            return false;
        } else {
            var imgType = $(".DTFC_LeftBodyWrapper .checkBoxClass:checked").attr("data-status");
            if(imgType != "Published"){
                $('#alertPop .alert-text').html("Please select only published "+((pageName == 'gallery')?'galleries':'images'));
                $('#alertPop').modal('show');
            }else{
                $('#editExperienceModal').modal('show');
            }
        }
    });

      // Code for delete experiences
      $(document).on("click", ".deleteExperience", function(e){
        var counts_tags = rows_selected.length;
        /* counts_tags = $(".DTFC_LeftBodyLiner.checkBoxClass:checked").map(function(){
            return $(this).val();
        }).get(); */
        if(counts_tags < 1 ) {
            $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
            $('#alertPop').modal('show');
            return false;
        }else {
            $("#alertPopDelExp .modal-body").text("Do you really want to delete "+((counts_tags==1)?'experience ':'experiences')+"?");
            $('#alertPopDelExp').modal('show');
        }
    });

    $(document).on("click", ".continueExp", function(){
        $('#alertExpTags').modal('hide');
        $('#editExperienceModal').modal('show');
    });

    $(document).on("click", ".continueDelExp", function(){
        var edit_id = '';
        var edit_ids = [];
        $.each($("input[name='btSelectItem[]']:checked"), function(){
            edit_ids.push($(this).val());
        });

        var userid = $('table#datatable-images-list').data('userid');
        var description ='';
        var subject ='';

            $url = '/image/delete-exp';
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{edit_ids:edit_ids, description: description, subject: subject,author_id:userid},
                success:function(response){
                    $('.checkBoxClass:checked').map(function(){
                        $(this).prop("checked", false);
                    });
                    $.Notification.notify('success','top right', 'Success', 'Experience deleted successfully.', {clickToHide:true})
                   setTimeout(() => {
                    location.reload();
                   }, 500);
                }
            });

    });

    $(document).on("click", ".saveExpSubmit", function(){
        var edit_id = '';
        edit_id = $(".checkBoxClass:checked").val();
        var descriptionRaw = $('#description').val();
        var subjectRaw = $('#subject').val();
        var userid = $('table#datatable-images-list').data('userid');
        var description = descriptionRaw.replace(/,|_/g,' ');
        var subject = subjectRaw.replace(/,|_/g,' ');
        if(description == '' && subject == ''){
            $('.description').css("display", "block");
            $('.subject').css("display", "block");
            return false;
        }else if(description == '') {
            $('.description').css("display", "block");
            return false;
        } else if(subject == ''){
            $('.subject').css("display", "block");
            return false;
        } else {
            $url = '/image/update-exp';
            $.ajax({
                url:$url,
                type:'POST',
                async:false,
                data:{edit_id:edit_id, description: description, subject: subject,author_id:userid},
                success:function(response){
                    $('.checkBoxClass:checked').map(function(){
                        $(this).prop("checked", false);
                    });
                    $.Notification.notify('success','top right', 'Success', 'Experience added successfully.', {clickToHide:true})
                   setTimeout(() => {
                    location.reload();
                   }, 500);
                }
            });
        }
    });

    // Code for delete Images
    $(document).on("click", ".deleteGallery", function(){
        var gal_id = $(this).attr("data-id");
        $('#gal_id').val(gal_id);
        $('#deleteGalleryPop').modal('show');

    });


    $(document).on("click", ".openGraph", function(){
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        var selected_checkboxs = $('.checkBoxClass:checked').map(function(){
          return $(this).val();
        });
        var checkIds = selected_checkboxs.get();
        if(!checkIds) {
            var checkIds = [];
        }

        var theModal = $("#graphPop").modal({
            show: false
        });
        var last_30_days_clicks = [];
        var last_30_days_views = [];

        var last_months_clicks = [];
        var last_months_views = [];

        var year_clicks = [];
        var year_views = [];

        var dlast_days = [];
        var monthList = [];
        var yearList = [];
        // get data for chart
        $url = '/image/chart-data';

        $.ajax({
            url:$url,
            type:'POST',
            data : {'is_gallery':is_gallery_page, checkIds:checkIds},
            async:false,
            success:function(response){
                // for days
                for(var i = 30; i >= 0; i--) {
                  day = moment().add(-i, 'days');
                  var day_str = moment(day).format('YYYY-MM-DD');
                  var mm_dd = moment(day).format('MM-DD');
                  dlast_days.push(mm_dd);
                  var dayRec = response.last_30_days_data.find(x=>x._id == day_str);
                  if(typeof dayRec != 'undefined'){
                    last_30_days_clicks.push(dayRec.totalClicks);
                    last_30_days_views.push(dayRec.totalViews);
                  }else{
                    last_30_days_clicks.push(0);
                    last_30_days_views.push(0);
                  }
                }

                // for months
                var today = new Date();
                var aMonth = today.getMonth();
                var months= [], i;
                var month = new Array("Jan", "Feb", "March", "April", "May", "June", "July", "Aug", "Sept", "Oct", "Nov", "Dec");
                for (i=12; i>0; i--) {
                    var monthRec = response.last_months_data.find(x=>x._id.month == (aMonth+1));
                    monthList.push(month[aMonth]);
                    if(typeof monthRec != 'undefined'){
                        last_months_clicks.push(monthRec.totalClicks);
                        last_months_views.push(monthRec.totalViews);
                    }else{
                        last_months_clicks.push(0);
                        last_months_views.push(0);
                    }
                 aMonth--;
                 if (aMonth < 0) {
                  aMonth = 11;
                 }
                }
                monthList = monthList.reverse();
                last_months_clicks = last_months_clicks.reverse();
                last_months_views = last_months_views.reverse();


                // for years
                if(response.years_data && response.years_data.length > 0){
                    response.years_data.forEach(element => {
                        yearList.push(element._id.year);
                        year_clicks.push(element.totalClicks);
                        year_views.push(element.totalViews);
                    });
                    yearList = yearList.reverse();
                    year_clicks = year_clicks.reverse();
                    year_views = year_views.reverse();
                }
            }
        });



        var chartsA = new Highcharts.chart('graphinfo', {
            chart: {
                type: 'line'
            },
            title: {
                text: 'EWO'
            },
            credits: {
                enabled: false
            },
            /*subtitle: {
                text: 'Images Performance'
            },*/
            exporting: {
                buttons: {
                    contextButton: {
                        enabled: true
                    },
                    toggle: {
                        align: 'right',
                        y: 0,
                        height: 18,
                        theme: {
                            'stroke-width': 1,
                            'width': 100,
                            stroke: 'silver',
                            r: 0
                        },
                        text: 'Last 30 Days',
                        menuItems: [{
                            text: 'Entire Timeframe',
                            onclick: function () {
                                chartsA.series[0].setData(year_clicks);
                                chartsA.series[1].setData(year_views);
                                chartsA.xAxis[0].setCategories(yearList);

                                var button = this.exportSVGElements[2],
                                $button = $(button.element);
                                text = "Entire Timeframe";
                                button.attr({
                                    text: text
                                });
                            }
                        }, {
                            text: 'Last 12 Months',
                            onclick: function () {
                                chartsA.series[0].setData(last_months_clicks);
                                chartsA.series[1].setData(last_months_views);
                                chartsA.xAxis[0].setCategories(monthList);

                                var button = this.exportSVGElements[2],
                                $button = $(button.element);
                                text = "Last 12 Months";
                                button.attr({
                                    text: text
                                });
                            }
                        }, {
                            text: 'Last 30 Days',
                            onclick: function () {
                                chartsA.series[0].setData(last_30_days_clicks);
                                chartsA.series[1].setData(last_30_days_views);
                                chartsA.xAxis[0].setCategories(dlast_days);

                                var button = this.exportSVGElements[2],
                                $button = $(button.element);
                                text = "Last 30 Days";
                                button.attr({
                                    text: text
                                });
                            }
                        }]
                    }
                }
            },
            yAxis: {
                title: {
                    text: 'Counts'
                }
            },
            xAxis : {
                title: {
                    text: 'Time'
                },
                 categories: dlast_days,

                labels         : {
                    rotation : 30
                }
            },
            plotOptions: {
                line: {
                    dataLabels: {
                        enabled: true
                    }
                }
            },

            series: [{
                name: 'Clicks',
                data: last_30_days_clicks
            }, {
                name: 'Views',
                data: last_30_days_views
            }/*, {
                name: 'Likes',
                data: [11744, 17722, 16005, 19771, 20185, 24377, 32147, 39387]
            }, {
                name: 'Comments',
                data: [11744, 17722, 7988, 12169, 15112, 22452, 34400, 34227]
            }, {
                name: 'Share',
                data: [12908, 5948, 8105, 11248, 8989, 11816, 18274, 18111]
            }*/],

            responsive: {
                rules: [{
                    condition: {
                        maxWidth: 500
                    },
                    chartOptions: {
                        legend: {
                            layout: 'horizontal',
                            align: 'center',
                            verticalAlign: 'bottom'
                        }
                    }
                }]
            }

        });

        theModal.modal("show");
    });

});

// image upload js
$(document).on("click", ".fileinput-button", function(){
});

$(document).on("click", ".addImages", function(){
    $('#alertPop .alert-text').html('');
    $("#picture_image_input").val('');
    $(".fileinput-Supload").attr("disabled", true);
    $(".addImageTbody").html("");
    $('#addImagesModal').modal({backdrop: 'static', keyboard: false});
});

// functionality for all, none, selected checkbox
$(document).on("click", ".checkbox_type_caret", function(){
    $(".DTFC_LeftHeadWrapper").css({'overflow':'visible'});
});
$(document).on("click", ".checkbox_type", function(){
    const val = $(this).attr('data-val');
    $(".DTFC_LeftHeadWrapper").css({'overflow':'hidden'});
    if (val == 'all') {
        $(".DTFC_LeftHeadWrapper").find("#ckbCheckAll").trigger('click');
    } else if (val == 'none') {
        rows_selected = [];
        $(".DTFC_LeftHeadWrapper").find("#ckbCheckAll").prop('checked',false);
        localStorage.setItem('rows_selected',JSON.stringify(rows_selected));
        $(".img_count").html('0');
        $(".checkBoxClass").each(function() {
            $(this).prop('checked',false);
        });
    } else if (val == 'selected') {
        rows_selected = JSON.parse(localStorage.getItem('rows_selected'));
        var is_gallery_page = '';
        if($('#is_gallery_page').val()) {
            is_gallery_page = $('#is_gallery_page').val();
        }
        if(is_gallery_page){
            $('#datatable-gallery-list-2').DataTable().ajax.url("/gallery/galleryajaxnew?rows_selected="+rows_selected+'&is_selected=1').load();
        } else {
            $('#datatable-images-list').DataTable().ajax.url("/image/imagesajax?rows_selected="+rows_selected+'&is_selected=1').load();
        }
    }
});

function getStates(country,selected){
  var locale = 'en';
  fetch('/ajax/get_states?locale='+locale+'&country='+country+'')
    .then(
      function(response) {
        if (response.status !== 200) {
          console.log('Looks like there was a problem. Status Code: ' + response.status);
          return;
        }
        response.json().then(function(data) {
          var option  = `<option value="">Select State</option>`;
          data.forEach(function(state){
            if(selected && selected == state.name){
              var op_select = 'selected';
            } else {
              var op_select = '';
            }
            option = option+`<option value="`+state.name+`" `+op_select+` >`+ state.name +`</option>`;
          });
          $('#state').html(option);
        });
      }
    )
    .catch(function(err) {
      console.log('Fetch Error :-S', err);
    });
}

function getImagesForCampign(images, selected){
    fetch('/image/campaign')
    .then(
        function(response) {
            if (response.status !== 200) {
                console.log('Looks like there was a problem. Status Code: ' + response.status);
                return;
            }
            response.json().then(function(resp) {
                console.log('getImagesForCampign JSON Data:', resp.data.length);
                if (resp.data && resp.data.length) {
                    var option  = `<option value="">Select Image</option>`;
                    resp.data.forEach(function(image){
                        if(selected && selected == image._id){
                          var op_select = 'selected';
                        } else {
                          var op_select = '';
                        }
                        option = option+`<option value="`+image._id+`" `+ op_select +`>`+ image.title +`</option>`;
                        images[image._id] = image.picture_458_280_url;
                    });
                    $('#campaign-images').html(option);
                }
                console.log('getImagesForCampign: function ended');
            });
        }
    )
    .catch(function(err) {
        console.log('Fetch Error :-S', err);
    });
}

function getListOfPros(pros, selected){
    fetch('/user/pro/list')
    .then(
        function(response) {
            if (response.status !== 200) {
                console.log('Looks like there was a problem. Status Code: ' + response.status);
                return;
            }
            response.json().then(function(resp) {
                console.log('JSON Data:', resp.data.length);
                if (resp.data && resp.data.length) {
                    var option  = `<option value="">Select Provider</option>`;
                    resp.data.forEach(function(pro){
                        if(selected && selected == pro.business._id){
                          var op_select = 'selected';
                        } else {
                          var op_select = '';
                        }
                        if (pro.business && pro.business._id && pro.business.name && pro.business.name.name && pro.business.locations && pro.business.locations.length && pro.business.locations[0].location) {
                            console.log('Pro Data:', pro.business._id, pro.business.name.name, pro.business.locations[0].location.name);
                            option = option+`<option value="` + pro.business._id + `"  `+ op_select +`>`+ pro.business.name.name + ` - ` + (pro.business.locations[0].location.name? pro.business.locations[0].location.name: pro.business.locations[0].location.city) +`</option>`;
                            pros[pro.business._id] = pro.business.name.name + ` - ` + (pro.business.locations[0].location.name? pro.business.locations[0].location.name: pro.business.locations[0].location.city);
                        }
                    });
                    $('#campaign-pros').html(option);
                }
            });
        }
    )
    .catch(function(err) {
        console.log('Fetch Error :-S', err);
    });
}


function dispaly_company_field(status){
    if(status == "show"){
        $( "#company_div" ).show();
        $("#device_company_name").prop('required',true);
    }else{
        $('#device_company_name').prop('required',false);
        $( "#company_div" ).hide();
    }
}
function date_formate (date){
    var formate = 'MMM Do YYYY, hh:mm A';
    var new_date =  moment(date).format(formate);
    return new_date;
}

