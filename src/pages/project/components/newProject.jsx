import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';

import { useRouter } from 'src/routes/hooks';
import { toast } from 'src/components/snackbar';
import { Form, Field, schemaHelper } from 'src/components/hook-form';
import { addProject } from 'src/lib/firebase';
import { paths } from 'src/routes/paths';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const NewProjectSchema = zod.object({
  title: zod.string().min(1, { message: 'Title is required!' }),
  location: zod.string().min(1, { message: 'Location is required!' }),
  country: zod.string().min(1, { message: 'Country is required!' }),
  crop: zod.string().min(1, { message: 'Crop is required!' }),
  date: zod.string().min(1, { message: 'Date is required!' }),
  status: zod.string().min(1, { message: 'Status is required!' }),
  description: zod.string().min(1, { message: 'Description is required!' }),
  image: schemaHelper.file({
    message: { required_error: 'Image is required!' },
  }),
  farmers: zod.number().min(0, { message: 'Number of farmers must be positive!' }),
  hectares: zod.number().min(0, { message: 'Hectares must be positive!' }),
  increase: zod.string().min(1, { message: 'Increase percentage is required!' }),
});

export const PROJECT_STATUS_OPTIONS = ['ongoing', 'completed', 'planned'];
export const PROJECT_CROP_OPTIONS = ['Rice', 'Wheat', 'Maize', 'Vegetables', 'Fruits', 'Other'];

// ----------------------------------------------------------------------

export function NewProjectView({ currentProject }) {
  const router = useRouter();
  const [imageLoading, setImageLoading] = useState(false);
  const [outcomes, setOutcomes] = useState(['']);

  const BASE_URL = import.meta.env.VITE_CLOUDINARY_URL;
  const PRESET_NAME = import.meta.env.VITE_CLOUDINARY_PRESET;

  const defaultValues = useMemo(
    () => ({
      title: currentProject?.title || '',
      location: currentProject?.location || '',
      country: currentProject?.country || '',
      crop: currentProject?.crop || PROJECT_CROP_OPTIONS[0],
      date: currentProject?.date || '',
      status: currentProject?.status || PROJECT_STATUS_OPTIONS[0],
      description: currentProject?.description || '',
      image: currentProject?.image || null,
      farmers: currentProject?.impact?.farmers || 0,
      hectares: currentProject?.impact?.hectares || 0,
      increase: currentProject?.impact?.increase || '0%',
      isDeleted: currentProject?.isDeleted || false,
    }),
    [currentProject]
  );

  const methods = useForm({
    resolver: zodResolver(NewProjectSchema),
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
    if (currentProject) {
      reset(defaultValues);
      if (currentProject.outcomes) {
        setOutcomes(currentProject.outcomes);
      }
    }
  }, [currentProject, defaultValues, reset]);

  const handleAddOutcome = () => {
    setOutcomes([...outcomes, '']);
  };

  const handleRemoveOutcome = (index) => {
    setOutcomes(outcomes.filter((_, i) => i !== index));
  };

  const handleOutcomeChange = (index, value) => {
    const newOutcomes = [...outcomes];
    newOutcomes[index] = value;
    setOutcomes(newOutcomes);
  };

  const onSubmit = handleSubmit(async (data) => {
    try {
      // Upload image
      const imageUrl = typeof data.image === 'string'
        ? data.image
        : await uploadToCloudinary(data.image);

      // Filter out empty outcomes
      const filteredOutcomes = outcomes.filter(outcome => outcome.trim() !== '');

      // Add project to Firestore using our helper function
      const docId = await addProject({
        title: data.title,
        location: data.location,
        country: data.country,
        crop: data.crop,
        date: data.date,
        status: data.status,
        description: data.description,
        image: imageUrl,
        outcomes: filteredOutcomes,
        impact: {
          farmers: data.farmers,
          hectares: data.hectares,
          increase: data.increase,
        },
      });

      if (docId) {
        toast.success('Project created successfully!');
        reset();
        setOutcomes(['']);
        router.push(paths.project.list);
        console.info('Created Project ID:', docId);
      } else {
        throw new Error('Failed to create project');
      }
    } catch (error) {
      toast.error('Failed to create project');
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
      <CardHeader title="Add New Project" subheader="" sx={{ mb: 3 }} />

      <Divider />

      <Stack spacing={3} sx={{ p: 3 }}>
        <Field.Text name="title" label="Project Title" />

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <Field.Text name="location" label="Location" />
          <Field.Text name="country" label="Country" />
        </Stack>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <Field.Select native name="crop" label="Crop Type" InputLabelProps={{ shrink: true }}>
            {PROJECT_CROP_OPTIONS.map((crop) => (
               <option key={crop} value={crop}>
                {crop}
              </option>
            ))}
          </Field.Select>

          <Field.Text name="date" label="Date (e.g., '2024 - Ongoing')" />
        </Stack>

        <Field.Select native name="status" label="Project Status" InputLabelProps={{ shrink: true }}>
          {PROJECT_STATUS_OPTIONS.map((status) => (
             <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </Field.Select>

        <Field.Text name="description" label="Project Description" multiline rows={4} />

        <Divider />

        <Typography variant="h6">Project Outcomes</Typography>
        {outcomes.map((outcome, index) => (
          <Stack key={index} direction="row" spacing={1} alignItems="center">
            <TextField
              fullWidth
              value={outcome}
              onChange={(e) => handleOutcomeChange(index, e.target.value)}
              label={`Outcome ${index + 1}`}
              placeholder="Enter project outcome"
            />
            {outcomes.length > 1 && (
              <IconButton color="error" onClick={() => handleRemoveOutcome(index)}>
                <Iconify icon="solar:trash-bin-trash-bold" />
              </IconButton>
            )}
          </Stack>
        ))}
        <Button
          variant="outlined"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={handleAddOutcome}
          sx={{ alignSelf: 'flex-start' }}
        >
          Add Outcome
        </Button>

        <Divider />

        <Typography variant="h6">Project Impact</Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <Field.Text
            name="farmers"
            label="Number of Farmers"
            type="number"
            InputLabelProps={{ shrink: true }}
          />
          <Field.Text
            name="hectares"
            label="Hectares"
            type="number"
            InputLabelProps={{ shrink: true }}
          />
          <Field.Text
            name="increase"
            label="Yield Increase (e.g., '35%')"
          />
        </Stack>

        <Stack spacing={1.5}>
          <Typography variant="subtitle2">Project Image</Typography>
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
        {!currentProject ? 'Create Project' : 'Save Changes'}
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
