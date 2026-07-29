import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://rpdeyqhmupyqjwuqgxap.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImFlYWYyNzE1LTk5OWUtNDA3Yi05OTMwLTEwNzAyYzBlYWQ3ZSJ9.eyJwcm9qZWN0SWQiOiJycGRleXFobXVweXFqd3VxZ3hhcCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzg1Mjg0ODQwLCJleHAiOjIxMDA2NDQ4NDAsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.kSTcTaOXi23QbgRjoDipyj-gHrPqUzXWImetSzyr_II';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };