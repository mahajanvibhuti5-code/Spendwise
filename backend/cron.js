const cron = require('node-cron');
const Recurring = require('./models/Recurring');
const Transaction = require('./models/Transaction');

const startCronJobs = () => {
    const processRecurring = async () => {
        try {
            const today = new Date();
            // Start of day buffer to ensure we catch everything effectively
            today.setHours(23, 59, 59, 999); 
            
            const dueItems = await Recurring.find({ 
                status: 'active', 
                nextDate: { $lte: today } 
            });

            if (dueItems.length > 0) {
                console.log(`[Worker] Found ${dueItems.length} due recurring items to process.`);
            }

            for (const item of dueItems) {
                // 1. Create a new transaction
                const newTx = new Transaction({
                    userId: item.userId,
                    title: item.title,
                    amount: item.amount,
                    type: item.type,
                    category: item.category,
                    date: new Date(item.nextDate), // log it on the exact due date
                    tag: 'Need' // Default tag
                });
                await newTx.save();

                // 2. Calculate next date
                let next = new Date(item.nextDate);
                
                // Fast forward next date until it's in the future
                do {
                    if (item.frequency === 'weekly') {
                        next.setDate(next.getDate() + 7);
                    } else if (item.frequency === 'monthly') {
                        next.setMonth(next.getMonth() + 1);
                    } else if (item.frequency === 'yearly') {
                        next.setFullYear(next.getFullYear() + 1);
                    }
                } while(next <= new Date()); // Keep advancing if it was severely overdue

                item.nextDate = next;
                await item.save();
                console.log(`[Worker] Processed: ${item.title}. Next due date: ${item.nextDate.toDateString()}`);
            }
        } catch (err) {
            console.error("[Worker] Error processing recurring transactions: ", err);
        }
    };

    // Run immediately on boot to catch missed transactions
    processRecurring();

    // Schedule to run every day at midnight
    cron.schedule('0 0 * * *', () => {
        console.log("[Worker] Running daily recurring transactions check...");
        processRecurring();
    });
};

module.exports = startCronJobs;
