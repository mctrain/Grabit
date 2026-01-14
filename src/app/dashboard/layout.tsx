import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import { UserNav } from '@/components/user-nav';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-xl font-bold text-blue-600">
              Grabit
            </Link>
            <nav className="flex gap-6">
              <Link
                href="/dashboard"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                仪表板
              </Link>
              <Link
                href="/dashboard/tasks"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                监控任务
              </Link>
              <Link
                href="/dashboard/orders"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                订单记录
              </Link>
            </nav>
          </div>
          <UserNav user={session.user} />
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
