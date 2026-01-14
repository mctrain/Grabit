'use client';

import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';

interface UserNavProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

export function UserNav({ user }: UserNavProps) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-gray-600">{user.name || user.email}</span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => signOut({ callbackUrl: '/' })}
      >
        退出
      </Button>
    </div>
  );
}
