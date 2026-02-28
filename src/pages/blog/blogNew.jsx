import { Helmet } from 'react-helmet-async';
import { paths } from 'src/routes/paths';
import { DashboardContent } from 'src/layouts/dashboard';

import { CONFIG } from 'src/config-global';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { NewBlogView } from './components/newBlog';

// ----------------------------------------------------------------------

const metadata = { title: `New Blog - ${CONFIG.appName}` };

export default function Page() {
  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Create a new blog"
        links={[
          { name: 'Blog', href: paths.blog.list },
          { name: 'New Blog' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <NewBlogView />
    </DashboardContent>
  );
}
