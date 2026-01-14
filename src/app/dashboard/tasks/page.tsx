import { getServerSession } from 'next-auth';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate, formatPrice, SITE_TYPES } from '@/lib/utils';
import { TaskActions } from '@/components/task-actions';

export default async function TasksPage() {
  const session = await getServerSession(authOptions);

  const tasks = await prisma.task.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      checks: {
        take: 1,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">监控任务</h1>
        <Link href="/dashboard/tasks/new">
          <Button>添加任务</Button>
        </Link>
      </div>

      {tasks.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-gray-500 mb-4">你还没有创建任何监控任务</p>
            <Link href="/dashboard/tasks/new">
              <Button>创建第一个任务</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {tasks.map((task) => (
            <Card key={task.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">
                        {SITE_TYPES[task.siteType as keyof typeof SITE_TYPES]?.icon || '🔗'}
                      </span>
                      <CardTitle className="text-lg">{task.productName}</CardTitle>
                    </div>
                    <p className="text-sm text-gray-500 truncate max-w-md">{task.productUrl}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {task.lastStatus === 'in_stock' && <Badge variant="success">有货</Badge>}
                    {task.lastStatus === 'out_of_stock' && <Badge variant="secondary">无货</Badge>}
                    {task.lastStatus === 'error' && <Badge variant="destructive">错误</Badge>}
                    {!task.isActive && <Badge variant="outline">已暂停</Badge>}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex gap-6 text-sm text-gray-500">
                    <span>检查间隔: {task.checkInterval} 分钟</span>
                    {task.lastChecked && <span>上次检查: {formatDate(task.lastChecked)}</span>}
                    {task.lastPrice && <span>价格: {formatPrice(task.lastPrice)}</span>}
                    {task.autoOrder && (
                      <span className="text-blue-600">
                        自动下单
                        {task.maxOrderPrice && ` (≤${formatPrice(task.maxOrderPrice)})`}
                      </span>
                    )}
                  </div>
                  <TaskActions task={task} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
