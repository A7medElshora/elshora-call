import { Phone, User, MapPin, FileText, X } from 'lucide-react';
import { Customer } from '@/types/customer';
import { Button } from '@/components/ui/button';

interface IncomingCallNotificationProps {
  customer: Customer;
  isNewCustomer: boolean;
  onDismiss: () => void;
  onViewDetails: () => void;
}

export function IncomingCallNotification({
  customer,
  isNewCustomer,
  onDismiss,
  onViewDetails,
}: IncomingCallNotificationProps) {
  return (
    <div className="fixed top-4 right-4 w-96 z-50 animate-slide-in-right">
      <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden">
        {/* Header with pulse animation */}
        <div className="bg-primary p-4 flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-primary-foreground/20 flex items-center justify-center animate-pulse-ring">
              <Phone className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full animate-ping" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-primary-foreground/80">Incoming Call</p>
            <p className="text-lg font-semibold text-primary-foreground font-mono">
              {customer.phone}
            </p>
          </div>
          <button
            onClick={onDismiss}
            className="p-2 rounded-lg hover:bg-primary-foreground/10 transition-colors"
          >
            <X className="w-5 h-5 text-primary-foreground" />
          </button>
        </div>

        {/* Customer info */}
        <div className="p-4 space-y-3">
          {isNewCustomer ? (
            <div className="flex items-center gap-2 text-warning">
              <User className="w-4 h-4" />
              <span className="text-sm font-medium">New Customer</span>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="text-sm font-medium text-foreground">
                    {customer.name || 'Not set'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="text-sm font-medium text-foreground">
                    {customer.address || 'Not set'}
                  </p>
                </div>
              </div>
              {customer.notes && (
                <div className="flex items-start gap-3">
                  <FileText className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Notes</p>
                    <p className="text-sm text-foreground line-clamp-2">{customer.notes}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Actions */}
        <div className="px-4 pb-4 flex gap-2">
          <Button onClick={onViewDetails} className="flex-1">
            View Details
          </Button>
          <Button onClick={onDismiss} variant="outline" className="flex-1">
            Dismiss
          </Button>
        </div>
      </div>
    </div>
  );
}
