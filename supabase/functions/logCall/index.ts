import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface LogCallRequest {
  phone: string;
  callTime: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { phone, callTime }: LogCallRequest = await req.json();

    if (!phone || !callTime) {
      return new Response(
        JSON.stringify({ error: 'Phone and callTime are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if customer exists by phone
    let { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    if (customerError) {
      throw customerError;
    }

    // If customer doesn't exist, create new one
    if (!customer) {
      const { data: newCustomer, error: createError } = await supabase
        .from('customers')
        .insert({ phone, name: '', address: '', notes: '' })
        .select()
        .single();

      if (createError) throw createError;
      customer = newCustomer;
    }

    // Save call log
    const { error: callError } = await supabase
      .from('calls')
      .insert({ 
        customer_id: customer.id, 
        call_time: callTime 
      });

    if (callError) throw callError;

    // Return success with customer data
    return new Response(
      JSON.stringify({ 
        success: true, 
        customerId: customer.id,
        customer 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in logCall:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
