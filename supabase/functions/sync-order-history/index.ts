import { createClient } from 'npm:@supabase/supabase-js@2';
import * as XLSX from 'npm:xlsx@0.18.5';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const filePath = 'order history.xlsx';
const contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function authorizeRequest(request: Request, body: { orderNumber?: string; phone?: string }) {
  if (body.orderNumber && body.phone) {
    const { data, error } = await adminClient.from('orders')
      .select('id')
      .eq('order_number', body.orderNumber)
      .eq('customer_phone', body.phone)
      .maybeSingle();
    return !error && Boolean(data);
  }

  const authorization = request.headers.get('Authorization');
  if (!authorization) return false;
  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return false;
  const { data: isAdmin, error: adminError } = await userClient.rpc('is_admin');
  return !adminError && isAdmin === true;
}

async function buildWorkbook() {
  const { data: orders, error } = await adminClient.from('orders')
    .select('display_id,order_number,created_at,source,status,payment_method,payment_status,customer_name,customer_phone,address,city,notes,delivery_area_name,delivery_distance_km,subtotal,delivery_fee,total,order_items(product_name,chocolate_type,flavour,pack_size,quantity,unit_price),payments(method,status,reference,proof_path)')
    .order('display_id', { ascending: true });
  if (error) throw error;

  const orderRows: (string | number)[][] = [['ID', 'Name', 'Address', 'Product', 'Amount']];

  for (const order of orders ?? []) {
    orderRows.push([
      order.display_id,
      order.customer_name ?? '',
      order.address ?? '',
      (order.order_items ?? []).map((item) => `${item.product_name} (${item.pack_size} pcs x ${item.quantity})`).join('; '),
      Number(order.total),
    ]);
  }

  const workbook = XLSX.utils.book_new();
  const ordersSheet = XLSX.utils.aoa_to_sheet(orderRows);
  ordersSheet['!cols'] = [{ wch: 10 }, { wch: 24 }, { wch: 40 }, { wch: 56 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(workbook, ordersSheet, 'Orders');
  return new Uint8Array(XLSX.write(workbook, { bookType: 'xlsx', type: 'array' }));
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return reply({ error: 'Method not allowed.' }, 405);

  try {
    const body = await request.json().catch(() => ({})) as { orderNumber?: string; phone?: string };
    if (!(await authorizeRequest(request, body))) return reply({ error: 'Not authorized.' }, 403);

    const workbookBytes = await buildWorkbook();
    const { error: uploadError } = await adminClient.storage.from('order-exports').upload(filePath, workbookBytes, {
      contentType,
      upsert: true,
    });
    if (uploadError) throw uploadError;

    if (body.orderNumber) return reply({ updated: true });
    const { data: signedFile, error: signedUrlError } = await adminClient.storage
      .from('order-exports')
      .createSignedUrl(filePath, 300, { download: filePath });
    if (signedUrlError) throw signedUrlError;
    return reply({ updated: true, signedUrl: signedFile.signedUrl });
  } catch (error) {
    console.error('order history sync failed', error);
    return reply({ error: 'Could not update the order history workbook.' }, 500);
  }
});