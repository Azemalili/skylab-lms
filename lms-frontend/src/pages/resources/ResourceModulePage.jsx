import { useParams } from 'react-router-dom';
import ResourcePage from '../../components/resources/ResourcePage.jsx';
import { resourceConfigs } from '../../config/resources.js';
import GroupCharts from '../groups/GroupCharts.jsx';
import NotFoundPage from '../NotFoundPage.jsx';

const charts = { groups: GroupCharts };

export default function ResourceModulePage({ module }) {
  const params = useParams();
  const name = module || params.module;
  const config = resourceConfigs[name];
  return config ? <ResourcePage key={name} config={config} Charts={charts[name]} /> : <NotFoundPage />;
}
