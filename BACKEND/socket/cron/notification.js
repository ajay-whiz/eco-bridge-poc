let cron = require('node-cron');
let { getMessagesThreadFn } = require('./../hooks/messages_thread');

const exicuteCronFn = (time) => {
    cron.schedule(time, async () => {
        console.log('running a task every minute');
        let result = await getMessagesThreadFn({status: 0, isDeleted: 0});
        if(result && result.length){
            console.log("result ===> ", result[0])
        }
    });
}

// exicuteCronFn("1 * * * * *");