import fs from "fs";
import path from "path";

export const runtime = "nodejs";

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".mp3":
    case ".mpga":
      return "audio/mpeg";
    case ".wav":
      return "audio/wav";
    case ".ogg":
      return "audio/ogg";
    case ".m4a":
      return "audio/mp4";
    default:
      return "application/octet-stream";
  }
}

export async function GET(
  req: Request,
  { params }: { params: { path: string[] } },
) {
  try {
    const relPath = params.path.join("/");
    const absPath = path.join(process.cwd(), "public", relPath);

    const stat = await fs.promises.stat(absPath);
    const fileSize = stat.size;
    const range = req.headers.get("range");
    const contentType = getMimeType(absPath);

    // Support HTTP Range requests (Partial Content)
    if (range) {
      const bytesPrefix = "bytes=";
      if (!range.startsWith(bytesPrefix)) {
        return new Response("Malformed Range header", { status: 416 });
      }

      const rangeParts = range.substring(bytesPrefix.length).split("-");
      let start = Number(rangeParts[0]);
      let end = rangeParts[1] ? Number(rangeParts[1]) : fileSize - 1;

      if (isNaN(start) || isNaN(end) || start > end || end >= fileSize) {
        return new Response("Invalid Range", { status: 416 });
      }

      const chunkSize = end - start + 1;
      const fileStream = fs.createReadStream(absPath, { start, end });

      return new Response(fileStream as any, {
        status: 206,
        headers: {
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": String(chunkSize),
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    // Full content
    const fileStream = fs.createReadStream(absPath);
    return new Response(fileStream as any, {
      status: 200,
      headers: {
        "Content-Length": String(fileSize),
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err: any) {
    if (err?.code === "ENOENT") {
      return new Response("Not found", { status: 404 });
    }
    return new Response("Internal Server Error", { status: 500 });
  }
}


