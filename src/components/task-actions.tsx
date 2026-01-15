'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface Task {
  id: string;
  isActive: boolean;
}

interface TaskActionsProps {
  task: Task;
}

export function TaskActions({ task }: TaskActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggleActive() {
    setLoading(true);
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !task.isActive }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function deleteTask() {
    if (!confirm('确定要删除这个任务吗？')) return;

    setLoading(true);
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: 'DELETE',
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Link href={`/dashboard/tasks/${task.id}`}>
        <Button variant="outline" size="sm">
          详情
        </Button>
      </Link>
      <Link href={`/dashboard/tasks/${task.id}/edit`}>
        <Button variant="outline" size="sm">
          编辑
        </Button>
      </Link>
      <Button variant="outline" size="sm" onClick={toggleActive} disabled={loading}>
        {task.isActive ? '暂停' : '启用'}
      </Button>
      <Button variant="destructive" size="sm" onClick={deleteTask} disabled={loading}>
        删除
      </Button>
    </div>
  );
}
