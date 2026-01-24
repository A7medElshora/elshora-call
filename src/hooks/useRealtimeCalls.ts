import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Customer, Call, Order, IncomingCallData } from '@/types/customer';

interface CallWithCustomer extends Call {
  customer: Customer;
}

export function useRealtimeCalls() {
  const [incomingCall, setIncomingCall] = useState<IncomingCallData | null>(null);
  const [recentCalls, setRecentCalls] = useState<CallWithCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch recent calls with customer data
  const fetchRecentCalls = useCallback(async () => {
    try {
      const { data: calls, error } = await supabase
        .from('calls')
        .select('*')
        .order('call_time', { ascending: false })
        .limit(20);

      if (error) throw error;

      if (calls && calls.length > 0) {
        const customerIds = [...new Set(calls.map((c) => c.customer_id))];
        
        const { data: customers, error: customersError } = await supabase
          .from('customers')
          .select('*')
          .in('id', customerIds);

        if (customersError) throw customersError;

        const customerMap = new Map(customers?.map((c) => [c.id, c]) || []);
        
        const callsWithCustomers: CallWithCustomer[] = calls
          .map((call) => ({
            ...call,
            customer: customerMap.get(call.customer_id) as Customer,
          }))
          .filter((call) => call.customer);

        setRecentCalls(callsWithCustomers);
      }
    } catch (error) {
      console.error('Error fetching recent calls:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecentCalls();

    // Subscribe to realtime updates on calls table
    const channel = supabase
      .channel('calls-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'calls',
        },
        async (payload) => {
          const newCall = payload.new as Call;
          
          // Fetch the customer for this call
          const { data: customer, error } = await supabase
            .from('customers')
            .select('*')
            .eq('id', newCall.customer_id)
            .single();

          if (error || !customer) {
            console.error('Error fetching customer for new call:', error);
            return;
          }

          // Check if this is a new customer (created recently)
          const customerCreatedAt = new Date(customer.created_at);
          const callTime = new Date(newCall.call_time);
          const isNewCustomer = Math.abs(callTime.getTime() - customerCreatedAt.getTime()) < 5000;

          // Trigger incoming call notification
          setIncomingCall({
            customer,
            isNewCustomer,
          });

          // Update recent calls list
          const callWithCustomer: CallWithCustomer = {
            ...newCall,
            customer,
          };

          setRecentCalls((prev) => [callWithCustomer, ...prev.slice(0, 19)]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchRecentCalls]);

  const dismissIncomingCall = () => {
    setIncomingCall(null);
  };

  return {
    incomingCall,
    recentCalls,
    loading,
    dismissIncomingCall,
    refetch: fetchRecentCalls,
  };
}
