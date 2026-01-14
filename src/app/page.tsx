import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="text-2xl font-bold text-blue-600">Grabit</div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost">登录</Button>
            </Link>
            <Link href="/register">
              <Button>注册</Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-4">
        <section className="py-20 text-center">
          <h1 className="mb-6 text-5xl font-bold text-gray-900">
            再也不用担心
            <span className="text-blue-600">抢不到货</span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-xl text-gray-600">
            Grabit 帮你 24/7 监控商品库存状态。一旦有货，立即通知你，或者直接帮你下单。
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="text-lg">
                免费开始使用
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="text-lg">
                了解更多
              </Button>
            </Link>
          </div>
        </section>

        <section id="features" className="py-20">
          <h2 className="mb-12 text-center text-3xl font-bold">核心功能</h2>
          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-xl bg-white p-6 shadow-lg">
              <div className="mb-4 text-4xl">🔔</div>
              <h3 className="mb-2 text-xl font-semibold">实时监控</h3>
              <p className="text-gray-600">
                定时检查商品库存状态，支持京东、淘宝、Amazon 等主流电商平台
              </p>
            </div>
            <div className="rounded-xl bg-white p-6 shadow-lg">
              <div className="mb-4 text-4xl">📧</div>
              <h3 className="mb-2 text-xl font-semibold">即时提醒</h3>
              <p className="text-gray-600">
                商品有货时立即发送邮件通知，让你第一时间知道
              </p>
            </div>
            <div className="rounded-xl bg-white p-6 shadow-lg">
              <div className="mb-4 text-4xl">🛒</div>
              <h3 className="mb-2 text-xl font-semibold">自动下单</h3>
              <p className="text-gray-600">
                设置价格上限，在预算内自动下单，再也不用盯着屏幕抢购
              </p>
            </div>
          </div>
        </section>

        <section className="py-20">
          <h2 className="mb-12 text-center text-3xl font-bold">支持平台</h2>
          <div className="flex flex-wrap justify-center gap-8">
            {['京东', '淘宝', '天猫', '拼多多', 'Amazon', 'eBay', 'BestBuy', 'Newegg'].map(
              (platform) => (
                <div
                  key={platform}
                  className="rounded-lg bg-white px-6 py-3 shadow-md text-gray-700 font-medium"
                >
                  {platform}
                </div>
              )
            )}
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2024 Grabit. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
