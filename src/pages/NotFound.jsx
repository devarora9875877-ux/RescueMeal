import { Link } from "react-router-dom";
import notFoundImage from "../assets/images/not-found.webp";
import "./NotFound.css";

function NotFound() {
  return (
    <main className="notfound-full">
      <img
        src={notFoundImage}
        alt="404 illustration showing that the requested page could not be found"
        className="notfound-full-image"
        loading="lazy"
        decoding="async"
      />
      <h1>Page not found</h1>
      <p>The page you are looking for may have moved or does not exist.</p>
      <Link className="notfound-home" to="/">Back to Home</Link>
    </main>
  );
}

export default NotFound;
