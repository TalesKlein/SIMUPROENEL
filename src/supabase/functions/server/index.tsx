import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createSupabaseClient, createPublicClient } from "./database.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// ============================================
// HEALTH CHECK
// ============================================

app.get("/make-server-713fb2b2/health", async (c) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  
  const diagnosis: any = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: {
      SUPABASE_URL: supabaseUrl ? '✅ Configured' : '❌ Missing',
      SUPABASE_ANON_KEY: supabaseAnonKey ? '✅ Configured' : '❌ Missing',
      SUPABASE_SERVICE_ROLE_KEY: supabaseServiceKey ? '✅ Configured' : '❌ Missing',
    },
    environmentDetails: {
      SUPABASE_URL_length: supabaseUrl?.length || 0,
      SUPABASE_ANON_KEY_length: supabaseAnonKey?.length || 0,
      SUPABASE_SERVICE_ROLE_KEY_length: supabaseServiceKey?.length || 0,
      SUPABASE_URL_preview: supabaseUrl ? `${supabaseUrl.substring(0, 20)}...` : 'N/A',
    },
    endpoints: {
      auth_signin: '/make-server-713fb2b2/auth/signin',
      auth_signup: '/make-server-713fb2b2/auth/signup',
      auth_session: '/make-server-713fb2b2/auth/session',
    }
  };
  
  // Verificar conexión a base de datos
  try {
    const supabase = createSupabaseClient();
    const { error } = await supabase.from('profiles').select('id').limit(1);
    diagnosis.database = error 
      ? `❌ Error: ${error.message}` 
      : '✅ Connected';
    
    if (error) {
      diagnosis.databaseErrorDetails = {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      };
    }
  } catch (error) {
    diagnosis.database = `❌ Exception: ${String(error)}`;
    diagnosis.databaseException = String(error);
  }
  
  // Verificar que podemos crear un cliente público
  try {
    const publicClient = createPublicClient();
    diagnosis.publicClient = '✅ Created successfully';
  } catch (error) {
    diagnosis.publicClient = `❌ Error: ${String(error)}`;
  }
  
  return c.json(diagnosis);
});

// ============================================
// AUTENTICACIÓN
// ============================================

// Middleware para verificar autenticación
async function verifyAuth(c: any) {
  const authHeader = c.req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.split(' ')[1];
  const supabase = createPublicClient();
  
  const { data: { user }, error } = await supabase.auth.getUser(token);
  
  if (error || !user) {
    return null;
  }

  return user;
}

// Sign Up
app.post("/make-server-713fb2b2/auth/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, fullName, company } = body;

    if (!email || !password) {
      return c.json({ 
        success: false,
        error: 'Email y contraseña son requeridos' 
      }, 400);
    }

    const supabase = createSupabaseClient();

    // Crear usuario con auto-confirmación de email
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirmar email ya que no hay servidor de email configurado
      user_metadata: {
        full_name: fullName || '',
        company: company || ''
      }
    });

    if (error) {
      console.error('Signup error:', error);
      return c.json({ 
        success: false,
        error: error.message 
      }, 400);
    }

    // Crear perfil del usuario
    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          email: data.user.email,
          full_name: fullName || '',
          company: company || '',
          role: 'user'
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
      }
    }

    return c.json({ 
      success: true, 
      user: data.user,
      message: 'Usuario creado exitosamente'
    });
  } catch (error) {
    console.error('Signup exception:', error);
    return c.json({ 
      success: false,
      error: String(error) 
    }, 500);
  }
});

// Sign In
app.post("/make-server-713fb2b2/auth/signin", async (c) => {
  try {
    console.log('=== SIGNIN REQUEST START ===');
    
    // Verificar que el header de autorización esté presente
    const authHeader = c.req.header('Authorization');
    console.log('Authorization header present:', !!authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('Missing or invalid authorization header');
      return c.json({ 
        code: 401,
        success: false,
        message: 'Missing authorization header',
        error: 'El header de autorización (publicAnonKey) es requerido para esta petición',
        details: 'Asegúrate de incluir el header: Authorization: Bearer <publicAnonKey>'
      }, 401);
    }
    
    const body = await c.req.json();
    const { email, password } = body;

    console.log('Email:', email);
    console.log('Password length:', password?.length);

    if (!email || !password) {
      console.error('Missing credentials');
      return c.json({ 
        success: false,
        error: 'Email y contraseña son requeridos' 
      }, 400);
    }

    // Verificar variables de entorno
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Missing environment variables');
      return c.json({ 
        success: false,
        error: 'Configuración del servidor incompleta. Contacta al administrador.' 
      }, 500);
    }

    const supabase = createPublicClient();
    
    console.log('Attempting Supabase auth...');
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.error('Supabase signin error:', error);
      
      // Mensajes de error más específicos
      let userMessage = 'Credenciales incorrectas';
      
      if (error.message.includes('Invalid login credentials')) {
        userMessage = 'Email o contraseña incorrectos. Verifica tus credenciales.';
      } else if (error.message.includes('Email not confirmed')) {
        userMessage = 'Email no confirmado. Por favor confirma tu email.';
      } else if (error.message.includes('User not found')) {
        userMessage = 'Usuario no encontrado. Verifica tu email.';
      }
      
      return c.json({ 
        success: false,
        error: userMessage,
        details: error.message 
      }, 401);
    }

    if (!data.user || !data.session) {
      console.error('No user or session returned');
      return c.json({ 
        success: false,
        error: 'Error al crear sesión' 
      }, 500);
    }

    console.log('User authenticated:', data.user.id);
    
    // Obtener perfil del usuario
    console.log('Fetching user profile...');
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      console.error('Profile fetch error:', profileError);
      // No bloqueamos el login si el perfil no existe
      console.warn('Profile not found, continuing without profile');
    } else {
      console.log('Profile found:', profile?.full_name);
    }

    console.log('=== SIGNIN SUCCESS ===');
    return c.json({
      success: true,
      session: data.session,
      user: data.user,
      profile: profile || null
    });
  } catch (error) {
    console.error('=== SIGNIN EXCEPTION ===');
    console.error('Exception:', error);
    return c.json({ 
      success: false,
      error: 'Error del servidor al procesar login',
      details: String(error)
    }, 500);
  }
});

// Get Session
app.get("/make-server-713fb2b2/auth/session", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ 
        success: false,
        error: 'No autorizado' 
      }, 401);
    }

    const supabase = createSupabaseClient();
    
    // Obtener perfil del usuario
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return c.json({
      success: true,
      user: user,
      profile: profile
    });
  } catch (error) {
    console.error('Session error:', error);
    return c.json({ 
      success: false,
      error: String(error) 
    }, 500);
  }
});

// Sign Out
app.post("/make-server-713fb2b2/auth/signout", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (user) {
      const authHeader = c.req.header('Authorization');
      const token = authHeader?.split(' ')[1];
      
      if (token) {
        const supabase = createPublicClient();
        await supabase.auth.signOut();
      }
    }

    return c.json({ 
      success: true,
      message: 'Sesión cerrada exitosamente' 
    });
  } catch (error) {
    console.error('Signout error:', error);
    return c.json({ 
      success: true, // Devolvemos success true de todos modos
      message: 'Sesión cerrada' 
    });
  }
});

// ============================================
// CLIENTES
// ============================================

// Obtener todos los clientes del usuario
app.get("/make-server-713fb2b2/clients", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const supabase = createSupabaseClient();
    
    const { data: clients, error } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching clients:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true, clients: clients || [] });
  } catch (error) {
    console.error('Exception fetching clients:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Crear un nuevo cliente
app.post("/make-server-713fb2b2/clients", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { name, rut, contact, email, phone, status } = body;

    if (!name || !rut) {
      return c.json({ error: 'Name and RUT are required' }, 400);
    }

    const supabase = createSupabaseClient();
    
    const { data: client, error } = await supabase
      .from('clients')
      .insert({
        user_id: user.id,
        name,
        rut,
        contact: contact || null,
        email: email || null,
        phone: phone || null,
        status: status || 'potential'
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating client:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true, client });
  } catch (error) {
    console.error('Exception creating client:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Actualizar un cliente
app.put("/make-server-713fb2b2/clients/:id", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const clientId = c.req.param('id');
    const body = await c.req.json();

    const supabase = createSupabaseClient();
    
    const { data: client, error } = await supabase
      .from('clients')
      .update(body)
      .eq('id', clientId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating client:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true, client });
  } catch (error) {
    console.error('Exception updating client:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Eliminar un cliente
app.delete("/make-server-713fb2b2/clients/:id", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const clientId = c.req.param('id');

    const supabase = createSupabaseClient();
    
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', clientId)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error deleting client:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Exception deleting client:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============================================
// PROPUESTAS
// ============================================

// Obtener todas las propuestas del usuario
app.get("/make-server-713fb2b2/proposals", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const supabase = createSupabaseClient();
    
    const { data: proposals, error } = await supabase
      .from('proposals')
      .select(`
        *,
        branches (*),
        extra_services (*)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching proposals:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true, proposals: proposals || [] });
  } catch (error) {
    console.error('Exception fetching proposals:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Crear una nueva propuesta
app.post("/make-server-713fb2b2/proposals", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { 
      client_id,
      client_name,
      rut,
      address,
      contract_years,
      auto_generation,
      total_amount,
      status,
      is_draft,
      gwh_offered,
      branches,
      extra_services
    } = body;

    if (!client_name || !rut) {
      return c.json({ error: 'Client name and RUT are required' }, 400);
    }

    const supabase = createSupabaseClient();
    
    // Crear propuesta
    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .insert({
        user_id: user.id,
        client_id: client_id || null,
        client_name,
        rut,
        address: address || null,
        contract_years: contract_years || null,
        auto_generation: auto_generation || false,
        total_amount: total_amount || null,
        status: status || 'internal-review',
        is_draft: is_draft !== undefined ? is_draft : true,
        gwh_offered: gwh_offered || null,
        version: 1
      })
      .select()
      .single();

    if (proposalError) {
      console.error('Error creating proposal:', proposalError);
      return c.json({ error: proposalError.message }, 400);
    }

    // Crear branches si existen
    if (branches && branches.length > 0) {
      const branchesData = branches.map((branch: any) => ({
        ...branch,
        proposal_id: proposal.id
      }));

      const { error: branchesError } = await supabase
        .from('branches')
        .insert(branchesData);

      if (branchesError) {
        console.error('Error creating branches:', branchesError);
      }
    }

    // Crear extra services si existen
    if (extra_services && extra_services.length > 0) {
      const servicesData = extra_services.map((service: any) => ({
        ...service,
        proposal_id: proposal.id
      }));

      const { error: servicesError } = await supabase
        .from('extra_services')
        .insert(servicesData);

      if (servicesError) {
        console.error('Error creating extra services:', servicesError);
      }
    }

    // Obtener propuesta completa con relaciones
    const { data: fullProposal } = await supabase
      .from('proposals')
      .select(`
        *,
        branches (*),
        extra_services (*)
      `)
      .eq('id', proposal.id)
      .single();

    return c.json({ success: true, proposal: fullProposal });
  } catch (error) {
    console.error('Exception creating proposal:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Actualizar una propuesta
app.put("/make-server-713fb2b2/proposals/:id", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const proposalId = c.req.param('id');
    const body = await c.req.json();
    const { branches, extra_services, ...proposalData } = body;

    const supabase = createSupabaseClient();
    
    // Actualizar propuesta
    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .update(proposalData)
      .eq('id', proposalId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (proposalError) {
      console.error('Error updating proposal:', proposalError);
      return c.json({ error: proposalError.message }, 400);
    }

    // Si hay branches, actualizar
    if (branches) {
      // Eliminar branches existentes
      await supabase
        .from('branches')
        .delete()
        .eq('proposal_id', proposalId);

      // Insertar nuevos branches
      if (branches.length > 0) {
        const branchesData = branches.map((branch: any) => ({
          ...branch,
          proposal_id: proposalId
        }));

        await supabase
          .from('branches')
          .insert(branchesData);
      }
    }

    // Si hay extra services, actualizar
    if (extra_services) {
      // Eliminar servicios existentes
      await supabase
        .from('extra_services')
        .delete()
        .eq('proposal_id', proposalId);

      // Insertar nuevos servicios
      if (extra_services.length > 0) {
        const servicesData = extra_services.map((service: any) => ({
          ...service,
          proposal_id: proposalId
        }));

        await supabase
          .from('extra_services')
          .insert(servicesData);
      }
    }

    // Obtener propuesta completa
    const { data: fullProposal } = await supabase
      .from('proposals')
      .select(`
        *,
        branches (*),
        extra_services (*)
      `)
      .eq('id', proposalId)
      .single();

    return c.json({ success: true, proposal: fullProposal });
  } catch (error) {
    console.error('Exception updating proposal:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Eliminar una propuesta
app.delete("/make-server-713fb2b2/proposals/:id", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const proposalId = c.req.param('id');

    const supabase = createSupabaseClient();
    
    const { error } = await supabase
      .from('proposals')
      .delete()
      .eq('id', proposalId)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error deleting proposal:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Exception deleting proposal:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============================================
// PRICING DATA
// ============================================

// Obtener todos los datos de precios
app.get("/make-server-713fb2b2/pricing", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const supabase = createSupabaseClient();
    
    const { data: pricingData, error } = await supabase
      .from('pricing_data')
      .select('*')
      .eq('is_active', true)
      .order('region', { ascending: true });

    if (error) {
      console.error('Error fetching pricing data:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true, pricingData: pricingData || [] });
  } catch (error) {
    console.error('Exception fetching pricing data:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Crear o actualizar datos de precios (solo admin)
app.post("/make-server-713fb2b2/pricing", async (c) => {
  try {
    const user = await verifyAuth(c);
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Verificar que el usuario es admin
    const supabase = createSupabaseClient();
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return c.json({ error: 'Only admins can modify pricing data' }, 403);
    }

    const body = await c.req.json();

    const { data: pricing, error } = await supabase
      .from('pricing_data')
      .insert(body)
      .select()
      .single();

    if (error) {
      console.error('Error creating pricing data:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true, pricing });
  } catch (error) {
    console.error('Exception creating pricing data:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Start the server
Deno.serve(app.fetch);