import { useState } from 'react';
import { User, Phone, MapPin, FileText, Clock, Save, Edit2, X } from 'lucide-react';
import { Customer, Call, Order } from '@/types/customer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CustomerCardProps {
  customer: Customer;
  calls: Call[];
  orders: Order[];
  onUpdate: (customer: Customer) => void;
}

export function CustomerCard({ customer, calls, orders, onUpdate }: CustomerCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: customer.name,
    address: customer.address,
    notes: customer.notes,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('customers')
        .update({
          name: formData.name,
          address: formData.address,
          notes: formData.notes,
        })
        .eq('id', customer.id)
        .select()
        .single();

      if (error) throw error;

      onUpdate(data);
      setIsEditing(false);
      toast.success('Customer updated successfully');
    } catch (error) {
      console.error('Error updating customer:', error);
      toast.error('Failed to update customer');
    } finally {
      setSaving(false);
    }
  };

  const lastCall = calls.length > 0 ? calls[0] : null;

  return (
    <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
      {/* Header */}
      <div className="bg-secondary/50 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">
              {customer.name || 'Unknown Customer'}
            </h3>
            <p className="text-sm text-muted-foreground font-mono">{customer.phone}</p>
          </div>
        </div>
        {!isEditing ? (
          <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
            <Edit2 className="w-4 h-4 mr-2" />
            Edit
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsEditing(false);
                setFormData({
                  name: customer.name,
                  address: customer.address,
                  notes: customer.notes,
                });
              }}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Customer name"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Address</label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Customer address"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Notes</label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Add notes about this customer..."
                className="mt-1"
                rows={3}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Address</p>
                <p className="text-sm text-foreground">{customer.address || 'Not set'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Last Call</p>
                <p className="text-sm text-foreground">
                  {lastCall ? format(new Date(lastCall.call_time), 'MMM d, yyyy HH:mm') : 'Never'}
                </p>
              </div>
            </div>
            <div className="col-span-2 flex items-start gap-2">
              <FileText className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Notes</p>
                <p className="text-sm text-foreground">{customer.notes || 'No notes'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Call History */}
        {calls.length > 0 && !isEditing && (
          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-2">Recent Calls</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {calls.slice(0, 5).map((call) => (
                <div
                  key={call.id}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Phone className="w-3 h-3" />
                  <span>{format(new Date(call.call_time), 'MMM d, yyyy HH:mm')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Order History */}
        {orders.length > 0 && !isEditing && (
          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium text-foreground mb-2">Previous Orders</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-muted-foreground">
                    {format(new Date(order.order_date), 'MMM d, yyyy')}
                  </span>
                  <span className="font-medium text-foreground">
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
