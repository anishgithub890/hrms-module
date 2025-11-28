import { ScheduledPayrollService } from '../services/scheduled-payroll.service';

let schedulerInterval: NodeJS.Timeout | null = null;
const scheduledPayrollService = new ScheduledPayrollService();

/**
 * Start the scheduler to process scheduled payrolls
 * Runs every minute to check for due payrolls
 */
export function startScheduler() {
  if (schedulerInterval) {
    console.log('Scheduler is already running');
    return;
  }

  console.log('Starting scheduled payroll processor...');
  
  // Process immediately on start
  processScheduledPayrolls();
  processScheduledPayments();

  // Then run every minute
  schedulerInterval = setInterval(async () => {
    await processScheduledPayrolls();
    await processScheduledPayments();
  }, 60 * 1000); // 60 seconds

  console.log('Scheduled payroll processor started (runs every minute)');
}

/**
 * Stop the scheduler
 */
export function stopScheduler() {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log('Scheduled payroll processor stopped');
  }
}

/**
 * Process scheduled payrolls
 */
async function processScheduledPayrolls() {
  try {
    const results = await scheduledPayrollService.processScheduledPayrolls();
    
    if (results.processed > 0 || results.failed > 0) {
      console.log(`Scheduled payroll processing: ${results.processed} processed, ${results.failed} failed`);
      
      if (results.errors.length > 0) {
        console.error('Scheduled payroll errors:', results.errors);
      }
    }
  } catch (error) {
    console.error('Error processing scheduled payrolls:', error);
  }
}

/**
 * Process scheduled payments
 */
async function processScheduledPayments() {
  try {
    const results = await scheduledPayrollService.processScheduledPayments();
    
    if (results.paid > 0 || results.failed > 0) {
      console.log(`Scheduled payment processing: ${results.paid} paid, ${results.failed} failed`);
      
      if (results.errors.length > 0) {
        console.error('Scheduled payment errors:', results.errors);
      }
    }
  } catch (error) {
    console.error('Error processing scheduled payments:', error);
  }
}

