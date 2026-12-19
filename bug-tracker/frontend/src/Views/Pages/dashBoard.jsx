
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';

// Components
import NumBugsCard from '../Components/DashBoard/numBugsCard';

// MUI
import {
  Box,
  Container,
  Grid,
  Typography,
  Paper,
  Stack,
  Chip,
  Divider
} from '@mui/material';

export default function DashBoard() {
  const bugs = useSelector((state) => state.bugs) || [];
  const navigate = useNavigate();

  const countBugs = (priority, isResolved) =>
    bugs.filter(
      (bug) =>
        parseInt(bug.priority) === priority &&
        bug.isResolved === isResolved
    ).length;

  const priorities = [1, 2, 3];

  const activeCounts = priorities.map((p) => countBugs(p, false));
  const resolvedCounts = priorities.map((p) => countBugs(p, true));

  const totalActive = activeCounts.reduce((a, b) => a + b, 0);
  const totalResolved = resolvedCounts.reduce((a, b) => a + b, 0);
  const totalBugs = bugs.length;

  const redirect = () => navigate('/viewBugs');

  const summaryCards = [
    {
      title: 'Total Bugs',
      count: totalBugs,
      description: 'All reported issues',
      color: '#6366F1',
      background: '#EEF2FF'
    },
    {
      title: 'Active Bugs',
      count: totalActive,
      description: 'Issues requiring attention',
      color: '#EA580C',
      background: '#FFF7ED'
    },
    {
      title: 'Resolved Bugs',
      count: totalResolved,
      description: 'Successfully resolved issues',
      color: '#16A34A',
      background: '#F0FDF4'
    }
  ];

  const SectionHeader = ({ title, subtitle, count, color }) => (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      justifyContent="space-between"
      spacing={1}
      mb={2.5}
    >
      <Box>
        <Typography
          variant="h6"
          fontWeight={800}
          color="#172033"
        >
          {title}
        </Typography>

        <Typography fontSize="13px" color="#94A3B8" mt={0.3}>
          {subtitle}
        </Typography>
      </Box>

      <Chip
        label={`${count} Bugs`}
        size="small"
        sx={{
          bgcolor: color.background,
          color: color.text,
          fontWeight: 700,
          borderRadius: '7px'
        }}
      />
    </Stack>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#F5F7FB',
        py: { xs: 3, md: 5 }
      }}
    >
      <Container maxWidth="xl">

        {/* HEADER */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          mb={4}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight={800}
              color="#172033"
              letterSpacing="-1px"
            >
              Dashboard
            </Typography>

            <Typography color="#8490A5" fontSize="14px" mt={0.8}>
              Monitor, manage and track your project issues.
            </Typography>
          </Box>

          <Chip
            label="BUG MANAGEMENT"
            sx={{
              bgcolor: '#EEF2FF',
              color: '#4F46E5',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: 1,
              borderRadius: '8px'
            }}
          />
        </Stack>

        {/* SUMMARY CARDS */}
        <Grid container spacing={2.5} mb={5}>
          {summaryCards.map((card) => (
            <Grid size={{ xs: 12, sm: 4 }} key={card.title}>
              <Paper
                elevation={0}
                onClick={redirect}
                sx={{
                  p: 3,
                  border: '1px solid #E8ECF3',
                  borderRadius: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.06)'
                  }
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography
                    fontSize="14px"
                    fontWeight={600}
                    color="#64748B"
                  >
                    {card.title}
                  </Typography>

                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: '11px',
                      bgcolor: card.background,
                      display: 'grid',
                      placeItems: 'center',
                      color: card.color,
                      fontWeight: 900,
                      fontSize: 17
                    }}
                  >
                    #
                  </Box>
                </Stack>

                <Typography
                  variant="h3"
                  fontWeight={800}
                  color="#172033"
                  mt={2}
                  letterSpacing="-1px"
                >
                  {card.count}
                </Typography>

                <Typography
                  fontSize="12px"
                  color="#94A3B8"
                  mt={0.5}
                >
                  {card.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* ACTIVE BUGS */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            mb: 3,
            border: '1px solid #E8ECF3',
            borderRadius: '18px'
          }}
        >
          <SectionHeader
            title="Active Issues"
            subtitle="Bugs that are currently awaiting resolution."
            count={totalActive}
            color={{
              background: '#FFF7ED',
              text: '#EA580C'
            }}
          />

          <Divider sx={{ mb: 3, borderColor: '#F1F5F9' }} />

          <Grid container spacing={2.5}>
            {activeCounts.map((bugCount, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                <Box
                  sx={{
                    height: '100%',
                    borderRadius: '12px',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-3px)'
                    }
                  }}
                >
                  <NumBugsCard
                    priority={index + 1}
                    count={bugCount}
                    clicked={redirect}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* RESOLVED BUGS */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            border: '1px solid #E8ECF3',
            borderRadius: '18px'
          }}
        >
          <SectionHeader
            title="Resolved Issues"
            subtitle="Bugs that have been successfully resolved."
            count={totalResolved}
            color={{
              background: '#F0FDF4',
              text: '#16A34A'
            }}
          />

          <Divider sx={{ mb: 3, borderColor: '#F1F5F9' }} />

          <Grid container spacing={2.5}>
            {resolvedCounts.map((bugCount, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                <Box
                  sx={{
                    height: '100%',
                    borderRadius: '12px',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-3px)'
                    }
                  }}
                >
                  <NumBugsCard
                    priority={index + 4}
                    count={bugCount}
                    clicked={redirect}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* FOOTER */}
        <Typography
          textAlign="center"
          color="#A0AABC"
          fontSize="12px"
          mt={3}
        >
          Bug Tracker · Dashboard Overview
        </Typography>

      </Container>
    </Box>
  );
}