// src/common/utils/file.utils.ts
import { promises as fs } from 'fs';
import * as path from 'path';

export async function safeUnlinkByRelativePath(relativePath: string) {
  if (!relativePath) return;

  const normalized = path
    .normalize(relativePath)
    .replace(/^(\.\.(\/|\\|$))+/, '');

  try {
    await fs.unlink(normalized);
  } catch (err) {
    // ✅ แก้ไข: แปลง type ของ err ให้ชัดเจนว่าเป็น Error ของ Node.js
    const error = err as NodeJS.ErrnoException;

    // ถ้าไม่ใช่ error ว่า "หาไฟล์ไม่เจอ" (ENOENT) ให้โยน error ออกไป
    if (error?.code !== 'ENOENT') throw err;
  }
}
