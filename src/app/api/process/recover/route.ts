import { NextResponse } from "next/server";
import {
  createServerSideClient,
  createServiceClient,
} from "@/lib/supabase-server";

// Ends the signed-in user's scans that stopped without finishing, and refunds them.
export async function POST() {
  const auth = await createServerSideClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await createServiceClient().rpc("expire_stale_scans", {
    p_user_id: user.id,
  });
  if (error) {
    console.error("Recover error:", error.message);
    return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  }
  return NextResponse.json({ expired: data });
}
