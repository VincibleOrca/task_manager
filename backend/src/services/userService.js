const userRepo = require('../repositories/userRepository');

const getAllUsers = () => userRepo.findAll();

const getUserById = (id) => {
  const u = userRepo.findById(id);
  if (!u) throw new Error('User not found');
  return u;
};

const updateUser = (id, data) => {
  userRepo.update(id, data);
  return userRepo.findById(id);
};

const deleteUser = (id) => {
  const changes = userRepo.remove(id);
  if (!changes) throw new Error('User not found');
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
