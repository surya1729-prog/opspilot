process.env.JWT_SECRET='test-secret';
process.env.NODE_ENV='test';
const request=require('supertest');
const jwt=require('jsonwebtoken');
const {app}=require('../server');

jest.mock('../models/User',()=>{
  const mock={findOne:jest.fn(),findById:jest.fn(),create:jest.fn(),find:jest.fn()};
  return mock;
});
jest.mock('../models/Service',()=>({find:jest.fn(),findById:jest.fn(),findByIdAndUpdate:jest.fn(),findByIdAndDelete:jest.fn(),create:jest.fn()}));
jest.mock('../models/Incident',()=>({find:jest.fn(),findById:jest.fn(),findByIdAndUpdate:jest.fn(),findByIdAndDelete:jest.fn(),create:jest.fn(),countDocuments:jest.fn(),exists:jest.fn(),aggregate:jest.fn()}));

const User=require('../models/User');

describe('OpsPilot API',()=>{
  test('health endpoint responds',async()=>{const r=await request(app).get('/api/health');expect(r.statusCode).toBe(200);expect(r.body.status).toBe('ok')});
  test('registration validation rejects invalid input',async()=>{const r=await request(app).post('/api/auth/register').send({name:'',email:'bad',password:'1'});expect(r.statusCode).toBe(400)});
  test('registration creates a user',async()=>{User.findOne.mockResolvedValue(null);User.create.mockResolvedValue({_id:'507f1f77bcf86cd799439011',name:'Test User',email:'test@example.com',role:'Developer'});const r=await request(app).post('/api/auth/register').send({name:'Test User',email:'test@example.com',password:'password123',role:'Developer'});expect(r.statusCode).toBe(201);expect(r.body.token).toBeTruthy()});
  test('public registration ignores Admin role requests',async()=>{User.findOne.mockResolvedValue(null);User.create.mockResolvedValue({_id:'507f1f77bcf86cd799439012',name:'Untrusted User',email:'untrusted@example.com',role:'Developer'});const r=await request(app).post('/api/auth/register').send({name:'Untrusted User',email:'untrusted@example.com',password:'password123',role:'Admin'});expect(r.statusCode).toBe(201);expect(User.create).toHaveBeenCalledWith({name:'Untrusted User',email:'untrusted@example.com',password:'password123',role:'Developer'});expect(r.body.user.role).toBe('Developer')});
  test('login rejects invalid credentials',async()=>{User.findOne.mockReturnValue({select:jest.fn().mockResolvedValue(null)});const r=await request(app).post('/api/auth/login').send({email:'missing@example.com',password:'password123'});expect(r.statusCode).toBe(401)});
  test('protected route rejects missing token',async()=>{const r=await request(app).get('/api/auth/me');expect(r.statusCode).toBe(401)});
  test('protected route accepts valid token',async()=>{User.findById.mockReturnValue({select:jest.fn().mockResolvedValue({_id:'507f1f77bcf86cd799439011',name:'User',role:'Developer'})});const token=jwt.sign({id:'507f1f77bcf86cd799439011'},'test-secret');const r=await request(app).get('/api/auth/me').set('Authorization',`Bearer ${token}`);expect(r.statusCode).toBe(200)});
});
