import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { NewProjectView } from './components/newProject';

// ----------------------------------------------------------------------

const metadata = { title: `New Project | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <NewProjectView />
    </>
  );
}
