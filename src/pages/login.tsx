import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { login } from "../services/auth";
const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await login({ username, password });
      console.log("Login success:", res);
      if (res.token) {
        localStorage.setItem("token", res.token);
      }
      navigate("/dashboard");
    } catch (err: any) {
      console.error("Login failed:", err);
      setError("Username atau password salah");
    }
  };
  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-blue-200">
      {" "}
      <div className="bg-white p-8 rounded-2xl shadow-lg w-96">
        {" "}
        <div className="text-center mb-6">
          {" "}
          <img
            src={logo}
            alt="Logo Jasamarga"
            className="w-16 mx-auto mb-2"
          />{" "}
          <h1 className="text-2xl font-bold text-gray-700">Login</h1>{" "}
          <p className="text-sm text-gray-500">
            {" "}
            Silakan masuk untuk melanjutkan{" "}
          </p>{" "}
        </div>{" "}
        <form onSubmit={handleLogin} className="space-y-4">
          {" "}
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />{" "}
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />{" "}
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}{" "}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          >
            {" "}
            Login{" "}
          </button>{" "}
        </form>{" "}
      </div>{" "}
    </div>
  );
};
export default Login;
