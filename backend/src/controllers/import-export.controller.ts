import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { ImportExportService } from '../services/import-export.service';
import { sendSuccess, sendError } from '../utils/response';
import { EntityType } from '../types';
import multer from 'multer';
import * as fs from 'fs';

const upload = multer({
  dest: 'uploads/imports/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const importExportService = new ImportExportService();

export class ImportExportController {
  async importData(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      if (!req.file) return sendError(res, 'File is required', 400);

      const entityType = req.body.entityType as EntityType;
      if (!entityType) return sendError(res, 'Entity type is required', 400);

      const result = await importExportService.importData(
        req.file.path,
        entityType,
        req.user.companyId,
        req.user.id
      );

      // Clean up file
      fs.unlinkSync(req.file.path);

      sendSuccess(res, result, 'Import completed successfully');
    } catch (error) {
      next(error);
    }
  }

  async exportData(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);

      const entityType = req.body.entityType as EntityType;
      if (!entityType) return sendError(res, 'Entity type is required', 400);

      const format = (req.body.format || 'xlsx') as 'xlsx' | 'csv';
      const filters = req.body.filters || {};

      const result = await importExportService.exportData(
        entityType,
        req.user.companyId,
        req.user.id,
        filters,
        format
      );

      // Send file directly
      if (result.filePath && fs.existsSync(result.filePath)) {
        const fileName = result.fileName || `${entityType}_export.${format}`;
        res.setHeader('Content-Type', format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.sendFile(result.filePath, (err) => {
          if (err) {
            next(err);
          } else {
            // Clean up file after sending
            setTimeout(() => {
              if (fs.existsSync(result.filePath)) {
                fs.unlinkSync(result.filePath);
              }
            }, 1000);
          }
        });
      } else {
        sendError(res, 'Export file not found', 404);
      }
    } catch (error) {
      next(error);
    }
  }

  async getImportLogs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      const logs = await importExportService.getImportLogs(req.user.companyId);
      sendSuccess(res, logs, 'Import logs retrieved');
    } catch (error) {
      next(error);
    }
  }
}

export const uploadMiddleware = upload.single('file');

