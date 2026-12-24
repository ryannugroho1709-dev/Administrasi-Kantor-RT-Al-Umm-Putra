// Berjalan sebelum setiap /api/* (bukan berkas statis, supaya kuota Functions tidak terpakai): memasang kunci server Supabase (header x-kunci-server dari secret SUPABASE_KUNCI_SERVER) untuk sb() di _wali.js.
import { pasangKunciServer } from "../_wali.js";
export async function onRequest(context) {
  pasangKunciServer(context.env);
  return context.next();
}
