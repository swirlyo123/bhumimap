import { Router, Request, Response, NextFunction } from 'express';
import { getVectorTile } from '../services/tile-generator';

const router = Router();

router.get('/:z/:x/:y.pbf', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const z = parseInt(req.params['z'], 10);
    const x = parseInt(req.params['x'], 10);
    const y = parseInt(req.params['y'], 10);

    if (isNaN(z) || isNaN(x) || isNaN(y)) {
      res.status(400).json({ error: 'Invalid tile coordinates' });
      return;
    }

    const tile = await getVectorTile(z, x, y);

    if (!tile || tile.length === 0) {
      res.status(204).send();
      return;
    }

    res.set({
      'Content-Type': 'application/x-protobuf',
      'Content-Encoding': 'gzip',
      'Cache-Control': 'public, max-age=300',
      'Access-Control-Allow-Origin': '*',
    });
    res.send(tile);
  } catch (err) {
    next(err);
  }
});

export default router;
