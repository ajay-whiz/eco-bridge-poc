var seriesOptions = [],
  seriesCounter = 0,
  names = ['MSFT', 'AAPL', 'GOOG'];
var seriesClickOptions = [],
seriesClickCounter = 0,
namesClick = [];

/**
 * Create the chart when all data is loaded
 * @returns {undefined}
 */
var chart = "";
var clickChart = "";


function createChart() {
  chart = new Highcharts.chart('graphCompareInfo', {
    title: {
        text: 'Views'
    },
    // chart: {
    //     zoomType: 'x'
    // },
    rangeSelector: {
      selected: 4
    },
    credits: {
        enabled: false
    },
    xAxis: 
        {

      type: 'datetime',
      labels: 
      {
		rotation: -45,
        formatter: function ( ){
                return Highcharts.dateFormat('%m/%d/%y', this.value);

        },
      },
    },
    yAxis: {
      allowDecimals: false,
      labels: {
        formatter: function () {
          return (this.value > 0 ? ' + ' : '') + this.value ;
        }
      },
      title: {
          text: ''
      },
      plotLines: [{
        value: 0,
        width: 2,
        color: 'silver'
      }]
    },

    plotOptions: {
      series: {
        compare: 'percent',
        showInNavigator: true
      }
    },
    tooltip: {
      enabled: false
    },
    // tooltip: {
    //   pointFormat: '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b> ({point.change}%)<br/>',
    //   valueDecimals: 2,
    //   split: true
    // },

    series: seriesOptions
  }, function(chart) {
      var arr = chart.options.exporting.buttons.contextButton.menuItems; 
      var index = arr.indexOf("viewData");
      if (index !== -1) arr.splice(index, 1);
  });


  clickChart = new Highcharts.chart('clickGraphInfo', {
    title: {
        text: 'Clicks'
    },
    // chart: {
    //     zoomType: 'x'
    // },
    rangeSelector: {
      selected: 4
    },
    credits: {
        enabled: false
    },
    xAxis: 
        {
      type: 'datetime',
      labels: 
      {
		rotation: -45,
        formatter: function ( ){
                return Highcharts.dateFormat('%m/%d/%y', this.value);

        },
      },
    },
    yAxis: {
      allowDecimals: false,
      labels: {
        formatter: function () {
          return (this.value > 0 ? ' + ' : '') + this.value ;
        }
      },
      title: {
          text: ''
      },
      plotLines: [{
        value: 0,
        width: 2,
        color: 'silver'
      }]
    },

    plotOptions: {
      series: {
        compare: '',
        showInNavigator: true
      }
    },

    tooltip: {
      enabled: false
    },
    //  tooltip: {
    //   pointFormat: '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b> ({point.change}%)<br/>',
    //   valueDecimals: 2,
    //   split: true,

    // },

    series: seriesClickOptions
  }, function(chart) {
      var arr = chart.options.exporting.buttons.contextButton.menuItems; 
      var index = arr.indexOf("viewData");
      if (index !== -1) arr.splice(index, 1);
  });

  $("#graphComparePopup").modal("show");
}

function showSeriesGraph(){
  
    if(rows_selected.length < 1 || rows_selected.length > 10) {
        if(rows_selected.length < 1 ){
          $('#alertPop .alert-text').html("Please select at least 1 "+((pageName == 'gallery')?'gallery':'image'));
        }else{
          $('#alertPop .alert-text').html("Please select max 10 "+((pageName == 'gallery')?'gallery':'image'));
        }
        $('#alertPop').modal('show');
        return false;
    }
    let checkIds = rows_selected;
    $url = '/image/image-chart-data';

    var is_gallery = false;
    if(pageName == 'gallery') {
      is_gallery = true;
    }
    $("#loaderImg").show(); 
    $.ajax({
        url:$url,
        type:'POST',
        data:{checkIds:checkIds, is_gallery:is_gallery},
        success:function(response){
          createHightChart(response.result)
        }
    }); 
    
}

function createHightChart(data){ 
    if(chart){
      chart.destroy();
      seriesOptions = [],
      seriesCounter = 0,
      names = ['MSFT', 'AAPL', 'GOOG'];
      
      seriesClickCounter = [];
    }
    data.forEach(function (name, i) {

        // Highcharts.getJSON(name.records,
        //     function (data) {
        
            seriesOptions[i] = {
                name: name.seq,
                data: name.data
            };
            seriesClickOptions[i] = {
              name: name.seq,
              data: name.click_data
            };
            // As we're loading the data asynchronously, we don't know what order it will arrive. So
            // we keep a counter and create the chart when all the data is loaded.
            seriesCounter += 1;
        
            if (seriesCounter === data.length) {
                createChart();
            }
    });
    $("#loaderImg").hide(); 
    //     );
    // });
}