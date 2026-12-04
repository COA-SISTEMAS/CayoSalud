import { createClient } from '@supabase/supabase-js';

// Project public URL and publishable key. Never place a service_role key in the browser.
const supabaseUrl = 'https://fhdqumkmlfjnuiwuohea.supabase.co';
const supabasePublishableKey = 'sb_publishable_xra-lSQzKorlWCGkT_6tFw_5an63TTJ';

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
