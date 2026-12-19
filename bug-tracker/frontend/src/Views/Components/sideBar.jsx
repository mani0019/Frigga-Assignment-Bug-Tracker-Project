
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useSelector } from 'react-redux';

import {
  Box,
  Drawer,
  Toolbar,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Avatar,
  IconButton,
} from '@mui/material';

import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import BugReportRoundedIcon from '@mui/icons-material/BugReportRounded';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

const drawerWidth = 240;

export default function ResponsiveDrawer({
  setPriorityTheme,
  setCurrentId,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = useSelector((state) => state.auth.user);
  const location = useLocation();

  const userData = user?.result || {};
  const userName = userData.userName || 'User';
  const isAdmin = userData.role === 'admin';

  const handleNavigation = () => {
    setPriorityTheme(null);
    setCurrentId(null);
    setMobileOpen(false);
  };

  const menuItems = [
    {
      title: 'Dashboard',
      path: '/',
      icon: <DashboardRoundedIcon />,
    },
    ...(isAdmin
      ? [
          {
            title: 'Create Bug',
            path: '/form',
            icon: <AddCircleOutlineRoundedIcon />,
          },
        ]
      : []),
    {
      title: 'View Bugs',
      path: '/viewBugs',
      icon: <BugReportRoundedIcon />,
    },
  ];

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#FFFFFF',
      }}
    >
      {/* Brand */}
      <Box sx={{ px: 3, py: 3 }}>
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
                fontWeight: 800,
                fontSize: '1.05rem',
                color: '#172033',
                lineHeight: 1.3,
              }}
            >
              BugTracker
            </Typography>
            <Typography sx={{ fontSize: 11, color: '#94A3B8' }}>
              Project Management
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: '#EEF0F4' }} />

      {/* User Profile */}
      <Box sx={{ px: 2, py: 2.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: '#F8FAFC',
          }}
        >
          <Avatar
            sx={{
              width: 40,
              height: 40,
              bgcolor: '#DBEAFE',
              color: '#1D4ED8',
              fontWeight: 700,
            }}
          >
            {userName.charAt(0).toUpperCase()}
          </Avatar>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}
            >
              {userName}
            </Typography>

            <Typography
              sx={{
                fontSize: 11,
                color: '#64748B',
                textTransform: 'capitalize',
              }}
            >
              {userData.role || 'Member'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ px: 2, flexGrow: 1 }}>
        <Typography
          sx={{
            px: 1.5,
            mb: 1.5,
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: 1.2,
            color: '#94A3B8',
            textTransform: 'uppercase',
          }}
        >
          Workspace
        </Typography>

        <List disablePadding>
          {menuItems.map((item) => {
            const active = location.pathname === item.path;

            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 0.7 }}>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  onClick={handleNavigation}
                  sx={{
                    minHeight: 46,
                    px: 1.5,
                    borderRadius: 2,
                    bgcolor: active ? '#EFF6FF' : 'transparent',
                    color: active ? '#2563EB' : '#64748B',
                    '&:hover': {
                      bgcolor: active ? '#EFF6FF' : '#F8FAFC',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 38,
                      color: 'inherit',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>

                  <ListItemText
                    primary={item.title}
                    primaryTypographyProps={{
                      fontSize: 13,
                      fontWeight: active ? 700 : 500,
                    }}
                  />

                  {active && (
                    <Box
                      sx={{
                        width: 5,
                        height: 5,
                        borderRadius: '50%',
                        bgcolor: '#2563EB',
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Footer */}
      <Box sx={{ p: 2 }}>
        <Divider sx={{ mb: 2, borderColor: '#EEF0F4' }} />
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: 11,
            color: '#94A3B8',
          }}
        >
          BugTracker · Workspace
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile menu button */}
      <IconButton
        onClick={() => setMobileOpen(true)}
        sx={{
          display: { xs: 'flex', sm: 'none' },
          position: 'fixed',
          top: 12,
          left: 12,
          zIndex: 1300,
          bgcolor: '#FFFFFF',
          color: '#1E293B',
          boxShadow: '0 2px 10px rgba(0,0,0,0.10)',
          '&:hover': { bgcolor: '#F1F5F9' },
        }}
      >
        <MenuRoundedIcon />
      </IconButton>

      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            border: 'none',
          },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
          <IconButton onClick={() => setMobileOpen(false)}>
            <CloseRoundedIcon />
          </IconButton>
        </Box>
        {drawerContent}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', sm: 'block' },
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid #EEF0F4',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
}