import { useParams } from 'react-router-dom';
import ResourcePage from '../../components/resources/ResourcePage.jsx';
import { resourceConfigs } from '../../config/resources.js';
import NotFoundPage from '../NotFoundPage.jsx';

export default function ResourceModulePage({ module }) {
  const params = useParams();
  const config = resourceConfigs[module || params.module];
  return config ? <ResourcePage config={config} /> : <NotFoundPage />;
}
