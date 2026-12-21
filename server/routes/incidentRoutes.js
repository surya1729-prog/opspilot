const router=require('express').Router();const {body}=require('express-validator');const c=require('../controllers/incidentController');const {protect,authorize}=require('../middleware/auth');
router.use(protect);
router.get('/',c.list);router.get('/:id',c.get);
router.post('/',[body('title').trim().notEmpty(),body('description').trim().notEmpty(),body('affectedService').notEmpty(),body('severity').optional().isIn(['Critical','High','Medium','Low'])],authorize('Admin','Developer'),c.create);
router.put('/:id',[body('status').optional().isIn(['Open','Investigating','Resolved','Closed']),body('severity').optional().isIn(['Critical','High','Medium','Low'])],authorize('Admin','Developer'),c.update);
router.delete('/:id',authorize('Admin'),c.remove);router.post('/:id/comments',authorize('Admin','Developer'),c.addComment);module.exports=router;
