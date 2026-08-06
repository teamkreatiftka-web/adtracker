import { createClient } from '@supabase/supabase-js';

// URL dan Kunci anonim dimasukkan langsung ke dalam kode sesuai permintaan
const supabaseUrl = 'https://jqzwqctbyzbmrngmklno.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpxendxY3RieXpibXJuZ21rbG5vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4OTIyNzAsImV4cCI6MjA5NDQ2ODI3MH0.oK3MbXzROYIITzGqGBtRalhPn92wWlDXxMmqdxyjWJg';

export const supabase = createClient(supabaseUrl, supabaseKey);
