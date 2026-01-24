import { useState, useEffect } from 'react';
import { Phone, Users, TrendingUp, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Customer, Call, Order } from '@/types/customer';
import { useRealtimeCalls } from '@/hooks/useRealtimeCalls';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { RecentCallsList } from '@/components/dashboard/RecentCallsList';
import { CustomerCard } from '@/components/customers/CustomerCard';
import { IncomingCallNotification } from '@/components/calls/IncomingCallNotification';

export function DashboardView() {
  const { incomingCall, recentCalls, loading, dismissIncomingCall } = useRealtimeCalls();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerCalls, setCustomerCalls] = useState<Call[]>([]);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalCalls: 0,
    totalCustomers: 0,
    todayCalls: 0,
  });

  // Fetch stats
  useEffect(() => {
    async function fetchStats() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [callsResult, customersResult, todayCallsResult] = await Promise.all([
        supabase.from('calls').select('id', { count: 'exact', head: true }),
        supabase.from('customers').select('id', { count: 'exact', head: true }),
        supabase
          .from('calls')
          .select('id', { count: 'exact', head: true })
          .gte('call_time', today.toISOString()),
      ]);

      setStats({
        totalCalls: callsResult.count || 0,
        totalCustomers: customersResult.count || 0,
        todayCalls: todayCallsResult.count || 0,
      });
    }

    fetchStats();
  }, [recentCalls]);

  // Fetch customer details when selected
  useEffect(() => {
    async function fetchCustomerDetails() {
      if (!selectedCustomer) return;

      const [callsResult, ordersResult] = await Promise.all([
        supabase
          .from('calls')
          .select('*')
          .eq('customer_id', selectedCustomer.id)
          .order('call_time', { ascending: false }),
        supabase
          .from('orders')
          .select('*')
          .eq('customer_id', selectedCustomer.id)
          .order('order_date', { ascending: false }),
      ]);

      setCustomerCalls(callsResult.data || []);
      setCustomerOrders(ordersResult.data || []);
    }

    fetchCustomerDetails();
  }, [selectedCustomer]);

  const handleViewDetails = () => {
    if (incomingCall) {
      setSelectedCustomer(incomingCall.customer);
      dismissIncomingCall();
    }
  };

  const handleUpdateCustomer = (updatedCustomer: Customer) => {
    setSelectedCustomer(updatedCustomer);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Incoming Call Notification */}
      {incomingCall && (
        <IncomingCallNotification
          customer={incomingCall.customer}
          isNewCustomer={incomingCall.isNewCustomer}
          onDismiss={dismissIncomingCall}
          onViewDetails={handleViewDetails}
        />
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Real-time call monitoring and customer management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Today's Calls"
          value={stats.todayCalls}
          subtitle="Incoming calls today"
          icon={<Phone className="w-6 h-6 text-primary" />}
        />
        <StatsCard
          title="Total Calls"
          value={stats.totalCalls}
          subtitle="All time"
          icon={<TrendingUp className="w-6 h-6 text-primary" />}
        />
        <StatsCard
          title="Customers"
          value={stats.totalCustomers}
          subtitle="Registered customers"
          icon={<Users className="w-6 h-6 text-primary" />}
        />
        <StatsCard
          title="Status"
          value="Live"
          subtitle="Real-time monitoring active"
          icon={<Clock className="w-6 h-6 text-success" />}
          trend="up"
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Calls */}
        <RecentCallsList
          calls={recentCalls}
          onSelectCustomer={setSelectedCustomer}
        />

        {/* Selected Customer Details */}
        <div>
          {selectedCustomer ? (
            <CustomerCard
              customer={selectedCustomer}
              calls={customerCalls}
              orders={customerOrders}
              onUpdate={handleUpdateCustomer}
            />
          ) : (
            <div className="bg-card rounded-xl border border-border shadow-card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Customer Details</h3>
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Select a customer to view details</p>
                <p className="text-sm mt-1">Click on a call or wait for incoming calls</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
