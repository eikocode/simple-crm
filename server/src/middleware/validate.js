export const validateContact = (req, res, next) => {
  const { firstName, lastName } = req.body;

  if (!firstName || !firstName.trim()) {
    return res.status(400).json({ error: 'First name is required' });
  }

  if (!lastName || !lastName.trim()) {
    return res.status(400).json({ error: 'Last name is required' });
  }

  next();
};

export const validateCompany = (req, res, next) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Company name is required' });
  }

  next();
};

export const validateInteraction = (req, res, next) => {
  const { type, description, date } = req.body;

  const validTypes = ['CALL', 'EMAIL', 'MEETING', 'NOTE'];

  if (!type || !validTypes.includes(type)) {
    return res.status(400).json({ error: 'Valid interaction type is required (CALL, EMAIL, MEETING, NOTE)' });
  }

  if (!description || !description.trim()) {
    return res.status(400).json({ error: 'Description is required' });
  }

  if (!date) {
    return res.status(400).json({ error: 'Date is required' });
  }

  next();
};

export const validateRegistration = (req, res, next) => {
  const { email, password, name } = req.body;

  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'Email is required' });
  }

  if (!password) {
    return res.status(400).json({ error: 'Password is required' });
  }

  next();
};
