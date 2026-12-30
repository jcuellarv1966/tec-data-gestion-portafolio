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
    const {
      email,
      password,
      nombre_completo,
      documento,
      telefono,
      pais,
      perfil_riesgo,
      estado_kyc,
      estado_cuenta,
    } = await req.json();

    if (!email || !password || !nombre_completo) {
      return new Response(
        JSON.stringify({ error: 'Faltan campos requeridos: email, password y nombre_completo' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Cliente con service_role (puede crear usuarios en auth.users)
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    const errores: string[] = [];

    // 1. Crear usuario en auth.users
    const { data: authData, error: errAuth } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirmar email para evitar verificación
      user_metadata: {
        full_name: nombre_completo,
      },
    });

    if (errAuth || !authData.user) {
      return new Response(
        JSON.stringify({ error: 'No se pudo crear el usuario de acceso', detalle: errAuth?.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const user_id = authData.user.id;

    // 2. Obtener el role_id del rol 'client'
    const { data: rolData, error: errRoles } = await supabase
      .from('roles')
      .select('id')
      .eq('nombre', 'client')
      .single();

    if (!errRoles && rolData?.id) {
      // 3. Asignar rol en user_roles
      const { error: errUserRoles } = await supabase
        .from('user_roles')
        .insert({
          user_id,
          role_id: rolData.id,
        });
      if (errUserRoles) errores.push(`user_roles: ${errUserRoles.message}`);
    } else {
      errores.push(`roles (lookup): ${errRoles?.message ?? 'no se encontró rol client'}`);
    }

    // 4. Insertar en profiles
    const { error: errProfiles } = await supabase
      .from('profiles')
      .insert({
        id: user_id,
        email,
        nombre_completo,
        rol: 'cliente',
      });
    if (errProfiles) errores.push(`profiles: ${errProfiles.message}`);

    // 5. Insertar en clients (KYC básico)
    const documentoFinal = documento || `WEB-${user_id}`;
    const { error: errClients } = await supabase
      .from('clients')
      .insert({
        profile_id: user_id,
        nombre: nombre_completo,
        correo: email,
        documento: documentoFinal,
        telefono: telefono || null,
        perfil_riesgo: perfil_riesgo || 'moderado',
        estado_kyc: estado_kyc || 'pendiente',
        estado_cuenta: estado_cuenta || 'activo',
      });
    if (errClients) errores.push(`clients: ${errClients.message}`);

    if (errores.length > 0) {
      return new Response(
        JSON.stringify({ success: false, errores, user_id }),
        { status: 207, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Cliente creado completamente con acceso a la plataforma',
        user_id,
        email,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ success: false, error: err.message ?? 'Error interno' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
