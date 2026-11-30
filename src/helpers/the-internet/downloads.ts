import path from "node:path";

// Upload source and download targets both live in the repo download/ folder.
export const DOWNLOAD_FOLDER = path.resolve("download");

export function downloadPath(fileName: string): string {
  return path.join(DOWNLOAD_FOLDER, fileName);
}
