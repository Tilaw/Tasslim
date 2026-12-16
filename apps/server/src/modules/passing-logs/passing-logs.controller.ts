import type { Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import type { AuthRequest } from '../../middleware/auth.middleware.js';
import { PassingLogsService } from './passing-logs.service.js';

export class PassingLogsController {
    static async listDubai(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const data = await PassingLogsService.listDubaiEntries(req.query.limit as string | undefined);
            res.json({ success: true, data });
        } catch (e) {
            next(e);
        }
    }

    static async createDubai(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const entries = (req.body as any)?.entries;
            if (!Array.isArray(entries) || entries.length === 0) {
                return res.status(400).json({ success: false, error: { message: 'entries array required' } });
            }
            if (entries.length > 50) {
                return res.status(400).json({ success: false, error: { message: 'Maximum 50 lines per submit' } });
            }
            const normalized = entries.map((e: any) => ({
                bikeNumber: String(e.bikeNumber || '').trim(),
                partName: String(e.partName || '').trim(),
                quantity: e.quantity
            }));
            for (const row of normalized) {
                if (!row.bikeNumber || !row.partName) {
                    return res.status(400).json({ success: false, error: { message: 'Each row needs bike number and part name' } });
                }
            }
            const data = await PassingLogsService.createDubaiEntries(normalized);
            res.status(201).json({ success: true, data });
        } catch (e) {
            next(e);
        }
    }

    static async listRiderMovements(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const data = await PassingLogsService.listRiderMovements(req.query.limit as string | undefined);
            res.json({ success: true, data });
        } catch (e) {
            next(e);
        }
    }

    static async createRiderMovement(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const b = req.body as any;
            const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
            
            const bikeNumber = String(b.bikeNumber || '').trim();
            const date = String(b.date || '').trim();
            const direction = String(b.direction || '').trim();
            if (!bikeNumber || !date) {
                return res.status(400).json({ success: false, error: { message: 'bikeNumber and date are required' } });
            }
            if (!direction || !['IN', 'OUT'].includes(direction.toUpperCase())) {
                return res.status(400).json({ success: false, error: { message: 'direction must be IN or OUT' } });
            }

            let handoverPaperData: Buffer | null = null;
            let handoverPaperContentType: string | null = null;
            let handoverPaperOriginalName: string | null = null;
            let passingPaperData: Buffer | null = null;
            let passingPaperContentType: string | null = null;
            let passingPaperOriginalName: string | null = null;

            if (files) {
                if (files.handoverPaper && files.handoverPaper[0]) {
                    handoverPaperData = files.handoverPaper[0].buffer;
                    handoverPaperContentType = files.handoverPaper[0].mimetype;
                    handoverPaperOriginalName = files.handoverPaper[0].originalname.slice(0, 255);
                }
                if (files.passingPaper && files.passingPaper[0]) {
                    passingPaperData = files.passingPaper[0].buffer;
                    passingPaperContentType = files.passingPaper[0].mimetype;
                    passingPaperOriginalName = files.passingPaper[0].originalname.slice(0, 255);
                }
            }

            const data = await PassingLogsService.createRiderMovement({
                bikeNumber,
                phone: b.phone,
                riderName: b.riderName,
                riderId: b.riderId,
                city: b.city,
                company: b.company,
                date,
                time: b.time,
                direction,
                handoverPaperData,
                handoverPaperContentType,
                handoverPaperOriginalName,
                passingPaperData,
                passingPaperContentType,
                passingPaperOriginalName
            });
            res.status(201).json({ success: true, data });
        } catch (e) {
            next(e);
        }
    }

    static async getRiderMovementById(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            const data = await PassingLogsService.getRiderMovementById(id);
            if (!data) {
                return res.status(404).json({ success: false, error: { message: 'Movement not found' } });
            }
            res.json({ success: true, data });
        } catch (e) {
            next(e);
        }
    }

    static async deleteRiderMovement(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            const deleted = await PassingLogsService.deleteRiderMovement(id);
            if (!deleted) {
                return res.status(404).json({ success: false, error: { message: 'Movement not found' } });
            }
            res.json({ success: true, data: { id } });
        } catch (e) {
            next(e);
        }
    }

    static async getRiderMovementDocument(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            const kind = Array.isArray(req.params.kind) ? req.params.kind[0] : req.params.kind;
            if (kind !== 'handover' && kind !== 'passing') {
                return res.status(400).json({ success: false, error: { message: 'Unknown document type' } });
            }

            const document = await PassingLogsService.getRiderMovementDocument(id, kind);
            if (!document) {
                return res.status(404).json({ success: false, error: { message: 'Movement not found' } });
            }

            const originalName = document.originalName || `${kind}-paper`;
            const contentTypes: Record<string, string> = {
                '.jpg': 'image/jpeg',
                '.jpeg': 'image/jpeg',
                '.png': 'image/png',
                '.gif': 'image/gif',
                '.webp': 'image/webp',
                '.pdf': 'application/pdf'
            };
            const contentType = document.contentType || contentTypes[path.extname(originalName).toLowerCase()] || 'application/octet-stream';

            res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(originalName)}`);
            res.setHeader('Cache-Control', 'private, max-age=300');
            res.setHeader('X-Content-Type-Options', 'nosniff');

            if (document.documentData) {
                res.type(contentType).send(Buffer.isBuffer(document.documentData)
                    ? document.documentData
                    : Buffer.from(document.documentData));
                return;
            }

            if (document.filePath) {
                const uploadsRoot = path.resolve(process.cwd(), 'uploads', 'rider-movements');
                const legacyFilePath = path.resolve(uploadsRoot, path.basename(document.filePath));
                if (legacyFilePath.startsWith(`${uploadsRoot}${path.sep}`) && fs.existsSync(legacyFilePath)) {
                    res.sendFile(legacyFilePath);
                    return;
                }
            }

            res.status(404).json({ success: false, error: { message: 'Document file not found' } });
        } catch (e) {
            next(e);
        }
    }
}
