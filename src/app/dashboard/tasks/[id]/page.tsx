import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, formatPrice, SITE_TYPES } from '@/lib/utils';
import { TaskActions } from '@/components/task-actions';

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  if (!session) {
    redirect('/login');
  }

  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      checks: {
        take: 20,
        orderBy: { createdAt: 'desc' },
      },
      orders: {
        take: 10,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!task || task.userId !== session.user.id) {
    notFound();
  }

  const siteInfo = SITE_TYPES[task.siteType as keyof typeof SITE_TYPES];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard/tasks"
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            &larr; 返回任务列表
          </Link>
          <h1 className="mt-2 text-2xl font-bold flex items-center gap-2">
            <span>{siteInfo?.icon || '🔗'}</span>
            {task.productName}
          </h1>
        </div>
        <TaskActions task={task} />
      </div>

      {/* Task Info */}
      <Card>
        <CardHeader>
          <CardTitle>任务信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">商品链接</p>
              <a
                href={task.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline break-all"
              >
                {task.productUrl}
              </a>
            </div>
            <div>
              <p className="text-sm text-gray-500">平台</p>
              <p>
                {siteInfo?.icon} {siteInfo?.name || task.siteType}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">检查间隔</p>
              <p>{task.checkInterval} 分钟</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">状态</p>
              <div className="flex items-center gap-2">
                {task.isActive ? (
                  <Badge variant="success">运行中</Badge>
                ) : (
                  <Badge variant="secondary">已暂停</Badge>
                )}
                {task.lastStatus === 'in_stock' && <Badge variant="success">有货</Badge>}
                {task.lastStatus === 'out_of_stock' && <Badge variant="outline">无货</Badge>}
                {task.lastStatus === 'error' && <Badge variant="destructive">错误</Badge>}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500">自动下单</p>
              <p>
                {task.autoOrder ? (
                  <>
                    已启用
                    {task.maxOrderPrice && ` (限额: ${formatPrice(task.maxOrderPrice)})`}
                  </>
                ) : (
                  '未启用'
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">当前价格</p>
              <p>{task.lastPrice ? formatPrice(task.lastPrice) : '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">上次检查</p>
              <p>{task.lastChecked ? formatDate(task.lastChecked) : '尚未检查'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">创建时间</p>
              <p>{formatDate(task.createdAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Check History */}
      <Card>
        <CardHeader>
          <CardTitle>检查记录</CardTitle>
        </CardHeader>
        <CardContent>
          {task.checks.length === 0 ? (
            <p className="text-center text-gray-500 py-8">暂无检查记录</p>
          ) : (
            <div className="space-y-2">
              {task.checks.map((check) => (
                <div
                  key={check.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div className="flex items-center gap-4">
                    {check.status === 'in_stock' && <Badge variant="success">有货</Badge>}
                    {check.status === 'out_of_stock' && (
                      <Badge variant="secondary">无货</Badge>
                    )}
                    {check.status === 'error' && (
                      <Badge variant="destructive">错误</Badge>
                    )}
                    {check.price && <span>{formatPrice(check.price)}</span>}
                    {check.message && (
                      <span className="text-sm text-gray-500">{check.message}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    {check.notified && <span className="text-green-600">已通知</span>}
                    <span>{formatDate(check.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Orders */}
      {task.orders.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>下单记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {task.orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div className="flex items-center gap-4">
                    {order.status === 'success' && <Badge variant="success">成功</Badge>}
                    {order.status === 'pending' && <Badge variant="warning">处理中</Badge>}
                    {order.status === 'failed' && <Badge variant="destructive">失败</Badge>}
                    <span>{formatPrice(order.price)}</span>
                    {order.orderRef && (
                      <span className="text-sm text-gray-500">订单号: {order.orderRef}</span>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">{formatDate(order.createdAt)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
