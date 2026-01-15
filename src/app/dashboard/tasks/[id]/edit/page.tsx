'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getSiteTypeFromUrl, SITE_TYPES } from '@/lib/utils';

interface Task {
  id: string;
  productName: string;
  productUrl: string;
  siteType: string;
  selector: string | null;
  checkInterval: number;
  isActive: boolean;
  autoOrder: boolean;
  maxOrderPrice: number | null;
}

export default function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [detectedSite, setDetectedSite] = useState('');

  useEffect(() => {
    async function fetchTask() {
      const { id } = await params;
      try {
        const response = await fetch(`/api/tasks/${id}`);
        if (!response.ok) {
          throw new Error('任务不存在');
        }
        const data = await response.json();
        setTask(data);
        setDetectedSite(data.siteType);
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载失败');
      } finally {
        setFetching(false);
      }
    }
    fetchTask();
  }, [params]);

  function handleUrlChange(e: React.ChangeEvent<HTMLInputElement>) {
    const url = e.target.value;
    if (url) {
      const siteType = getSiteTypeFromUrl(url);
      setDetectedSite(siteType);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!task) return;

    setError('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      productName: formData.get('productName') as string,
      productUrl: formData.get('productUrl') as string,
      checkInterval: parseInt(formData.get('checkInterval') as string) || 30,
      autoOrder: formData.get('autoOrder') === 'on',
      maxOrderPrice: formData.get('maxOrderPrice')
        ? parseFloat(formData.get('maxOrderPrice') as string)
        : null,
      selector: (formData.get('selector') as string) || null,
      isActive: formData.get('isActive') === 'on',
    };

    try {
      const { id } = await params;
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || '更新失败');
        return;
      }

      router.push(`/dashboard/tasks/${id}`);
      router.refresh();
    } catch {
      setError('更新失败，请重试');
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-gray-500">加载中...</p>
      </div>
    );
  }

  if (error && !task) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-red-500">{error}</p>
            <Link href="/dashboard/tasks" className="text-blue-600 hover:underline mt-4 block">
              返回任务列表
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!task) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href={`/dashboard/tasks/${task.id}`} className="text-sm text-gray-500 hover:text-gray-700">
          &larr; 返回任务详情
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>编辑监控任务</CardTitle>
          <CardDescription>修改任务设置，如 CSS 选择器、检查间隔等</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>
            )}

            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-md">
              <input
                id="isActive"
                name="isActive"
                type="checkbox"
                defaultChecked={task.isActive}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="isActive" className="font-normal">
                启用任务监控
              </Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="productName">商品名称 *</Label>
              <Input
                id="productName"
                name="productName"
                defaultValue={task.productName}
                placeholder="如: iPhone 15 Pro Max 256GB"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="productUrl">商品链接 *</Label>
              <Input
                id="productUrl"
                name="productUrl"
                type="url"
                defaultValue={task.productUrl}
                placeholder="https://item.jd.com/..."
                onChange={handleUrlChange}
                required
              />
              {detectedSite && (
                <p className="text-sm text-gray-500">
                  平台:{' '}
                  <span className="font-medium">
                    {SITE_TYPES[detectedSite as keyof typeof SITE_TYPES]?.icon}{' '}
                    {SITE_TYPES[detectedSite as keyof typeof SITE_TYPES]?.name || detectedSite}
                  </span>
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="checkInterval">检查间隔（分钟）</Label>
              <Input
                id="checkInterval"
                name="checkInterval"
                type="number"
                min={5}
                max={1440}
                defaultValue={task.checkInterval}
              />
              <p className="text-sm text-gray-500">建议 15-60 分钟，过于频繁可能被网站限制</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="selector">CSS 选择器</Label>
              <Input
                id="selector"
                name="selector"
                defaultValue={task.selector || ''}
                placeholder="如: #add-to-cart, .buy-button, .stock-status"
              />
              <p className="text-sm text-gray-500">
                指定用于判断库存状态的元素选择器。留空则使用默认检测逻辑。
              </p>
              <details className="text-sm text-gray-500">
                <summary className="cursor-pointer hover:text-gray-700">查看选择器示例</summary>
                <ul className="mt-2 ml-4 space-y-1 list-disc">
                  <li>京东: <code className="bg-gray-100 px-1">#InitCartUrl</code></li>
                  <li>淘宝: <code className="bg-gray-100 px-1">.tb-btn-buy</code></li>
                  <li>Amazon: <code className="bg-gray-100 px-1">#add-to-cart-button</code></li>
                </ul>
              </details>
            </div>

            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center gap-2">
                <input
                  id="autoOrder"
                  name="autoOrder"
                  type="checkbox"
                  defaultChecked={task.autoOrder}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="autoOrder" className="font-normal">
                  启用自动下单
                </Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxOrderPrice">最高自动下单金额</Label>
                <Input
                  id="maxOrderPrice"
                  name="maxOrderPrice"
                  type="number"
                  step="0.01"
                  min={0}
                  defaultValue={task.maxOrderPrice || ''}
                  placeholder="留空则不限制金额"
                />
                <p className="text-sm text-gray-500">
                  仅当商品价格低于此金额时才会自动下单
                </p>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading}>
                {loading ? '保存中...' : '保存修改'}
              </Button>
              <Link href={`/dashboard/tasks/${task.id}`}>
                <Button type="button" variant="outline">
                  取消
                </Button>
              </Link>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
