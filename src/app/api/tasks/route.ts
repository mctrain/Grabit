import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import prisma from '@/lib/db';
import { authOptions } from '@/lib/auth';
import { getSiteTypeFromUrl } from '@/lib/utils';

const createTaskSchema = z.object({
  productName: z.string().min(1, '请输入商品名称'),
  productUrl: z.string().url('请输入有效的 URL'),
  checkInterval: z.number().min(5).max(1440).default(30),
  autoOrder: z.boolean().default(false),
  maxOrderPrice: z.number().positive().optional(),
  selector: z.string().optional(),
});

// GET /api/tasks - List all tasks for the current user
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const tasks = await prisma.task.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        checks: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    return NextResponse.json({ error: '获取任务失败' }, { status: 500 });
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const body = await request.json();
    const data = createTaskSchema.parse(body);

    // Auto-detect site type
    const siteType = getSiteTypeFromUrl(data.productUrl);

    const task = await prisma.task.create({
      data: {
        ...data,
        siteType,
        userId: session.user.id,
      },
    });

    return NextResponse.json(task);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    console.error('Create task error:', error);
    return NextResponse.json({ error: '创建任务失败' }, { status: 500 });
  }
}
