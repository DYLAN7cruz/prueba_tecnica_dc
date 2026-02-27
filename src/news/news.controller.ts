import { Controller, Post, Body, Get, UseGuards, Param, Patch, Delete, HttpCode } from '@nestjs/common';
import { NewsService } from './news.service';
import { News } from './entities/news.entity';
import { CreateNewsDto } from './dto/create-news.dto';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Post()
  @HttpCode(201)
  async create(@Body() news: CreateNewsDto) {
    const created = await this.newsService.create(news);
    return {
      message: 'Noticia registrada correctamente',
      news: created,
    };
  }

  @Get()
  findAll() {
    return this.newsService.findAll();
  }
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.newsService.findOne(+id);
  }
}
