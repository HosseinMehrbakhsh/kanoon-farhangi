
import { supabase } from "./supabase";

export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from("clubs")
    .select("*");

  if (error) {
    console.error("Supabase connection error:", error);
    return;
  }

  console.log("Supabase connected successfully!");
  console.log("Clubs:", data);
}
