import { useState } from 'react';
import { Copy, Check, Server, Shield, Webhook } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function SettingsView() {
  const [copied, setCopied] = useState<string | null>(null);

  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID || 'nrfdwqosferucvctancp';
  const logCallEndpoint = `https://${projectId}.supabase.co/functions/v1/logCall`;
  const callInfoEndpoint = `https://${projectId}.supabase.co/functions/v1/callInfo`;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Configure your call tracking system</p>
      </div>

      {/* API Endpoints */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Server className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">API Endpoints</h3>
        </div>
        <div className="p-4 space-y-4">
          <p className="text-sm text-muted-foreground">
            Use these endpoints to integrate your mobile app or external systems.
          </p>

          {/* Log Call Endpoint */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground flex items-center gap-2">
              <Webhook className="w-4 h-4" />
              POST /logCall
            </label>
            <div className="flex gap-2">
              <code className="flex-1 p-3 bg-secondary rounded-lg text-sm font-mono text-foreground break-all">
                {logCallEndpoint}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={() => copyToClipboard(logCallEndpoint, 'logCall')}
              >
                {copied === 'logCall' ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Send POST request with {`{ "phone": "+1234567890", "callTime": "2024-01-24T10:30:00Z" }`}
            </p>
          </div>

          {/* Call Info Endpoint */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground flex items-center gap-2">
              <Webhook className="w-4 h-4" />
              GET /callInfo
            </label>
            <div className="flex gap-2">
              <code className="flex-1 p-3 bg-secondary rounded-lg text-sm font-mono text-foreground break-all">
                {callInfoEndpoint}?phone=+1234567890
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={() => copyToClipboard(`${callInfoEndpoint}?phone=+1234567890`, 'callInfo')}
              >
                {copied === 'callInfo' ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Returns customer details, call history, and order history.
            </p>
          </div>

          {/* Update Customer Endpoint */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground flex items-center gap-2">
              <Webhook className="w-4 h-4" />
              PUT /callInfo/{'{customerId}'}
            </label>
            <div className="flex gap-2">
              <code className="flex-1 p-3 bg-secondary rounded-lg text-sm font-mono text-foreground break-all">
                {callInfoEndpoint}/{'{customerId}'}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={() => copyToClipboard(`${callInfoEndpoint}/{customerId}`, 'updateCustomer')}
              >
                {copied === 'updateCustomer' ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Send PUT request with {`{ "name": "John", "address": "123 Main St", "notes": "VIP" }`}
            </p>
          </div>
        </div>
      </div>

      {/* Security Info */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">Security</h3>
        </div>
        <div className="p-4 space-y-3">
          <p className="text-sm text-muted-foreground">
            The API endpoints use service role authentication and are protected by Row Level Security.
          </p>
          <div className="p-3 bg-warning/10 rounded-lg border border-warning/20">
            <p className="text-sm text-warning font-medium">Important</p>
            <p className="text-sm text-muted-foreground mt-1">
              For production use, consider adding API key authentication to the edge functions
              to secure access from your mobile app.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
