import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { Role } from '@prisma/client';

describe('OrdersController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let customerToken: string;
  let adminToken: string;
  let operatorToken: string;
  let dishId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    
    prisma = app.get<PrismaService>(PrismaService);
    
    await app.init();

    // Create test users
    const customerRes = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'customer-orders@example.com',
        password: 'password123',
        fullName: 'Customer Orders',
        role: Role.CUSTOMER,
      });
    customerToken = customerRes.body.accessToken;

    const adminRes = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'admin-orders@example.com',
        password: 'password123',
        fullName: 'Admin Orders',
        role: Role.ADMIN,
      });
    adminToken = adminRes.body.accessToken;

    const operatorRes = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'operator-orders@example.com',
        password: 'password123',
        fullName: 'Operator Orders',
        role: Role.OPERATOR,
      });
    operatorToken = operatorRes.body.accessToken;

    // Get a dish for orders
    const dishes = await prisma.dish.findFirst();
    dishId = dishes.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/orders (POST)', () => {
    it('should create an order as customer', () => {
      return request(app.getHttpServer())
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          dishes: [
            {
              dishId,
              quantity: 2,
            },
          ],
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('staffNumber');
          expect(res.body).toHaveProperty('status', 'PENDING_PAYMENT');
        });
    });

    it('should not create order without authentication', () => {
      return request(app.getHttpServer())
        .post('/api/orders')
        .send({
          dishes: [
            {
              dishId,
              quantity: 2,
            },
          ],
        })
        .expect(401);
    });
  });

  describe('/api/orders (GET)', () => {
    it('should get orders as customer', () => {
      return request(app.getHttpServer())
        .get('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it('should get all orders as admin', () => {
      return request(app.getHttpServer())
        .get('/api/orders')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });
  });

  describe('/api/orders/:id/pay (PUT)', () => {
    it('should pay for own order', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          dishes: [
            {
              dishId,
              quantity: 1,
            },
          ],
        });

      const orderId = createRes.body.id;

      return request(app.getHttpServer())
        .put(`/api/orders/${orderId}/pay`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status', 'PAID');
          expect(res.body).toHaveProperty('qrToken');
          expect(res.body).toHaveProperty('qrCodeDataUrl');
        });
    });
  });
});
