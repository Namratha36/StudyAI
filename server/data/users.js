// Store registered users in memory
let users = [];

// Generate unique user IDs
let userIdCounter = 1;

// Add a new user
const createUser = (userData) => {
    const newUser = {
        id: String(userIdCounter++),
        name: userData.name,
        email: userData.email,
        password: userData.password,
        createdAt: new Date()
    };

    users.push(newUser);

    return newUser;
};

// Find user by email
const findUserByEmail = (email) => {
    return users.find(user => user.email === email);
};

// Find user by ID
const findUserById = (id) => {
    return users.find(user => user.id === String(id));
};

// Export functions
module.exports = {
    createUser,
    findUserByEmail,
    findUserById
};