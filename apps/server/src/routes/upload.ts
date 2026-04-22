import { Router, Request, Response, NextFunction } from 'express';
import path from 'path';
import { prisma } from '../config/database';
import { uploadMiddleware } from '../middleware/upload';
import { enqueueProcessUpload } from '../jobs/queue';
import { approveUpload } from '../jobs/process-upload';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

router.post('/', uploadMiddleware.array('files', 10), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) throw new AppError(400, 'No files uploaded');

    const { documentType, villageName, notes } = req.body as Record<string, string>;

    const uploads = await Promise.all(
      files.map(async (file) => {
        const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
        const upload = await prisma.upload.create({
          data: {
            fileName: file.originalname,
            fileType: file.mimetype,
            filePath: file.path,
            fileSize: file.size,
            status: 'pending',
            documentType: documentType ?? null,
            villageName: villageName ?? null,
            notes: notes ?? null,
          },
        });

        await enqueueProcessUpload({
          uploadId: upload.id,
          filePath: file.path,
          fileType: file.mimetype,
          documentType: documentType ?? null,
          villageName: villageName ?? null,
        });

        logger.info(`Created upload ${upload.id} for ${file.originalname}`);
        return upload;
      })
    );

    res.status(201).json(uploads);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const uploads = await prisma.upload.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(uploads);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const upload = await prisma.upload.findUnique({ where: { id: req.params['id'] } });
    if (!upload) throw new AppError(404, 'Upload not found');
    res.json(upload);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/process', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const upload = await prisma.upload.findUnique({ where: { id: req.params['id'] } });
    if (!upload) throw new AppError(404, 'Upload not found');

    await prisma.upload.update({
      where: { id: upload.id },
      data: { status: 'pending', errorMessage: null, processingLog: [] },
    });

    await enqueueProcessUpload({
      uploadId: upload.id,
      filePath: upload.filePath,
      fileType: upload.fileType,
      documentType: upload.documentType ?? null,
      villageName: upload.villageName ?? null,
    });

    res.json({ message: 'Reprocessing queued' });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/approve', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await approveUpload(req.params['id']);
    res.json({ message: 'Data approved and saved', ...result });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.upload.delete({ where: { id: req.params['id'] } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
