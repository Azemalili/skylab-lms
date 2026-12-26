import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <div className="not-found"><span>404</span><h1>That page is not here.</h1><p>The link may be outdated or unavailable for your role.</p><Link className="primary-button" to="/">Return to SkyLab</Link></div>;
}
