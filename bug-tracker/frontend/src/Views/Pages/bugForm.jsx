
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

import { useDispatch, useSelector } from 'react-redux';
import { createBug, updateBug } from '../../Controllers/slices/bugsSlice';

import BugModel from '../../Models/bugModel';
import { priorities, versions } from '../../Models/bugAttributeData';

import MDEditor from '@uiw/react-md-editor';

import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Button,
  Grid,
  Stack,
  Chip,
  Divider,
  Avatar
} from '@mui/material';

import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';

export default function CreateForm({
  currentId,
  setCurrentId,
  setPriorityTheme
}) {
  const [bugObject, setBugObject] = useState(new BugModel());

  const bug = useSelector((state) =>
    currentId
      ? state.bugs.find((b) => b._id === currentId)
      : null
  );

  const users = useSelector((state) => state.users);
  const user = useSelector((state) => state.auth.user);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    if (bug) {
      setBugObject(bug);
      setPriorityTheme?.(bug.priority);
    }
  }, [bug]);

  const changeInput = (e) => {
    const { name, value } = e.target;

    setBugObject((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePrioritySelect = (e) => {
    changeInput(e);
    setPriorityTheme(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !bugObject.title?.trim() ||
      !bugObject.steps?.trim() ||
      !bugObject.details?.trim()
    ) {
      return;
    }

    const payload = {
      ...bugObject,
      name: user?.result?.userName
    };

    if (currentId !== null) {
      dispatch(updateBug({
        id: currentId,
        bug: payload
      }));
    } else {
      dispatch(createBug(payload));
    }

    navigate('/viewBugs');
    setCurrentId(null);
    setPriorityTheme(null);
  };

  const priorityColor = {
    Low: '#16A34A',
    Medium: '#D97706',
    High: '#EA580C',
    Critical: '#DC2626'
  };

  const editorStyle = {
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    overflow: 'hidden',
    background: '#FFFFFF'
  };

  const SectionHeading = ({ icon, title, subtitle }) => (
    <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
      <Avatar
        sx={{
          bgcolor: '#EEF2FF',
          color: '#4F46E5',
          width: 40,
          height: 40,
          borderRadius: '12px'
        }}
      >
        {icon}
      </Avatar>

      <Box>
        <Typography fontWeight={700} fontSize="15px" color="#172033">
          {title}
        </Typography>

        <Typography fontSize="12px" color="#8490A5">
          {subtitle}
        </Typography>
      </Box>
    </Stack>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: '#F5F7FB',
        py: { xs: 3, md: 5 }
      }}
    >
      <Container maxWidth="lg">

        {/* HEADER */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          mb={3}
        >
          <Button
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate('/viewBugs')}
            sx={{
              color: '#64748B',
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Back to Bugs
          </Button>

          <Chip
            label={currentId ? 'EDIT MODE' : 'NEW BUG REPORT'}
            sx={{
              bgcolor: '#EEF2FF',
              color: '#4F46E5',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: 1
            }}
          />
        </Stack>

        {/* MAIN CARD */}
        <Paper
          elevation={0}
          sx={{
            border: '1px solid #E8ECF3',
            borderRadius: '20px',
            overflow: 'hidden'
          }}
        >

          {/* TITLE HEADER */}
          <Box
            sx={{
              p: { xs: 3, md: 4 },
              background: 'linear-gradient(120deg, #FFFFFF, #F8FAFF)'
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar
                sx={{
                  width: 54,
                  height: 54,
                  bgcolor: '#EEF2FF',
                  color: '#4F46E5',
                  borderRadius: '15px'
                }}
              >
                <BugReportOutlinedIcon fontSize="large" />
              </Avatar>

              <Box>
                <Typography
                  variant="h5"
                  fontWeight={800}
                  color="#172033"
                  letterSpacing="-0.6px"
                >
                  {currentId ? 'Update Bug Report' : 'Report a Bug'}
                </Typography>

                <Typography color="#8490A5" fontSize="14px" mt={0.5}>
                  Provide the information needed to identify and resolve the issue.
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Divider />

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ p: { xs: 2.5, md: 4 } }}
          >

            {/* BUG INFORMATION */}
            <SectionHeading
              icon={<FlagOutlinedIcon />}
              title="Bug Information"
              subtitle="Set the priority, version and responsible developer."
            />

            <Grid container spacing={2.5} mb={4}>

              {/* PRIORITY */}
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  fullWidth
                  label="Priority"
                  name="priority"
                  value={bugObject.priority || ''}
                  onChange={handlePrioritySelect}
                  required
                  sx={fieldStyle}
                  slotProps={{
                    select: {
                      renderValue: (value) => (
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Box
                            sx={{
                              width: 9,
                              height: 9,
                              borderRadius: '50%',
                              bgcolor: priorityColor[value] || '#64748B'
                            }}
                          />
                          <span>{value}</span>
                        </Stack>
                      )
                    }
                  }}
                >
                  {priorities.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Box
                          sx={{
                            width: 9,
                            height: 9,
                            borderRadius: '50%',
                            bgcolor:
                              priorityColor[option.value] || '#64748B'
                          }}
                        />
                        {option.label}
                      </Stack>
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* VERSION */}
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  fullWidth
                  label="Application Version"
                  name="version"
                  value={bugObject.version || ''}
                  onChange={changeInput}
                  required
                  sx={fieldStyle}
                >
                  {versions.map((version) => (
                    <MenuItem key={version} value={version}>
                      {version}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* ASSIGNMENT */}
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  select
                  fullWidth
                  label="Assign Developer"
                  name="assigned"
                  value={bugObject.assigned || ''}
                  onChange={changeInput}
                  required
                  sx={fieldStyle}
                >
                  {users.map((dev) => (
                    <MenuItem key={dev._id} value={dev.userName}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar sx={{ width: 27, height: 27, fontSize: 12 }}>
                          {dev.userName?.charAt(0).toUpperCase()}
                        </Avatar>
                        {dev.userName}
                      </Stack>
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* BUG TITLE */}
              <Grid size={12}>
                <TextField
                  fullWidth
                  required
                  label="Bug Issue Title"
                  name="title"
                  value={bugObject.title || ''}
                  onChange={changeInput}
                  placeholder="e.g. Login fails when using Google OAuth"
                  sx={fieldStyle}
                  helperText="Write a short and descriptive title for the issue."
                />
              </Grid>
            </Grid>

            <Divider sx={{ mb: 4 }} />

            {/* REPRODUCTION STEPS */}
            <Box mb={4}>
              <SectionHeading
                icon={<CodeOutlinedIcon />}
                title="Steps to Reproduce"
                subtitle="Explain how someone can reproduce this bug."
              />

              <Box sx={editorStyle} data-color-mode="light">
                <MDEditor
                  value={bugObject.steps || ''}
                  onChange={(val) =>
                    setBugObject((prev) => ({
                      ...prev,
                      steps: val || ''
                    }))
                  }
                  height={250}
                  preview="edit"
                  visibleDragbar={false}
                  textareaProps={{
                    placeholder:
                      '1. Open the application...\n2. Navigate to...\n3. Click on...\n4. Observe the error...'
                  }}
                />
              </Box>

              <Typography
                fontSize="12px"
                color="#94A3B8"
                mt={1}
              >
                Markdown supported · Include numbered steps and expected results.
              </Typography>
            </Box>

            {/* DETAILS */}
            <Box mb={4}>
              <SectionHeading
                icon={<DescriptionOutlinedIcon />}
                title="Bug Details"
                subtitle="Describe the actual behavior and its impact."
              />

              <Box sx={editorStyle} data-color-mode="light">
                <MDEditor
                  value={bugObject.details || ''}
                  onChange={(val) =>
                    setBugObject((prev) => ({
                      ...prev,
                      details: val || ''
                    }))
                  }
                  height={250}
                  preview="edit"
                  visibleDragbar={false}
                  textareaProps={{
                    placeholder:
                      'Describe the issue, expected behavior, actual behavior, environment and possible impact...'
                  }}
                />
              </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* FOOTER */}
            <Stack
              direction={{ xs: 'column-reverse', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', sm: 'center' }}
              spacing={2}
            >
              <Typography fontSize="12px" color="#94A3B8">
                * Required fields must be completed.
              </Typography>

              <Stack direction="row" spacing={1.5}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/viewBugs')}
                  sx={{
                    borderRadius: '10px',
                    px: 3,
                    py: 1.2,
                    textTransform: 'none',
                    color: '#64748B',
                    borderColor: '#DCE2EC'
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  endIcon={<SendRoundedIcon />}
                  sx={{
                    px: 4,
                    py: 1.3,
                    borderRadius: '10px',
                    textTransform: 'none',
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #6366F1, #4F46E5)',
                    boxShadow: '0 5px 14px rgba(79,70,229,0.2)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #4F46E5, #4338CA)',
                      boxShadow: '0 7px 18px rgba(79,70,229,0.3)'
                    }
                  }}
                >
                  {currentId ? 'Update Bug' : 'Submit Bug Report'}
                </Button>
              </Stack>
            </Stack>

          </Box>
        </Paper>

        <Typography
          textAlign="center"
          color="#A0AABC"
          fontSize="12px"
          mt={3}
        >
          Bug Tracker · Issue Management System
        </Typography>

      </Container>
    </Box>
  );
}

const fieldStyle = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    backgroundColor: '#FFFFFF',
    '& fieldset': {
      borderColor: '#E2E8F0'
    },
    '&:hover fieldset': {
      borderColor: '#A5B4FC'
    },
    '&.Mui-focused fieldset': {
      borderColor: '#6366F1',
      borderWidth: '1.5px'
    }
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: '#4F46E5'
  }
};