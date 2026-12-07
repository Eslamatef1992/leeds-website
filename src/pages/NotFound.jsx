import { Link } from 'react-router-dom';
export default function NotFound() {
  return <div className="page center-msg"><h1>Page not found</h1><Link to="/" className="btn">Go home</Link></div>;
}
