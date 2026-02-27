import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { NewsService } from './news.service';
import { News } from './entities/news.entity';

describe('NewsService', () => {
  let service: NewsService;
  let mockRepo: any;

  beforeEach(async () => {
    mockRepo = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NewsService,
        { provide: getRepositoryToken(News), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<NewsService>(NewsService);
  });

  describe('create', () => {
    it('debe crear una noticia', async () => {
      const dto = {
        titulo: 'Test News',
        descripcion: 'desc',
        contenido: 'content',
        autor: 'author',
      };
      mockRepo.create.mockReturnValue(dto);
      mockRepo.save.mockResolvedValue({ id: 1, ...dto });

      const result = await service.create(dto);
      expect(result.id).toBe(1);
      expect(mockRepo.save).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar lista de noticias', async () => {
      const noticias = [
        { id: 1, titulo: 'News 1' },
        { id: 2, titulo: 'News 2' },
      ];
      mockRepo.find.mockResolvedValue(noticias);

      const result = await service.findAll();
      expect(result).toEqual(noticias);
      expect(mockRepo.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('debe retornar una noticia por ID', async () => {
      const noticia = { id: 1, titulo: 'Test' };
      mockRepo.findOne.mockResolvedValue(noticia);

      const result = await service.findOne(1);
      expect(result).toEqual(noticia);
    });

    it('debe lanzar NotFoundException si no existe', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });
});
