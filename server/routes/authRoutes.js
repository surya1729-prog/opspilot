const router=require('express').Router();const {body}=require('express-validator');const c=require('../controllers/authController');const {protect}=require('../middleware/auth');
router.post('/register',[body('name').trim().notEmpty(),body('email').isEmail().normalizeEmail(),body('password').isLength({min:6})],c.register);
router.post('/login',[body('email').isEmail().normalizeEmail(),body('password').notEmpty()],c.login);
router.get('/me',protect,c.me);router.get('/users',protect,c.users);module.exports=router;
