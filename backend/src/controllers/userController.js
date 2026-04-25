const userService = require('../services/userService');

const getAll = (req, res) => {
  try { res.json(userService.getAllUsers()); }
  catch (err) { res.status(500).json({ message: err.message }); }
};

const getOne = (req, res) => {
  try { res.json(userService.getUserById(req.params.id)); }
  catch (err) { res.status(404).json({ message: err.message }); }
};

const update = (req, res) => {
  try { res.json(userService.updateUser(req.params.id, req.body)); }
  catch (err) { res.status(400).json({ message: err.message }); }
};

const remove = (req, res) => {
  try { userService.deleteUser(req.params.id); res.json({ message: 'User deleted' }); }
  catch (err) { res.status(404).json({ message: err.message }); }
};

module.exports = { getAll, getOne, update, remove };
