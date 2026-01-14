import { Worker, Queue, Job } from 'bullmq';
import IORedis from 'ioredis';
import prisma from '../lib/db';
import { checkStock } from '../lib/scrapers';
import { sendStockAlert } from '../lib/email';

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

// Queue for stock checking jobs
export const stockCheckQueue = new Queue('stock-check', { connection });

interface StockCheckJob {
  taskId: string;
}

// Worker to process stock check jobs
const worker = new Worker<StockCheckJob>(
  'stock-check',
  async (job: Job<StockCheckJob>) => {
    const { taskId } = job.data;

    console.log(`[Worker] Checking stock for task: ${taskId}`);

    // Get task details
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { user: true },
    });

    if (!task || !task.isActive) {
      console.log(`[Worker] Task ${taskId} not found or inactive`);
      return;
    }

    try {
      // Check stock
      const result = await checkStock(task.siteType, task.productUrl, task.selector || undefined);

      // Create check record
      const check = await prisma.check.create({
        data: {
          taskId: task.id,
          status: result.error ? 'error' : result.inStock ? 'in_stock' : 'out_of_stock',
          price: result.price,
          message: result.error,
        },
      });

      // Update task
      await prisma.task.update({
        where: { id: taskId },
        data: {
          lastChecked: new Date(),
          lastStatus: check.status,
          lastPrice: result.price,
        },
      });

      // If in stock, send notification and possibly auto-order
      if (result.inStock) {
        const previousCheck = await prisma.check.findFirst({
          where: {
            taskId: task.id,
            id: { not: check.id },
          },
          orderBy: { createdAt: 'desc' },
        });

        // Only notify if status changed to in_stock
        const wasOutOfStock = !previousCheck || previousCheck.status !== 'in_stock';

        if (wasOutOfStock) {
          let autoOrdered = false;

          // Check if auto-order is enabled and price is within limit
          if (task.autoOrder && result.price) {
            if (!task.maxOrderPrice || result.price <= task.maxOrderPrice) {
              // Create auto-order (actual ordering logic would go here)
              await prisma.order.create({
                data: {
                  taskId: task.id,
                  userId: task.userId,
                  status: 'pending', // Would be 'success' after actual order
                  price: result.price,
                  message: 'Auto-order triggered',
                },
              });
              autoOrdered = true;
              console.log(`[Worker] Auto-order created for task ${taskId}`);
            } else {
              console.log(
                `[Worker] Price ${result.price} exceeds limit ${task.maxOrderPrice}, skipping auto-order`
              );
            }
          }

          // Send email notification
          await sendStockAlert({
            to: task.user.email,
            productName: task.productName,
            productUrl: task.productUrl,
            price: result.price,
            autoOrdered,
          });

          // Mark as notified
          await prisma.check.update({
            where: { id: check.id },
            data: { notified: true },
          });

          console.log(`[Worker] Notification sent for task ${taskId}`);
        }
      }

      console.log(`[Worker] Task ${taskId} checked: ${check.status}`);
    } catch (error) {
      console.error(`[Worker] Error checking task ${taskId}:`, error);

      await prisma.check.create({
        data: {
          taskId: task.id,
          status: 'error',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  },
  {
    connection,
    concurrency: 5,
    limiter: {
      max: 10,
      duration: 60000, // 10 jobs per minute
    },
  }
);

worker.on('completed', (job) => {
  console.log(`[Worker] Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed:`, err);
});

// Scheduler to add jobs for active tasks
async function scheduleChecks() {
  console.log('[Scheduler] Scheduling stock checks...');

  const tasks = await prisma.task.findMany({
    where: { isActive: true },
  });

  for (const task of tasks) {
    const shouldCheck = !task.lastChecked ||
      Date.now() - task.lastChecked.getTime() >= task.checkInterval * 60 * 1000;

    if (shouldCheck) {
      await stockCheckQueue.add(
        `check-${task.id}`,
        { taskId: task.id },
        {
          jobId: `check-${task.id}-${Date.now()}`,
          removeOnComplete: 100,
          removeOnFail: 100,
        }
      );
      console.log(`[Scheduler] Added check job for task ${task.id}`);
    }
  }
}

// Run scheduler every minute
setInterval(scheduleChecks, 60 * 1000);

// Initial run
scheduleChecks();

console.log('[Worker] Stock checker worker started');
