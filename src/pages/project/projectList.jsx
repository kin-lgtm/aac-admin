import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { ProjectListView } from './components/listProject';

// ----------------------------------------------------------------------

const metadata = { title: `Project List | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <ProjectListView />
    </>
  );
}
