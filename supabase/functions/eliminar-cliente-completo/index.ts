import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { client_id } = await req.json();

    if (!client_id) {
      return new Response(
        JSON.stringify({ error: 'Falta campo requerido: client_id' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    const errores: string[] = [];

    // 1. Obtener el profile_id del cliente
    const { data: clienteData, error: errGet } = await supabase
      .from('clients')
      .select('profile_id')
      .eq('id', client_id)
      .single();

    if (errGet || !clienteData) {
      return new Response(
        JSON.stringify({ error: 'No se encontró el cliente', detalle: errGet?.message }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const profile_id = clienteData.profile_id;

    // 2. Obtener las cuentas (accounts) asociadas al cliente
    const { data: accountsData } = await supabase
      .from('accounts')
      .select('id')
      .eq('client_id', client_id);

    const accountIds = accountsData?.map(a => a.id) || [];

    if (accountIds.length > 0) {
      // 3. Obtener los portafolios de esas cuentas
      const { data: portfoliosData } = await supabase
        .from('portfolios')
        .select('id')
        .in('account_id', accountIds);

      const portfolioIds = portfoliosData?.map(p => p.id) || [];

      if (portfolioIds.length > 0) {
        // 4. Eliminar transacciones asociadas a los portafolios
        const { error: errTx } = await supabase
          .from('transactions')
          .delete()
          .in('portfolio_id', portfolioIds);
        if (errTx) errores.push(`transactions: ${errTx.message}`);

        // 5. Eliminar holdings asociados a los portafolios
        const { error: errHoldings } = await supabase
          .from('holdings')
          .delete()
          .in('portfolio_id', portfolioIds);
        if (errHoldings) errores.push(`holdings: ${errHoldings.message}`);

        // 6. Eliminar portfolios
        const { error: errPortfolios } = await supabase
          .from('portfolios')
          .delete()
          .in('account_id', accountIds);
        if (errPortfolios) errores.push(`portfolios: ${errPortfolios.message}`);
      }

      // 7. Eliminar accounts del cliente
      const { error: errAccounts } = await supabase
        .from('accounts')
        .delete()
        .eq('client_id', client_id);
      if (errAccounts) errores.push(`accounts: ${errAccounts.message}`);
    }

    // 8. Eliminar de user_roles (si existe profile_id)
    if (profile_id) {
      const { error: errUserRoles } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', profile_id);
      if (errUserRoles) errores.push(`user_roles: ${errUserRoles.message}`);
    }

    // 9. Eliminar de clients
    const { error: errClients } = await supabase
      .from('clients')
      .delete()
      .eq('id', client_id);
    if (errClients) errores.push(`clients: ${errClients.message}`);

    // 10. Eliminar de profiles
    if (profile_id) {
      const { error: errProfiles } = await supabase
        .from('profiles')
        .delete()
        .eq('id', profile_id);
      if (errProfiles) errores.push(`profiles: ${errProfiles.message}`);

      // 11. Eliminar usuario de auth.users
      const { error: errAuthUsers } = await supabase.auth.admin.deleteUser(profile_id);
      if (errAuthUsers) errores.push(`auth.users: ${errAuthUsers.message}`);
    }

    if (errores.length > 0) {
      return new Response(
        JSON.stringify({ success: false, errores }),
        { status: 207, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Cliente y todos sus registros asociados eliminados completamente' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ success: false, error: err.message ?? 'Error interno' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
