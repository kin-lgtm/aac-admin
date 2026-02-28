import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { BlogListView } from './components/listBlog';

// ----------------------------------------------------------------------

const metadata = { title: `Blog List| Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <BlogListView />
    </>
  );
}
