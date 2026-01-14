import { getServerSession } from 'next-auth';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate, formatPrice, SITE_TYPES } from '@/lib/utils';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  const [tasks, recentChecks, orders] = await Promise.all([
    prisma.task.findMany({
      where: { userId: session!.user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.check.findMany({
      where: { task: { userId: session!.user.id } },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { task: true },
    }),
    prisma.order.findMany({
      where: { userId: session!.user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  const stats = {
    totalTasks: tasks.length,
    activeTasks: tasks.filter((t) => t.isActive).length,
    inStockTasks: tasks.filter((t) => t.lastStatus === 'in_stock').length,
    totalOrders: orders.length,
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">仪表板</h1>
        <Link href="/dashboard/tasks/new">
          <Button>添加监控任务</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">总任务数</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTasks}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">活跃任务</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.activeTasks}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">有货商品</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.inStockTasks}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">自动下单</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Tasks */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>最近任务</CardTitle>
          <Link href="/dashboard/tasks">
            <Button variant="ghost" size="sm">
              查看全部
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              暂无监控任务，
              <Link href="/dashboard/tasks/new" className="text-blue-600 hover:underline">
                创建一个
              </Link>
            </p>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span>{SITE_TYPES[task.siteType as keyof typeof SITE_TYPES]?.icon || '🔗'}</span>
                      <span className="font-medium">{task.productName}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {task.lastChecked ? `上次检查: ${formatDate(task.lastChecked)}` : '尚未检查'}
                      {task.lastPrice && ` · ${formatPrice(task.lastPrice)}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {task.lastStatus === 'in_stock' && <Badge variant="success">有货</Badge>}
                    {task.lastStatus === 'out_of_stock' && <Badge variant="secondary">无货</Badge>}
                    {task.lastStatus === 'error' && <Badge variant="destructive">错误</Badge>}
                    {!task.isActive && <Badge variant="outline">已暂停</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Checks */}
      <Card>
        <CardHeader>
          <CardTitle>最近检查记录</CardTitle>
        </CardHeader>
        <CardContent>
          {recentChecks.length === 0 ? (
            <p className="text-center text-gray-500 py-8">暂无检查记录</p>
          ) : (
            <div className="space-y-2">
              {recentChecks.map((check) => (
                <div
                  key={check.id}
                  className="flex items-center justify-between text-sm py-2 border-b last:border-0"
                >
                  <div className="flex items-center gap-2">
                    <span>{check.task.productName}</span>
                    {check.price && (
                      <span className="text-gray-500">{formatPrice(check.price)}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {check.status === 'in_stock' && (
                      <Badge variant="success" className="text-xs">
                        有货
                      </Badge>
                    )}
                    {check.status === 'out_of_stock' && (
                      <Badge variant="secondary" className="text-xs">
                        无货
                      </Badge>
                    )}
                    {check.status === 'error' && (
                      <Badge variant="destructive" className="text-xs">
                        错误
                      </Badge>
                    )}
                    <span className="text-gray-400">{formatDate(check.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
