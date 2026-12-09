
import { Link } from "react-router-dom";

function Home() {
  return (
    <div>
      <h1>Welcome to StudyAI</h1>
      <p>Your AI-powered student productivity platform.</p>

      <Link to="/login">Login</Link>
      {" | "}
      <Link to="/register">Register</Link>
      {" | "}
      <Link to="/dashboard">Dashboard</Link>
    </div>
  );
}

export default Home;
