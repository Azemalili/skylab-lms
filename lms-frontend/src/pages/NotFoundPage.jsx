import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <div className="not-found"><span>404</span><h1>Kjo faqe nuk ekziston.</h1><p>Lidhja mund të jetë e vjetruar ose jo e disponueshme për rolin tuaj.</p><Link className="primary-button" to="/">Kthehu te SkyLab</Link></div>;
}
