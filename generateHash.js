const bcrypt = require('bcrypt');

const password = 'admin123'; // replace with your desired admin password

bcrypt.hash(password, 10, (err, hash) => {
  if (err) throw err;
  console.log('Bcrypt hash:', hash);
});
