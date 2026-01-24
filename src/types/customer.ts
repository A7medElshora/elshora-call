export interface Customer {
  id: string;
  phone: string;
  name: string;
  address: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Call {
  id: string;
  customer_id: string;
  call_time: string;
  created_at: string;
}

export interface Order {
  id: string;
  customer_id: string;
  order_date: string;
  total: number;
  description: string;
  created_at: string;
}

export interface IncomingCallData {
  customer: Customer;
  isNewCustomer: boolean;
}
