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
      rol, // Nuevo: rol a asignar ('client' o 'admin')
      actor_id, // Nuevo: ID del usuario que está creando (para validar permisos de admin)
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

    // Determinar rol: por defecto 'cliente', solo admin puede asignar 'admin'
    let rolAsignado = 'cliente';
    let nombreRolDB = 'cliente';
    if (rol === 'admin' && actor_id) {
      const { data: actorRolData, error: errActorRol } = await supabase
        .from('user_roles')
        .select('roles(nombre)')
        .eq('user_id', actor_id)
        .single();

      if (errActorRol || !actorRolData?.roles?.nombre || actorRolData.roles.nombre !== 'admin') {
        errores.push('solo_admin: Solo un administrador puede asignar el rol admin');
      } else {
        rolAsignado = 'admin';
        nombreRolDB = 'admin';
      }
    } else if (rol === 'client' || rol === 'cliente') {
      rolAsignado = 'cliente';
      nombreRolDB = 'cliente';
    }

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

    // 2. Insertar en profiles PRIMERO (user_roles.user_id referencia profiles.id vía FK)
    const rolNombrePerfil = rolAsignado === 'admin' ? 'admin' : 'cliente';
    const { error: errProfiles } = await supabase
      .from('profiles')
      .insert({
        id: user_id,
        email,
        nombre_completo,
        rol: rolNombrePerfil,
      });
    if (errProfiles) errores.push(`profiles: ${errProfiles.message}`);

    // 3. Obtener el role_id del rol asignado e insertar en user_roles (ahora el FK se satisface)
    const { data: rolData, error: errRoles } = await supabase
      .from('roles')
      .select('id')
      .eq('nombre', nombreRolDB)
      .maybeSingle();

    if (!errRoles && rolData?.id) {
      const { error: errUserRoles } = await supabase
        .from('user_roles')
        .insert({
          user_id,
          role_id: rolData.id,
        });
      if (errUserRoles) {
        // Fallback si la tabla user_roles usa role en vez de role_id
        const { error: errUserRolesAlt } = await supabase
          .from('user_roles')
          .insert({
            user_id,
            role: nombreRolDB,
          });
        if (errUserRolesAlt) errores.push(`user_roles: ${errUserRoles.message} / ${errUserRolesAlt.message}`);
      }
    } else {
      // Si no existe la tabla roles, insertar role directamente
      const { error: errUserRolesAlt } = await supabase
        .from('user_roles')
        .insert({
          user_id,
          role: nombreRolDB,
        });
      if (errUserRolesAlt) {
        errores.push(`user_roles: ${errUserRolesAlt.message}`);
      }
    }

    // 4. Insertar en clients (KYC básico)
    const documentoFinal = documento || `WEB-${user_id}`;
    const { data: clienteInsertado, error: errClients } = await supabase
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
      })
      .select('id')
      .single();
    if (errClients) errores.push(`clients: ${errClients.message}`);

    // 6. Insertar en accounts (cuenta vinculada al cliente)
    let cuentaId = null;
    if (!errClients && clienteInsertado?.id) {
      const { data: cuentaData, error: errAccounts } = await supabase
        .from('accounts')
        .insert({
          client_id: clienteInsertado.id,
          nombre: 'Cuenta Principal',
          moneda: 'USD',
          saldo_actual: 0,
        })
        .select('id')
        .single();
      if (errAccounts) errores.push(`accounts: ${errAccounts.message}`);
      else cuentaId = cuentaData?.id;
    }

    // 7. Insertar en portfolios (cartera vinculada a la cuenta)
    let portfolioId = null;
    if (cuentaId) {
      const { data: portfolioData, error: errPortfolios } = await supabase
        .from('portfolios')
        .insert({
          account_id: cuentaId,
          nombre: 'Cartera Principal',
          valor_actual: 0,
          efectivo_disponible: 0,
          capital_inicial: 0,
          rentabilidad: 0,
          objetivo: 100000,
          objetivo_pct: 0,
          horizonte: 'Largo plazo',
          benchmark: 'S&P 500',
        })
        .select('id')
        .single();
      if (errPortfolios) errores.push(`portfolios: ${errPortfolios.message}`);
      else portfolioId = portfolioData?.id;
    }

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
        cliente_id: clienteInsertado?.id,
        cuenta_id: cuentaId,
        portfolio_id: portfolioId,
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
