import { cookies } from 'next/headers';
import { decodeSession, SESSION_COOKIE_NAME } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function SettingsPage() {
  const cookieStore = cookies();
  const user = decodeSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Account & Role-Based Access Control (RBAC)</CardTitle>
          <CardDescription>
            Active session identity and backend API authorization profile
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Authenticated User</span>
            <span className="font-medium">{user?.name}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Email Address</span>
            <span className="font-medium">{user?.email}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Assigned Role</span>
            <Badge className="capitalize">{user?.role}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">AI Streaming Provider</span>
            <span className="font-medium">
              {process.env.GEMINI_API_KEY &&
                process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
                ? `Gemini Live API (${process.env.GEMINI_MODEL || 'gemini-4-hydrogen'})`
                : 'NexusAI Built-in SSE Engine'}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}