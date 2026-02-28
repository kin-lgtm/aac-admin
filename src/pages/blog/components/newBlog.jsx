import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState, useEffect } from 'react';
import { Timestamp } from 'firebase/firestore';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useRouter } from 'src/routes/hooks';
import { toast } from 'src/components/snackbar';
import { Form, Field, schemaHelper } from 'src/components/hook-form';
import { addBlogPost } from 'src/lib/firebase';
import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

export const NewProductSchema = zod.object({
  title: zod.string().min(1, { message: 'Title is required!' }),
  author: zod.string().min(1, { message: 'Author is required!' }),
  date: schemaHelper.date({
    message: { required_error: 'Blog date is required!' },
  }),
  excerpt: zod.string().min(1, { message: 'Excerpt is required!' }),
  content: zod.string().min(1, { message: 'Content is required!' }),
  readTime: zod.string().min(1, { message: 'Read Time is required!' }),
  category: zod.string().min(1, { message: 'Category is required!' }),
  image: schemaHelper.file({
    message: { required_error: 'Image is required!' },
  }),
  tags: zod.array(zod.string()).optional(),
});

export const PRODUCT_CATEGORY_GROUP_OPTIONS = ['Technology', 'Sustainability', 'Crops', "Farmers' Voices"];

// ----------------------------------------------------------------------

export function NewBlogView({ currentProduct }) {
  const router = useRouter();
  const [imageLoading, setImageLoading] = useState(false);

  const BASE_URL = import.meta.env.VITE_CLOUDINARY_URL;
  const PRESET_NAME = import.meta.env.VITE_CLOUDINARY_PRESET;

  const defaultValues = useMemo(
    () => ({
      title: currentProduct?.title || '',
      author: currentProduct?.author || '',
      date: currentProduct?.date || null,
      excerpt: currentProduct?.excerpt || '',
      content: currentProduct?.content || '',
      readTime: currentProduct?.readTime || '',
      category: currentProduct?.category || PRODUCT_CATEGORY_GROUP_OPTIONS[0],
      tags: currentProduct?.tags || [],
      image: currentProduct?.image || null,
      status: currentProduct?.status || 'active',
      isDeleted: currentProduct?.isDeleted || false,
    }),
    [currentProduct]
  );

  const methods = useForm({
    resolver: zodResolver(NewProductSchema),
    defaultValues,
  });

  const {
    reset,
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const values = watch();

  useEffect(() => {
    if (currentProduct) {
      reset(defaultValues);
    }
  }, [currentProduct, defaultValues, reset]);


  const onSubmit = handleSubmit(async (data) => {
    try {
      // Upload image
      const imageUrl = typeof data.image === 'string'
        ? data.image
        : await uploadToCloudinary(data.image);

      // Add blog to Firestore using our helper function
      const docId = await addBlogPost({
        title: data.title,
        author: data.author,
        date: data.date instanceof Date ? data.date.toLocaleDateString() : data.date,
        excerpt: data.excerpt,
        content: data.content,
        readTime: data.readTime,
        image: imageUrl,
        category: data.category,
        tags: data.tags || [],
      });

      if (docId) {
        toast.success('Blog created successfully!');
        reset();
        router.push(paths.blog.list);
        console.info('Created Blog ID:', docId);
      } else {
        throw new Error('Failed to create blog');
      }
    } catch (error) {
      toast.error('Failed to create blog');
      console.error('Error adding document: ', error);
    }
  });

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", PRESET_NAME);

    const response = await fetch(
      BASE_URL,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json();
    return data.secure_url;
  };


  const renderDetails = (
    <Card>
      <CardHeader title="Add New Blog" subheader="" sx={{ mb: 3 }} />

      <Divider />

      <Stack spacing={3} sx={{ p: 3 }}>
        <Field.Text name="title" label="Blog Title" />
        <Field.Text name="author" label="Author" />
        <Field.DatePicker name="date" label="Date" />
        <Field.Text name="excerpt" label="Excerpt (Short Description)" multiline rows={2} />
        <Field.Text name="content" label="Content (Full Article)" multiline rows={6} />
        <Field.Text name="readTime" label="Read Time (e.g. '5 min read')" />
        <Field.Text name="tags" label="Tags (comma-separated)" onChange={(e) => {
          const tagsArray = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
          setValue('tags', tagsArray, { shouldValidate: true });
        }} />
        <Field.Select native name="category" label="Category" InputLabelProps={{ shrink: true }}>
          {PRODUCT_CATEGORY_GROUP_OPTIONS.map((category) => (
             <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Field.Select>

        <Stack spacing={1.5}>
          <Typography variant="subtitle2">Blog Image</Typography>
          <Field.UploadAvatar
            name="image"
            maxSize={3145728}
            onDrop={async (acceptedFiles) => {
              const file = acceptedFiles[0];
              if (file) {
                try {
                  setImageLoading(true);
                  const imageUrl = await uploadToCloudinary(file);
                  setValue('image', imageUrl, { shouldValidate: true });
                } catch (error) {
                  toast.error("Failed to upload image");
                } finally {
                  setImageLoading(false);
                }
              }
            }}
            helperText={
              imageLoading ? (
                <Typography
                  variant="caption"
                  sx={{
                    mt: 3,
                    mx: 'auto',
                    display: 'block',
                    textAlign: 'center',
                    color: 'text.warning',
                  }}
                >
                  Uploading image...
                </Typography>
              ) : (
                <Typography
                  variant="caption"
                  sx={{
                    mt: 3,
                    mx: 'auto',
                    display: 'block',
                    textAlign: 'center',
                    color: 'text.disabled',
                  }}
                >
                  Allowed *.jpeg, *.jpg, *.png, *.gif
                </Typography>
              )
            }
          />
        </Stack>
      </Stack>
    </Card>
  );


  const renderActions = (
    <Stack sx={{ pb: 10 }} spacing={3} direction="row" alignItems="center" flexWrap="wrap">
      <FormControlLabel
        control={<></>}
        sx={{ pl: 3, flexGrow: 1 }}
      />

      <LoadingButton type="submit" variant="contained" size="large" loading={isSubmitting}>
        {!currentProduct ? 'Create Blog' : 'Save Changes'}
      </LoadingButton>
    </Stack>
  );


  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Stack spacing={{ xs: 3, md: 5 }} sx={{ mx: 'auto', maxWidth: { xs: 720, xl: 880 } }}>
        {renderDetails}
        {renderActions}
      </Stack>
    </Form>
  );
}
