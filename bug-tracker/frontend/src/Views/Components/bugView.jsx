
import { useState } from 'react';
import { useNavigate } from 'react-router';
import moment from 'moment';
import PriorityController from '../../Controllers/priorityController';

import { useDispatch, useSelector } from 'react-redux';
import {
  deleteBug,
  resolveBug,
  devRespond,
} from '../../Controllers/slices/bugsSlice';

import EditPanel from './editPanel';
import MDEditor from '@uiw/react-md-editor';

import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Stack,
  Divider,
  TextField,
  Avatar,
  Alert,
} from '@mui/material';

import BugReportRoundedIcon from '@mui/icons-material/BugReportRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import AssignmentIndRoundedIcon from '@mui/icons-material/AssignmentIndRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

export default function BugView({
  bug,
  setCurrentId,
  collapse,
  setPriorityTheme,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);
  const userData = user?.result || {};

  const {
    _id,
    title,
    details,
    steps,
    version,
    priority,
    assigned,
    name,
    createdOn,
    isResolved,
    devResponse,
  } = bug;

  const { level, BGcolor, Tcolor } = PriorityController(
    isResolved ? 3 + parseInt(priority, 10) : parseInt(priority, 10)
  );

  const [responseText, setResponseText] = useState(devResponse ?? '');
  const [showResponse, setShowResponse] = useState(Boolean(devResponse));
  const [submitting, setSubmitting] = useState(false);

  const userName = userData.userName;
  const isAdmin = userData.role === 'admin';
  const isCreator = userName === name;
  const isAssignee = userName === assigned;

  const editClicked = () => {
    setCurrentId(_id);
    navigate('/form');
  };

  const deleteClicked = async () => {
    try {
      await dispatch(deleteBug(_id)).unwrap();
      collapse();
    } catch (error) {
      console.error('Unable to delete bug:', error);
    }
  };

  const resolveClicked = async () => {
    try {
      await dispatch(resolveBug(_id)).unwrap();

      const nextPriorityTheme = !isResolved
        ? 3 + parseInt(priority, 10)
        : parseInt(priority, 10);

      setPriorityTheme(nextPriorityTheme);
    } catch (error) {
      console.error('Unable to update bug status:', error);
    }
  };

  const submitResponse = async (e) => {
    e.preventDefault();

    if (!responseText.trim()) return;

    setSubmitting(true);

    try {
      await dispatch(
        devRespond({
          id: _id,
          devResponse: responseText,
        })
      ).unwrap();

      setShowResponse(true);
    } catch (error) {
      console.error('Unable to submit developer response:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        width: '100%',
        border: '1px solid #E9EDF3',
        borderRadius: 3,
        bgcolor: '#FFFFFF',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: { xs: 2, sm: 3 },
          bgcolor: '#F8FAFC',
          borderBottom: '1px solid #EEF0F4',
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          spacing={2}
        >
          <Stack direction="row" spacing={1.5} sx={{ minWidth: 0 }}>
            <Avatar
              variant="rounded"
              sx={{
                width: 42,
                height: 42,
                bgcolor: '#DBEAFE',
                color: '#2563EB',
              }}
            >
              <BugReportRoundedIcon />
            </Avatar>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#94A3B8',
                  letterSpacing: 1,
                  mb: 0.5,
                }}
              >
                BUG ISSUE
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: 18, sm: 21 },
                  fontWeight: 800,
                  color: '#172033',
                  lineHeight: 1.35,
                  overflowWrap: 'anywhere',
                }}
              >
                {title}
              </Typography>
            </Box>
          </Stack>

          {isCreator && (
            <Box sx={{ flexShrink: 0 }}>
              <EditPanel
                editClicked={editClicked}
                deleteClicked={deleteClicked}
              />
            </Box>
          )}
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          flexWrap="wrap"
          gap={1}
          sx={{ mt: 2 }}
        >
          <Chip
            label={level}
            size="small"
            sx={{
              bgcolor: BGcolor,
              color: Tcolor,
              fontWeight: 700,
              fontSize: 11,
            }}
          />

          <Chip
            label={isResolved ? 'Resolved' : 'Active'}
            size="small"
            color={isResolved ? 'success' : 'warning'}
            variant="outlined"
            sx={{ fontWeight: 600, fontSize: 11 }}
          />

          <Chip
            label={version || 'No version'}
            size="small"
            variant="outlined"
            sx={{
              color: '#64748B',
              borderColor: '#E2E8F0',
              fontWeight: 600,
              fontSize: 11,
            }}
          />
        </Stack>
      </Box>

      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        {/* Metadata */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2,
            mb: 3,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: '#F1F5F9',
                color: '#64748B',
              }}
            >
              <PersonOutlineRoundedIcon fontSize="small" />
            </Avatar>

            <Box>
              <Typography sx={{ fontSize: 10, color: '#94A3B8' }}>
                CREATED BY
              </Typography>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>
                {name || 'Unknown'}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: '#F1F5F9',
                color: '#64748B',
              }}
            >
              <AssignmentIndRoundedIcon fontSize="small" />
            </Avatar>

            <Box>
              <Typography sx={{ fontSize: 10, color: '#94A3B8' }}>
                ASSIGNED TO
              </Typography>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>
                {assigned || 'Unassigned'}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Stack direction="row" alignItems="center" spacing={0.7} sx={{ mb: 2 }}>
          <AccessTimeRoundedIcon sx={{ fontSize: 15, color: '#94A3B8' }} />
          <Typography sx={{ fontSize: 12, color: '#94A3B8' }}>
            Created {createdOn ? moment(createdOn).fromNow() : 'date unavailable'}
          </Typography>
        </Stack>

        <Divider sx={{ mb: 3, borderColor: '#EEF0F4' }} />

        {/* Steps */}
        <Box sx={{ mb: 3 }}>
          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 750,
              color: '#172033',
              mb: 1.5,
            }}
          >
            Steps to Reproduce
          </Typography>

          <Box
            sx={{
              p: 2,
              bgcolor: '#F8FAFC',
              border: '1px solid #EEF0F4',
              borderRadius: 2,
              overflowWrap: 'anywhere',
              '& img': { maxWidth: '100%' },
              '& pre': { overflowX: 'auto' },
            }}
            data-color-mode="light"
          >
            <MDEditor.Markdown source={steps || 'No steps provided.'} />
          </Box>
        </Box>

        {/* Details */}
        <Box sx={{ mb: 3 }}>
          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 750,
              color: '#172033',
              mb: 1.5,
            }}
          >
            Issue Details
          </Typography>

          <Box
            sx={{
              p: 2,
              bgcolor: '#F8FAFC',
              border: '1px solid #EEF0F4',
              borderRadius: 2,
              overflowWrap: 'anywhere',
              '& img': { maxWidth: '100%' },
              '& pre': { overflowX: 'auto' },
            }}
            data-color-mode="light"
          >
            <MDEditor.Markdown source={details || 'No additional details provided.'} />
          </Box>
        </Box>

        {/* Developer Response */}
        {(isAdmin || isAssignee) && (
          <>
            <Divider sx={{ mb: 3, borderColor: '#EEF0F4' }} />

            <Box>
              <Typography
                sx={{
                  fontSize: 15,
                  fontWeight: 750,
                  color: '#172033',
                  mb: 1.5,
                }}
              >
                Developer Response
              </Typography>

              {devResponse && (isAdmin || (isAssignee && showResponse)) ? (
                <Alert
                  severity="info"
                  icon={<CheckCircleOutlineRoundedIcon />}
                  sx={{
                    borderRadius: 2,
                    alignItems: 'flex-start',
                    '& .MuiAlert-message': {
                      width: '100%',
                      overflowWrap: 'anywhere',
                    },
                  }}
                >
                  {devResponse}
                </Alert>
              ) : null}

              {isAssignee && !showResponse && (
                <Box component="form" onSubmit={submitResponse}>
                  <TextField
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    label="Your response"
                    placeholder="Describe the progress or solution..."
                    fullWidth
                    multiline
                    minRows={3}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        bgcolor: '#FFFFFF',
                      },
                    }}
                  />

                  <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1.5 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={submitting || !responseText.trim()}
                      startIcon={<SendRoundedIcon />}
                      sx={{
                        bgcolor: '#2563EB',
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 700,
                        '&:hover': { bgcolor: '#1D4ED8' },
                      }}
                    >
                      {submitting ? 'Submitting...' : 'Submit Response'}
                    </Button>
                  </Stack>
                </Box>
              )}

              {isAssignee && showResponse && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setShowResponse(false)}
                  sx={{
                    mt: 1.5,
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                  }}
                >
                  Edit Response
                </Button>
              )}
            </Box>
          </>
        )}
      </CardContent>

      {/* Actions */}
      <Divider sx={{ borderColor: '#EEF0F4' }} />

      <CardActions
        sx={{
          p: 2,
          justifyContent: 'space-between',
          gap: 1,
          flexWrap: 'wrap',
          bgcolor: '#FAFBFD',
        }}
      >
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {isCreator && (
            <Button
              variant="contained"
              color={isResolved ? 'warning' : 'success'}
              onClick={resolveClicked}
              startIcon={<CheckCircleOutlineRoundedIcon />}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              {isResolved ? 'Reopen Issue' : 'Resolve Issue'}
            </Button>
          )}
        </Stack>

        <Button
          variant="outlined"
          onClick={collapse}
          startIcon={<CloseRoundedIcon />}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            color: '#64748B',
            borderColor: '#E2E8F0',
          }}
        >
          Close
        </Button>
      </CardActions>
    </Card>
  );
}