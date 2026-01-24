import { useState, useEffect } from 'react';
import { Phone, User, Calendar, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Customer, Call } from '@/types/customer';
import { format } from 'date-fns';

interface CallWithCustomer extends Call {
  customer: Customer;
}

export function CallHistoryView() {
  const [calls, setCalls] = useState<CallWithCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCalls();
  }, []);

  async function fetchCalls() {
    try {
      const { data: callsData, error } = await supabase
        .from('calls')
        .select('*')
        .order('call_time', { ascending: false })
        .limit(100);

      if (error) throw error;

      if (callsData && callsData.length > 0) {
        const customerIds = [...new Set(callsData.map((c) => c.customer_id))];
        
        const { data: customers, error: customersError } = await supabase
          .from('customers')
          .select('*')
          .in('id', customerIds);

        if (customersError) throw customersError;

        const customerMap = new Map(customers?.map((c) => [c.id, c]) || []);
        
        const callsWithCustomers: CallWithCustomer[] = callsData
          .map((call) => ({
            ...call,
            customer: customerMap.get(call.customer_id) as Customer,
          }))
          .filter((call) => call.customer);

        setCalls(callsWithCustomers);
      }
    } catch (error) {
      console.error('Error fetching calls:', error);
    } finally {
      setLoading(false);
    }
  }

  // Group calls by date
  const groupedCalls = calls.reduce((groups, call) => {
    const date = format(new Date(call.call_time), 'yyyy-MM-dd');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(call);
    return groups;
  }, {} as Record<string, CallWithCustomer[]>);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Call History</h1>
        <p className="text-muted-foreground">View all incoming call records</p>
      </div>

      {/* Call History */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-muted-foreground">Loading...</div>
        ) : calls.length === 0 ? (
          <div className="p-6 text-center py-12 text-muted-foreground">
            <Phone className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No call history yet</p>
            <p className="text-sm mt-1">Incoming calls will appear here</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {Object.entries(groupedCalls).map(([date, dateCalls]) => (
              <div key={date}>
                <div className="px-4 py-3 bg-secondary/30 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    {format(new Date(date), 'EEEE, MMMM d, yyyy')}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    ({dateCalls.length} calls)
                  </span>
                </div>
                <div className="divide-y divide-border">
                  {dateCalls.map((call) => (
                    <div key={call.id} className="flex items-center gap-4 p-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground">
                          {call.customer.name || 'Unknown Customer'}
                        </p>
                        <p className="text-sm text-muted-foreground font-mono">
                          {call.customer.phone}
                        </p>
                      </div>
                      <div className="text-right flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">
                          {format(new Date(call.call_time), 'HH:mm:ss')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
