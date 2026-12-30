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
  // Manejar preflight CORS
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

    // Cliente con service_role (bypassea RLS y puede acceder a auth.users)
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

    if (errGet || !clienteData?.profile_id) {
      return new Response(
        JSON.stringify({ error: 'No se encontró el cliente', detalle: errGet?.message }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const profile_id = clienteData.profile_id;

    // 2. Eliminar de user_roles
    const { error: errUserRoles } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', profile_id);
    if (errUserRoles) errores.push(`user_roles: ${errUserRoles.message}`);

    // 3. Eliminar de profiles
    const { error: errProfiles } = await supabase
      .from('profiles')
      .delete()
      .eq('id', profile_id);
    if (errProfiles) errores.push(`profiles: ${errProfiles.message}`);

    // 4. Eliminar de clients
    const { error: errClients } = await supabase
      .from('clients')
      .delete()
      .eq('id', client_id);
    if (errClients) errores.push(`clients: ${errClients.message}`);

    // 5. Eliminar de auth.users (requiere service_role)
    const { error: errAuthUsers } = await supabase.auth.admin.deleteUser(profile_id);
    if (errAuthUsers) errores.push(`auth.users: ${errAuthUsers.message}`);

    if (errores.length > 0) {
      return new Response(
        JSON.stringify({ success: false, errores }),
        { status: 207, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Cliente eliminado completamente' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ success: false, error: err.message ?? 'Error interno' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
