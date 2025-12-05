const register = (req, res) => {
    res.json({ message: "Hello World from register!" });
};

const login = (req, res) => {
    res.json({ message: "Hello World from login!" });
};

export { register, login };
