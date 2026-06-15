import { NextResponse } from "next/server";
import { getDemoDeliveryByToken } from "@/lib/filepass/demo-server";
import { createR2DownloadUrl } from "@/lib/storage/r2";

type RouteContext = {
  params: Promise<{
    token: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { token } = await context.params;
  const delivery = getDemoDeliveryByToken(token);

  if (!delivery) {
    return NextResponse.json({ error: "download_link_not_found" }, { status: 404 });
  }

  try {
    const signedUrl = await createR2DownloadUrl({
      objectKey: delivery.asset.objectKey,
      filename: delivery.asset.originalFilename,
      expiresInSeconds: 900
    });

    return NextResponse.redirect(signedUrl);
  } catch (error) {
    return NextResponse.json(
      {
        error: "storage_not_configured",
        message:
          error instanceof Error
            ? error.message
            : "Cloudflare R2 credentials are required before real downloads can be signed."
      },
      { status: 501 }
    );
  }
}
