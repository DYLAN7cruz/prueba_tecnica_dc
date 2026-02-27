import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { News } from './entities/news.entity';
import { CreateNewsDto } from './dto/create-news.dto';

@Injectable()
export class NewsService {
  constructor(
    @InjectRepository(News)
    private newsRepo: Repository<News>,
  ) {}

  async create(news: CreateNewsDto) {
    const newNews = this.newsRepo.create(news);
    return this.newsRepo.save(newNews);
  }

  async findAll() {
    return await this.newsRepo.find({
      order: { fecha_creacion: 'DESC' }
    });
  }

  async findOne(id: number) {
    const news = await this.newsRepo.findOne({ where: { id } });
    
    if (!news) {
      throw new NotFoundException(`La noticia con ID ${id} no existe`);
    }
    
    return news;
  }
}