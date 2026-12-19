
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { priorities, versions } from '../../Models/bugAttributeData';

// Components
import BugCard from '../Components/bugCard';
import BugView from '../Components/bugView';

// MUI
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Stack,
  TextField,
  MenuItem,
  Switch,
  FormControlLabel,
  Chip,
  Divider,
  Button
} from '@mui/material';

import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';

export default function ViewBugs({ setPriorityTheme, setCurrentId }) {
  const bugs = useSelector((state) => state.bugs) || [];
  const user = useSelector((state) => state.auth.user);

  const isAdmin = user?.result?.role === 'admin';
  const userName = user?.result?.userName;

  const [assignedBugs, setAssignedBugs] = useState(true);

  const [filterValues, setFilterValues] = useState({
    version: 'All',
    status: 'active',
    priority: 'All'
  });

  // Expanded bug view
  const [displayBug, setDisplayBug] = useState(null);

  // Open bug details
  function BugClicked(id, priority) {
    setDisplayBug(id);
    setPriorityTheme(priority);
  }

  // Collapse bug details
  function CollapseView() {
    setDisplayBug(null);
    setPriorityTheme(null);
  }

  // Handle filter changes
  const changeFilter = (e) => {
    const { name, value } = e.target;

    setFilterValues((prev) => ({
      ...prev,
      [name]: value
    }));

    if (name === 'priority') {
      setPriorityTheme(value !== 'All' ? value : null);
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setFilterValues({
      version: 'All',
      status: 'active',
      priority: 'All'
    });

    setAssignedBugs(true);
    setDisplayBug(null);
    setPriorityTheme(null);
  };

  // Filter bugs
  const filteredBugs = [...bugs].reverse().filter((bug) => {
    return (
      (isAdmin || !assignedBugs || bug.assigned === userName) &&
      (filterValues.version === 'All' ||
        bug.version === filterValues.version) &&
      (filterValues.status === 'All' ||
        bug.isResolved === (filterValues.status === 'resolved')) &&
      (filterValues.priority === 'All' ||
        bug.priority === filterValues.priority)
    );
  });

  const activeCount = bugs.filter((bug) => !bug.isResolved).length;
  const resolvedCount = bugs.filter((bug) => bug.isResolved).length;

  const filterSize = {
    xs: 12,
    sm: 6,
    md: isAdmin ? 4 : 3
  };

  const hasActiveFilters =
    filterValues.version !== 'All' ||
    filterValues.status !== 'active' ||
    filterValues.priority !== 'All' ||
    (!isAdmin && !assignedBugs);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#F5F7FB',
        py: { xs: 3, md: 5 }
      }}
    >
      <Container maxWidth="xl">

        {/* PAGE HEADER */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          mb={4}
        >
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  bgcolor: '#EEF2FF',
                  color: '#4F46E5',
                  borderRadius: '13px',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                <BugReportOutlinedIcon fontSize="large" />
              </Box>

              <Box>
                <Typography
                  variant="h4"
                  fontWeight={800}
                  color="#172033"
                  letterSpacing="-1px"
                >
                  {isAdmin ? 'All Bugs' : 'My Bugs'}
                </Typography>

                <Typography fontSize="14px" color="#8490A5" mt={0.4}>
                  Track, filter and manage reported issues.
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Chip
            label={isAdmin ? 'ADMIN WORKSPACE' : 'DEVELOPER WORKSPACE'}
            sx={{
              bgcolor: '#EEF2FF',
              color: '#4F46E5',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: 0.7,
              borderRadius: '8px'
            }}
          />
        </Stack>

        {/* SUMMARY CARDS */}
        <Grid container spacing={2.5} mb={4}>

          <Grid size={{ xs: 12, sm: 4 }}>
            <Paper
              elevation={0}
              sx={summaryCard}
            >
              <Typography color="#64748B" fontSize="13px" fontWeight={600}>
                Total Reported Bugs
              </Typography>

              <Typography variant="h3" fontWeight={800} color="#172033" mt={1}>
                {bugs.length}
              </Typography>

              <Typography color="#94A3B8" fontSize="12px">
                All registered issues
              </Typography>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <Paper elevation={0} sx={summaryCard}>
              <Typography color="#64748B" fontSize="13px" fontWeight={600}>
                Active Issues
              </Typography>

              <Typography variant="h3" fontWeight={800} color="#EA580C" mt={1}>
                {activeCount}
              </Typography>

              <Typography color="#94A3B8" fontSize="12px">
                Awaiting resolution
              </Typography>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <Paper elevation={0} sx={summaryCard}>
              <Typography color="#64748B" fontSize="13px" fontWeight={600}>
                Resolved Issues
              </Typography>

              <Typography variant="h3" fontWeight={800} color="#16A34A" mt={1}>
                {resolvedCount}
              </Typography>

              <Typography color="#94A3B8" fontSize="12px">
                Successfully resolved
              </Typography>
            </Paper>
          </Grid>

        </Grid>

        {/* FILTER PANEL */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            border: '1px solid #E8ECF3',
            borderRadius: '16px',
            mb: 3
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            mb={2.5}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <FilterListRoundedIcon sx={{ color: '#6366F1' }} />

              <Typography fontWeight={700} color="#172033">
                Filter Issues
              </Typography>
            </Stack>

            <Button
              size="small"
              startIcon={<RestartAltRoundedIcon />}
              onClick={resetFilters}
              sx={{
                color: '#6366F1',
                textTransform: 'none',
                fontWeight: 600
              }}
            >
              Reset Filters
            </Button>
          </Stack>

          <Grid container spacing={2}>

            {/* PRIORITY */}
            <Grid size={filterSize}>
              <TextField
                select
                fullWidth
                label="Priority"
                name="priority"
                value={filterValues.priority}
                onChange={changeFilter}
                sx={fieldStyle}
              >
                <MenuItem value="All">All Priorities</MenuItem>

                {priorities.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* STATUS */}
            <Grid size={filterSize}>
              <TextField
                select
                fullWidth
                label="Status"
                name="status"
                value={filterValues.status}
                onChange={changeFilter}
                sx={fieldStyle}
              >
                <MenuItem value="All">All Status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="resolved">Resolved</MenuItem>
              </TextField>
            </Grid>

            {/* VERSION */}
            <Grid size={filterSize}>
              <TextField
                select
                fullWidth
                label="Application Version"
                name="version"
                value={filterValues.version}
                onChange={changeFilter}
                sx={fieldStyle}
              >
                <MenuItem value="All">All Versions</MenuItem>

                {versions.map((version) => (
                  <MenuItem key={version} value={version}>
                    {version}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* ASSIGNED TOGGLE */}
            {!isAdmin && (
              <Grid size={filterSize}>
                <Box
                  sx={{
                    height: '56px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    px: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <Typography fontSize="13px" color="#64748B">
                    Assigned to me
                  </Typography>

                  <Switch
                    color="primary"
                    checked={assignedBugs}
                    onChange={(e) => setAssignedBugs(e.target.checked)}
                  />
                </Box>
              </Grid>
            )}

          </Grid>

          {hasActiveFilters && (
            <Stack direction="row" spacing={1} mt={2} flexWrap="wrap">
              <Chip
                label="Filters applied"
                size="small"
                color="primary"
                variant="outlined"
              />
            </Stack>
          )}
        </Paper>

        {/* RESULTS HEADER */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          mb={2.5}
          spacing={1}
        >
          <Box>
            <Typography fontWeight={800} fontSize="20px" color="#172033">
              Bug Reports
            </Typography>

            <Typography fontSize="13px" color="#94A3B8">
              Showing {filteredBugs.length} of {bugs.length} issues
            </Typography>
          </Box>

          <Chip
            label={`${filteredBugs.length} Results`}
            sx={{
              bgcolor: '#EEF2FF',
              color: '#4F46E5',
              fontWeight: 700,
              borderRadius: '8px'
            }}
          />
        </Stack>

        {/* BUG CARDS */}
        {filteredBugs.length > 0 ? (

          <Box
            sx={{
              columnCount: { xs: 1, md: 2 },
              columnGap: 2
            }}
          >
            {filteredBugs.map((bug) => (
              <Box
                key={bug._id}
                sx={{
                  breakInside: 'avoid',
                  mb: 2,
                  display: 'inline-block',
                  width: '100%'
                }}
              >
                {bug._id !== displayBug ? (

                  <BugCard
                    bug={bug}
                    clicked={BugClicked}
                  />

                ) : (

                  <BugView
                    bug={bug}
                    collapse={CollapseView}
                    setCurrentId={setCurrentId}
                    setPriorityTheme={setPriorityTheme}
                  />

                )}
              </Box>
            ))}
          </Box>

        ) : (

          /* EMPTY STATE */
          <Paper
            elevation={0}
            sx={{
              py: 8,
              px: 3,
              textAlign: 'center',
              border: '1px dashed #CBD5E1',
              borderRadius: '18px'
            }}
          >
            <Box
              sx={{
                width: 65,
                height: 65,
                mx: 'auto',
                mb: 2,
                borderRadius: '18px',
                bgcolor: '#F1F5F9',
                color: '#94A3B8',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              <SearchOffRoundedIcon sx={{ fontSize: 32 }} />
            </Box>

            <Typography fontWeight={800} fontSize="18px" color="#172033">
              No bugs found
            </Typography>

            <Typography
              color="#94A3B8"
              fontSize="13px"
              mt={1}
              mb={2.5}
            >
              No issues match your current filters. Try changing your filters.
            </Typography>

            <Button
              variant="outlined"
              startIcon={<RestartAltRoundedIcon />}
              onClick={resetFilters}
              sx={{
                textTransform: 'none',
                borderRadius: '9px'
              }}
            >
              Clear Filters
            </Button>
          </Paper>

        )}

        {/* FOOTER */}
        <Typography
          textAlign="center"
          color="#A0AABC"
          fontSize="12px"
          mt={4}
        >
          Bug Tracker · Issue Management System
        </Typography>

      </Container>
    </Box>
  );
}

const summaryCard = {
  p: 3,
  border: '1px solid #E8ECF3',
  borderRadius: '16px',
  background: '#FFFFFF',
  transition: 'all 0.2s ease',
  '&:hover': {
    transform: 'translateY(-3px)',
    boxShadow: '0 8px 24px rgba(15,23,42,0.05)'
  }
};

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
      borderColor: '#6366F1'
    }
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: '#4F46E5'
  }
};