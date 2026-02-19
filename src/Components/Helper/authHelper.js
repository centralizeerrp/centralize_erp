import bcrypt from "bcryptjs";

/**
 * Hashes a password using bcrypt
 * @param {string} password - The plain text password
 * @returns {Promise<string>} - The hashed password
 */
export const hashPassword = async (password) => {
  const saltRounds = 10;
  // Generate a salt and hash the password
  const hashed = await bcrypt.hash(password, saltRounds);
  return hashed;
};

export const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};
