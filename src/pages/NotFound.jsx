import { Link } from 'react-router-dom';
import { useLang } from '../lib/i18n';
export default function NotFound() {
  const { t } = useLang();
  return <div className="page center-msg"><h1>{t('page_not_found')}</h1><Link to="/" className="btn">{t('go_home')}</Link></div>;
}
