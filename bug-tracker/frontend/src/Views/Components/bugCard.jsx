
import moment from 'moment';
import PriorityController from '../../Controllers/priorityController';

import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Stack,
  Divider,
} from '@mui/material';

import BugReportRoundedIcon from '@mui/icons-material/BugReportRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';

export default function Bugcard(props) {
  const bug = props.bug;

  const priorityTheme = bug.isResolved
    ? 3 + parseInt(bug.priority, 10)
    : parseInt(bug.priority, 10);

  const { level, BGcolor, Tcolor } = PriorityController(priorityTheme);

  const handleClick = () => {
    props.clicked(bug._id, priorityTheme);
  };

  const statusColor = bug.isResolved ? 'success' : 'warning';

  return (
    <Card
      onClick={handleClick}
      elevation={0}
      sx={{
        width: '100%',
        height: '100%',
        border: '1px solid #E9EDF3',
        borderRadius: 3,
        bgcolor: '#FFFFFF',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        overflow: 'hidden',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
          borderColor: '#CBD5E1',
        },
      }}
    >
      {/* Priority indicator */}
      <Box
        sx={{
          height: 4,
          width: '100%',
          bgcolor: BGcolor,
        }}
      />

      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        {/* Top section */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
          sx={{ mb: 2 }}
        >
          <Chip
            label={level}
            size="small"
            sx={{
              bgcolor: BGcolor,
              color: Tcolor,
              fontWeight: 700,
              fontSize: 10,
              letterSpacing: 0.4,
              borderRadius: 1.5,
            }}
          />

          <Chip
            label={bug.isResolved ? 'Resolved' : 'Active'}
            size="small"
            color={statusColor}
            variant="outlined"
            sx={{
              fontWeight: 600,
              fontSize: 10,
              borderRadius: 1.5,
            }}
          />
        </Stack>

        {/* Bug title */}
        <Typography
          sx={{
            fontSize: 16,
            fontWeight: 750,
            color: '#172033',
            lineHeight: 1.45,
            mb: 1,
            overflowWrap: 'anywhere',
          }}
        >
          {bug.title}
        </Typography>

        {/* Version */}
        <Stack direction="row" alignItems="center" spacing={0.8}>
          <BugReportRoundedIcon
            sx={{ fontSize: 15, color: '#94A3B8' }}
          />
          <Typography
            sx={{
              fontSize: 12,
              color: '#64748B',
              fontWeight: 500,
            }}
          >
            {bug.version || 'No version specified'}
          </Typography>
        </Stack>

        <Divider sx={{ my: 2, borderColor: '#F1F5F9' }} />

        {/* Footer */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 10,
                color: '#94A3B8',
                mb: 0.4,
              }}
            >
              CREATED BY
            </Typography>

            <Typography
              noWrap
              sx={{
                fontSize: 12,
                fontWeight: 650,
                color: '#475569',
                maxWidth: 160,
              }}
            >
              {bug.name || 'Unknown'}
            </Typography>
          </Box>

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            sx={{ flexShrink: 0 }}
          >
            <AccessTimeRoundedIcon
              sx={{ fontSize: 14, color: '#94A3B8' }}
            />
            <Typography
              sx={{
                fontSize: 11,
                color: '#94A3B8',
                fontWeight: 500,
              }}
            >
              {bug.createdOn
                ? moment(bug.createdOn).fromNow()
                : 'Unknown date'}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}