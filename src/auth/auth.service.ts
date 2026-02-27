import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Users } from './entities/users.entity';
import { CreateUserDto } from './dto/create-users.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Users)
    private userRepo: Repository<Users>,
    private jwtService: JwtService,
  ) {}

  async register(dto: CreateUserDto) {
    const exists = await this.userRepo.findOne({ where: { user: dto.user } });
    if (exists) {
      throw new BadRequestException('El usuario ya existe'); 
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const newUser = this.userRepo.create({ user: dto.user, password: hashedPassword });
    return this.userRepo.save(newUser);
  }

  async login(dto: CreateUserDto) {
    const user = await this.userRepo.findOne({ where: { user: dto.user } });
    if (!user) throw new UnauthorizedException('Credenciales inválidas');

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Credenciales inválidas');

    const payload = { sub: user.id, user: user.user };
    return { access_token: this.jwtService.sign(payload) };
  }
}
