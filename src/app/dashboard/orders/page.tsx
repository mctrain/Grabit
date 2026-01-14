import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate, formatPrice } from '@/lib/utils';

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);

  const orders = await prisma.order.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      task: true,
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">订单记录</h1>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-gray-500">暂无订单记录</p>
            <p className="text-sm text-gray-400 mt-2">
              启用自动下单功能后，系统会在商品有货时自动下单
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>全部订单 ({orders.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <div className="font-medium">{order.task.productName}</div>
                    <div className="text-sm text-gray-500">
                      {order.orderRef && <span>订单号: {order.orderRef} · </span>}
                      {formatDate(order.createdAt)}
                    </div>
                    {order.message && (
                      <div className="text-sm text-gray-500">{order.message}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-lg font-semibold">{formatPrice(order.price)}</div>
                    {order.status === 'success' && <Badge variant="success">成功</Badge>}
                    {order.status === 'pending' && <Badge variant="warning">处理中</Badge>}
                    {order.status === 'failed' && <Badge variant="destructive">失败</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
