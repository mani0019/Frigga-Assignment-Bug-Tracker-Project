
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../Controllers/slices/authSlice';

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
} from '@mui/material';

import BugReportRoundedIcon from '@mui/icons-material/BugReportRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';

export default function ApplicationBar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  const userData = user?.result || {};
  const isAdmin = userData.role === 'admin';

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        bgcolor: '#FFFFFF',
        color: '#172033',
        borderBottom: '1px solid #EEF0F4',
      }}
    >
      <Toolbar
        sx={{
          minHeight: '68px !important',
          px: { xs: 2, sm: 3 },
        }}
      >
        {/* Brand */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2,
              bgcolor: '#2563EB',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BugReportRoundedIcon />
          </Box>

          <Box>
            <Typography
              sx={{
                fontSize: { xs: 17, sm: 19 },
                fontWeight: 800,
                letterSpacing: '-0.5px',
                color: '#172033',
                lineHeight: 1.2,
              }}
            >
              BugTracker
            </Typography>

            <Typography
              sx={{
                fontSize: 10,
                color: '#94A3B8',
                letterSpacing: 1,
                fontWeight: 600,
              }}
            >
              ISSUE MANAGEMENT
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* User information and logout */}
        {user && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.7,
                borderRadius: 2,
                bgcolor: '#F8FAFC',
              }}
            >
              <Avatar
                sx={{
                  width: 30,
                  height: 30,
                  bgcolor: '#DBEAFE',
                  color: '#1D4ED8',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {(userData.userName || 'U').charAt(0).toUpperCase()}
              </Avatar>

              <Box>
                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#334155',
                    lineHeight: 1.4,
                  }}
                >
                  {userData.userName || 'User'}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: isAdmin ? '#2563EB' : '#64748B',
                    letterSpacing: 0.5,
                  }}
                >
                  {isAdmin ? 'ADMIN' : 'DEVELOPER'}
                </Typography>
              </Box>
            </Box>

            <Button
              onClick={handleLogout}
              variant="outlined"
              startIcon={<LogoutRoundedIcon />}
              sx={{
                textTransform: 'none',
                fontSize: 12,
                fontWeight: 700,
                color: '#475569',
                borderColor: '#E2E8F0',
                borderRadius: 2,
                px: 1.8,
                py: 0.9,
                '&:hover': {
                  bgcolor: '#FEF2F2',
                  color: '#DC2626',
                  borderColor: '#FECACA',
                },
              }}
            >
              Logout
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}