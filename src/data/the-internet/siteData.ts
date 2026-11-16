import path from 'node:path';

export const baseUrl = 'https://the-internet.herokuapp.com';

// TC05 runs on a JS Bin page, not on the-internet.
export const multiSelectPageUrl = 'https://output.jsbin.com/osebed/2';

// Upload source and download targets both live in the repo download/ folder (CLAUDE.md).
export const downloadFolder = path.resolve('download');

export function downloadPath(fileName: string): string {
  return path.join(downloadFolder, fileName);
}
