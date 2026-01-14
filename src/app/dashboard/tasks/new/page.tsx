'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getSiteTypeFromUrl, SITE_TYPES } from '@/lib/utils';

export default function NewTaskPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [detectedSite, setDetectedSite] = useState('');

  function handleUrlChange(e: React.ChangeEvent<HTMLInputElement>) {
    const url = e.target.value;
    if (url) {
      const siteType = getSiteTypeFromUrl(url);
      setDetectedSite(siteType);
    } else {
      setDetectedSite('');
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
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
        : undefined,
      selector: formData.get('selector') as string || undefined,
    };

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || '创建失败');
        return;
      }

      router.push('/dashboard/tasks');
      router.refresh();
    } catch {
      setError('创建失败，请重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href="/dashboard/tasks" className="text-sm text-gray-500 hover:text-gray-700">
          &larr; 返回任务列表
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>添加监控任务</CardTitle>
          <CardDescription>输入商品信息，开始监控库存状态</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>
            )}

            <div className="space-y-2">
              <Label htmlFor="productName">商品名称 *</Label>
              <Input
                id="productName"
                name="productName"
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
                placeholder="https://item.jd.com/..."
                onChange={handleUrlChange}
                required
              />
              {detectedSite && (
                <p className="text-sm text-gray-500">
                  检测到平台:{' '}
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
                defaultValue={30}
              />
              <p className="text-sm text-gray-500">建议 15-60 分钟，过于频繁可能被网站限制</p>
            </div>

            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center gap-2">
                <input
                  id="autoOrder"
                  name="autoOrder"
                  type="checkbox"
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
                  placeholder="留空则不限制金额"
                />
                <p className="text-sm text-gray-500">
                  仅当商品价格低于此金额时才会自动下单
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="selector">自定义选择器（可选）</Label>
              <Input
                id="selector"
                name="selector"
                placeholder="CSS 选择器，如: #add-to-cart"
              />
              <p className="text-sm text-gray-500">
                高级用户可指定自定义 CSS 选择器来判断库存状态
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading}>
                {loading ? '创建中...' : '创建任务'}
              </Button>
              <Link href="/dashboard/tasks">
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
