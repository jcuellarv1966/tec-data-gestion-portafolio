import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

serve(async (req) => {
  // CORS headers
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } });
  }

  try {
    const { user_id, email, nombre_completo } = await req.json();

    if (!user_id || !email) {
      return new Response(
        JSON.stringify({ error: 'Faltan campos requeridos: user_id y email' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Cliente con service_role (bypassea RLS)
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    const errores: string[] = [];

    // 1. Insertar en profiles
    const { error: errProfiles } = await supabase.from('profiles').insert({
      id: user_id,
      email,
      nombre_completo: nombre_completo || '',
      rol: 'cliente',
    });
    if (errProfiles) errores.push(`profiles: ${errProfiles.message}`);

    // 2. Obtener role_id de 'client' y asignar en user_roles
    const { data: rolData, error: errRoles } = await supabase
      .from('roles')
      .select('id')
      .eq('nombre', 'client')
      .single();

    if (!errRoles && rolData?.id) {
      const { error: errUserRoles } = await supabase.from('user_roles').insert({
        user_id,
        role_id: rolData.id,
      });
      if (errUserRoles) errores.push(`user_roles: ${errUserRoles.message}`);
    } else {
      errores.push(`roles (lookup): ${errRoles?.message ?? 'no se encontró rol client'}`);
    }

    // 3. Insertar en clients (KYC básico)
    const documento = `WEB-${user_id}`;
    const { error: errClients } = await supabase.from('clients').insert({
      profile_id: user_id,
      nombre: nombre_completo || '',
      correo: email,
      documento,
      telefono: null,
      perfil_riesgo: 'moderado',
      estado_kyc: 'pendiente',
      estado_cuenta: 'activo',
    });
    if (errClients) errores.push(`clients: ${errClients.message}`);

    if (errores.length > 0) {
      return new Response(
        JSON.stringify({ success: false, errores }),
        { status: 207, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Cliente registrado completamente' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ success: false, error: err.message ?? 'Error interno' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
