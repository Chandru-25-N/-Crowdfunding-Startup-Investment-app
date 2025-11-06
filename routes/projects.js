const express = require('express');
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const auth = require('../middleware/auth');

const router = express.Router();

// list (public)
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// create (auth)
router.post('/', auth, [
  body('title').trim().notEmpty().withMessage('Title required'),
  body('goal').isNumeric().withMessage('Goal must be a number')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { title, description, goal } = req.body;
    const proj = new Project({ title, description: description || '', goal, raised: 0, owner: req.user.id });
    await proj.save();
    res.status(201).json(proj);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// invest (auth)
router.post('/:id/invest', auth, [
  body('amount').isNumeric().custom(v => v > 0).withMessage('Amount must be positive')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const proj = await Project.findById(req.params.id);
    if (!proj) return res.status(404).json({ error: 'Project not found' });
    proj.raised += Number(req.body.amount);
    await proj.save();
    res.json(proj);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// delete (auth, owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const proj = await Project.findById(req.params.id);
    if (!proj) return res.status(404).json({ error: 'Project not found' });
    if (String(proj.owner) !== String(req.user.id)) {
      return res.status(403).json({ error: 'Only owner can delete' });
    }
    await proj.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
