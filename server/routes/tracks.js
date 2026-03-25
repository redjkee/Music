const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const auth = require('../middleware/auth');
const { Track, User, Comment, Like, sequelize } = require('../models');

// Configure Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only audio files are allowed.'));
    }
  }
});

// Upload Track
router.post('/upload', auth, upload.single('track'), async (req, res) => {
  try {
    const { title } = req.body;
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const track = await Track.create({
      title,
      filename: req.file.filename,
      userId: req.user.id
    });

    res.status(201).json({ message: 'Track uploaded successfully', track });
  } catch (err) {
    res.status(500).json({ message: 'Error uploading track', error: err.message });
  }
});

// Get All Tracks (Feed)
router.get('/', async (req, res) => {
  try {
    const tracks = await Track.findAll({
      include: [
        { model: User, as: 'author', attributes: ['id', 'username', 'avatar'] },
        { model: User, as: 'likedBy', attributes: ['id'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(tracks);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tracks', error: err.message });
  }
});

// Get Track by ID
router.get('/:id', async (req, res) => {
  try {
    const track = await Track.findByPk(req.params.id, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'username', 'avatar'] },
        { 
          model: Comment, 
          as: 'comments', 
          include: [{ model: User, as: 'author', attributes: ['username', 'avatar'] }],
          order: [['createdAt', 'DESC']]
        },
        { model: User, as: 'likedBy', attributes: ['id'] }
      ]
    });
    if (!track) return res.status(404).json({ message: 'Track not found' });
    res.json(track);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching track', error: err.message });
  }
});

// Like Track
router.post('/:id/like', auth, async (req, res) => {
  try {
    const track = await Track.findByPk(req.params.id);
    if (!track) return res.status(404).json({ message: 'Track not found' });

    const existingLike = await Like.findOne({
      where: { userId: req.user.id, trackId: track.id }
    });

    if (existingLike) {
      await existingLike.destroy();
      return res.json({ message: 'Unliked track' });
    }

    await Like.create({ userId: req.user.id, trackId: track.id });
    res.json({ message: 'Liked track' });
  } catch (err) {
    res.status(500).json({ message: 'Error liking track', error: err.message });
  }
});

// Add Comment
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { content } = req.body;
    const track = await Track.findByPk(req.params.id);
    if (!track) return res.status(404).json({ message: 'Track not found' });

    const comment = await Comment.create({
      content,
      userId: req.user.id,
      trackId: track.id
    });

    const populatedComment = await Comment.findByPk(comment.id, {
      include: [{ model: User, as: 'author', attributes: ['username', 'avatar'] }]
    });

    res.status(201).json(populatedComment);
  } catch (err) {
    res.status(500).json({ message: 'Error adding comment', error: err.message });
  }
});

// Delete Track
router.delete('/:id', auth, async (req, res) => {
  try {
    const track = await Track.findByPk(req.params.id);
    if (!track) return res.status(404).json({ message: 'Track not found' });
    if (track.userId !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

    await track.destroy();
    res.json({ message: 'Track deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting track', error: err.message });
  }
});

module.exports = router;
