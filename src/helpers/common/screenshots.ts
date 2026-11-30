import fs from "node:fs";
import path from "node:path";

// Screenshots written by the tests live here (git-ignored).
export const SCREENSHOT_FOLDER = path.resolve("screenshots");

const PNG_SIGNATURE = "89504e470d0a1a0a";

export function screenshotPath(fileName: string): string {
  return path.join(SCREENSHOT_FOLDER, fileName);
}

// "TC23: Failure screenshot" becomes "TC23-Failure-screenshot", safe to use in a file name.
export function toFileSafeName(title: string): string {
  return title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function failureScreenshotName(testTitle: string): string {
  return `failure-${toFileSafeName(testTitle)}.png`;
}

export function removeFileIfExists(filePath: string): void {
  fs.rmSync(filePath, { force: true });
}

// Reads the image size from the PNG header, so no image library is needed.
export function readPngSize(filePath: string): { width: number; height: number } {
  const header = fs.readFileSync(filePath).subarray(0, 24);
  if (header.subarray(0, 8).toString("hex") !== PNG_SIGNATURE) {
    throw new Error(`${filePath} is not a PNG file`);
  }
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
}
