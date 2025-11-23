const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Todo = require('../models/Todo');

// GET all todos for user
router.get('/', auth, async (req, res) => {
  const todos = await Todo.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(todos);
});

// CREATE
router.post('/', auth, async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ message: 'Text required' });
  const todo = new Todo({ text, user: req.user.id });
  await todo.save();
  res.json(todo);
});

// UPDATE (text or completed)
router.put('/:id', auth, async (req, res) => {
  const { text, completed } = req.body;
  const todo = await Todo.findOne({ _id: req.params.id, user: req.user.id });
  if (!todo) return res.status(404).json({ message: 'Not found' });

  if (typeof text === 'string') todo.text = text;
  if (typeof completed === 'boolean') todo.completed = completed;

  await todo.save();
  res.json(todo);
});

// DELETE
router.delete('/:id', auth, async (req, res) => {
  const todo = await Todo.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!todo) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
