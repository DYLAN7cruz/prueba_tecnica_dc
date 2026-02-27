import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Users } from './entities/users.entity';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let mockRepo: any;
  let mockJwt: any;

  beforeEach(async () => {
    mockRepo = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    mockJwt = {
      sign: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Users), useValue: mockRepo },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('debe registrar un usuario nuevo', async () => {
      const bcrypt = require('bcrypt');
      const dto = { user: 'testuser', password: 'password123' };
      mockRepo.findOne.mockResolvedValue(null);
      mockRepo.create.mockReturnValue({ ...dto, password: 'hashed' });
      mockRepo.save.mockResolvedValue({ id: 1, ...dto });
      bcrypt.hash.mockResolvedValue('hashed');

      const result = await service.register(dto);
      expect(result.user).toBe('testuser');
      expect(mockRepo.save).toHaveBeenCalled();
    });

    it('debe lanzar BadRequestException si el usuario existe', async () => {
      const dto = { user: 'existing', password: 'pass' };
      mockRepo.findOne.mockResolvedValue({ id: 1, user: 'existing' });

      await expect(service.register(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('login', () => {
    it('debe devolver access_token para credenciales válidas', async () => {
      const bcrypt = require('bcrypt');
      const dto = { user: 'testuser', password: 'password123' };
      mockRepo.findOne.mockResolvedValue({ id: 1, user: 'testuser', password: 'hashed' });
      mockJwt.sign.mockReturnValue('fake-token');
      bcrypt.compare.mockResolvedValue(true);

      const result = await service.login(dto);
      expect(result).toHaveProperty('access_token');
      expect(result.access_token).toBe('fake-token');
    });

    it('debe lanzar UnauthorizedException si el usuario no existe', async () => {
      const dto = { user: 'noexist', password: 'pass' };
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });
});
