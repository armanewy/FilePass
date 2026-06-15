import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { requireEnv } from "@/lib/env";

export type R2DownloadUrlInput = {
  objectKey: string;
  filename: string;
  expiresInSeconds: number;
};

export async function createR2DownloadUrl(input: R2DownloadUrlInput) {
  const accountId = requireEnv("R2_ACCOUNT_ID");
  const accessKeyId = requireEnv("R2_ACCESS_KEY_ID");
  const secretAccessKey = requireEnv("R2_SECRET_ACCESS_KEY");
  const bucket = requireEnv("R2_BUCKET_NAME");

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey
    }
  });

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: input.objectKey,
    ResponseContentDisposition: `attachment; filename="${sanitizeFilename(input.filename)}"`
  });

  return getSignedUrl(client, command, {
    expiresIn: input.expiresInSeconds
  });
}

function sanitizeFilename(filename: string) {
  return filename.replace(/["\r\n]/g, "_");
}
