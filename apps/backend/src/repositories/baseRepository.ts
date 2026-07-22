import { prisma } from '../config';

export abstract class BaseRepository {
  protected get db() {
    return prisma;
  }
}
