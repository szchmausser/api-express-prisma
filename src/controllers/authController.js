const register = async (req, res) => {
    const body = req.body;

    res.json(body);
};

const login = (req, res) => {
    res.json({ message: "Hello World from login!" });
};

export { register, login };
