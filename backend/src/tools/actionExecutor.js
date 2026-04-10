import fs from 'fs/promises';
import path from 'path';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

const isSafeUrl = (url) => /^https?:\/\//i.test(url);

const resolveWorkspacePath = (fileName) => {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  return path.resolve(env.toolWorkspace, safeName);
};

export const executeTool = async (name, argumentsObject) => {
  switch (name) {
    case 'open_website': {
      if (!isSafeUrl(argumentsObject.url)) {
        throw new AppError(400, 'Only http and https URLs are allowed');
      }

      return {
        ok: true,
        type: 'external-link',
        message: `Open ${argumentsObject.url}`,
        payload: {
          url: argumentsObject.url
        }
      };
    }

    case 'create_file': {
      const filePath = resolveWorkspacePath(argumentsObject.fileName);
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, argumentsObject.content, 'utf8');

      return {
        ok: true,
        type: 'file-created',
        message: `Created ${path.basename(filePath)}`,
        payload: {
          filePath
        }
      };
    }

    default:
      throw new AppError(400, `Unknown tool "${name}"`);
  }
};
