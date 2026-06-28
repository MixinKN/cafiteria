import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('MenuController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/menu (GET)', () => {
    it('should get all menus without authentication', () => {
      return request(app.getHttpServer())
        .get('/api/menu')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('/api/menu/today (GET)', () => {
    it('should get today\'s menu', () => {
      return request(app.getHttpServer())
        .get('/api/menu/today')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('weekday');
          expect(res.body).toHaveProperty('dishes');
        });
    });

    it('should filter by allergens', () => {
      return request(app.getHttpServer())
        .get('/api/menu/today')
        .query({ excludeIngredients: 'ingredient-id-1,ingredient-id-2' })
        .expect(200);
    });
  });

  describe('/api/menu/weekday/:weekday (GET)', () => {
    it('should get menu by weekday', () => {
      return request(app.getHttpServer())
        .get('/api/menu/weekday/1')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('weekday', 1);
        });
    });

    it('should reject invalid weekday', () => {
      return request(app.getHttpServer())
        .get('/api/menu/weekday/8')
        .expect(400);
    });
  });
});
