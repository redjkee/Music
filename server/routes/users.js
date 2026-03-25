const express = require('express');
const router = express.Router();
const { User, Track, Like } = require('../models');

// Get User Profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'username', 'avatar', 'createdAt'],
      include: [
        { 
          model: Track, 
          as: 'tracks',
          include: [
            { model: User, as: 'author', attributes: ['id', 'username', 'avatar'] },
            { model: User, as: 'likedBy', attributes: ['id'] }
          ]
        },
        {
          model: Track,
          as: 'likedTracks',
          include: [
            { model: User, as: 'author', attributes: ['id', 'username', 'avatar'] },
            { model: User, as: 'likedBy', attributes: ['id'] }
          ]
        }
      ],
      order: [
        [{ model: Track, as: 'tracks' }, 'createdAt', 'DESC']
      ]
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching user profile', error: err.message });
  }
});

module.exports = router;
