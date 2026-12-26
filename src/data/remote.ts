// Carregado somente ao abrir a conta. As telas recebem serviços, nunca credenciais.
export async function createRemote(...args: Parameters<typeof import('@supabase/supabase-js').createClient>) {
  const {createClient}=await import('@supabase/supabase-js');
  return createClient(...args);
}
