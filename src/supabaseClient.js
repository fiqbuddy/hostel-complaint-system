import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://nioobwogrlomoqzntwtv.supabase.co';
const supabasePublishableKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5pb29id29ncmxvbW9xem50d3R2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4MzM3MzIsImV4cCI6MjA3NzQwOTczMn0.BpYjbDu6vocihlf8tAbSBYCyoPeeFAOwJtCxXwjaFsw';

export const supabase = createClient(supabaseUrl, supabasePublishableKey)