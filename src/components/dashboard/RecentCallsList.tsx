import { Phone, User, ArrowRight } from 'lucide-react';
import { Customer, Call } from '@/types/customer';
import { format } from 'date-fns';

interface RecentCallsListProps {
  calls: (Call & { customer: Customer })[];
  onSelectCustomer: (customer: Customer) => void;
}

export function RecentCallsList({ calls, onSelectCustomer }: RecentCallsListProps) {
  if (calls.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border shadow-card p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Recent Calls</h3>
        <div className="text-center py-8 text-muted-foreground">
          <Phone className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No calls yet</p>
          <p className="text-sm mt-1">Incoming calls will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
      <div className="p-4 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Recent Calls</h3>
      </div>
      <div className="divide-y divide-border">
        {calls.map((call) => (
          <button
            key={call.id}
            onClick={() => onSelectCustomer(call.customer)}
            className="w-full flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors text-left group"
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">
                {call.customer.name || 'Unknown Customer'}
              </p>
              <p className="text-sm text-muted-foreground font-mono">{call.customer.phone}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">
                {format(new Date(call.call_time), 'HH:mm')}
              </p>
              <p className="text-xs text-muted-foreground">
                {format(new Date(call.call_time), 'MMM d')}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        ))}
      </div>
    </div>
  );
}
