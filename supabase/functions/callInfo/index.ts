import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const url = new URL(req.url);

    if (req.method === 'GET') {
      // GET /callInfo?phone=XXXX
      const phone = url.searchParams.get('phone');
      
      if (!phone) {
        return new Response(
          JSON.stringify({ error: 'Phone parameter is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get customer by phone
      const { data: customer, error: customerError } = await supabase
        .from('customers')
        .select('*')
        .eq('phone', phone)
        .maybeSingle();

      if (customerError) throw customerError;
      
      if (!customer) {
        return new Response(
          JSON.stringify({ error: 'Customer not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get call history
      const { data: calls, error: callsError } = await supabase
        .from('calls')
        .select('*')
        .eq('customer_id', customer.id)
        .order('call_time', { ascending: false });

      if (callsError) throw callsError;

      // Get order history
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_id', customer.id)
        .order('order_date', { ascending: false });

      if (ordersError) throw ordersError;

      const lastCallTime = calls && calls.length > 0 ? calls[0].call_time : null;

      return new Response(
        JSON.stringify({
          phone: customer.phone,
          name: customer.name,
          address: customer.address,
          notes: customer.notes,
          callHistory: calls || [],
          orderHistory: orders || [],
          lastCallTime
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'PUT') {
      // PUT /callInfo/{customerId}
      const pathParts = url.pathname.split('/');
      const customerId = pathParts[pathParts.length - 1];

      if (!customerId || customerId === 'callInfo') {
        return new Response(
          JSON.stringify({ error: 'Customer ID is required in path' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { name, address, notes } = await req.json();

      const { data: updatedCustomer, error: updateError } = await supabase
        .from('customers')
        .update({ name, address, notes })
        .eq('id', customerId)
        .select()
        .single();

      if (updateError) throw updateError;

      return new Response(
        JSON.stringify({ success: true, customer: updatedCustomer }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in callInfo:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
