
import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import { getBugs } from '../Controllers/slices/bugsSlice';
import { getDevs } from '../Controllers/slices/usersSlice';

// Components
import SideBar from './Components/sideBar';

// Pages
import ViewBugs from './Pages/viewBugs';
import BugForm from './Pages/bugForm';
import DashBoard from './Pages/dashBoard';

// MUI
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';

export default function Main({ setPriorityTheme }) {
  const [currentId, setCurrentId] = useState(null);

  const user = useSelector((state) => state.auth.user);
  const isAdmin = user?.result?.role === 'admin';

  const dispatch = useDispatch();

  // Fetch initial application data
  useEffect(() => {
    dispatch(getBugs());
    dispatch(getDevs());
  }, [dispatch]);

  // Reset selected bug when navigating away from form
  const handleSetCurrentId = (id) => {
    setCurrentId(id);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
        bgcolor: '#F5F7FB'
      }}
    >
      {/* SIDEBAR */}
      <SideBar
        setPriorityTheme={setPriorityTheme}
        setCurrentId={handleSetCurrentId}
      />

      {/* MAIN CONTENT */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          minHeight: '100vh',
          p: { xs: 1.5, sm: 2, md: 3 },
          bgcolor: '#F5F7FB',
          overflowX: 'hidden'
        }}
      >
        {/* SIDEBAR / TOOLBAR SPACING */}
        <Toolbar />

        {/* APPLICATION ROUTES */}
        <Routes>

          {/* DASHBOARD */}
          <Route
            path="/"
            element={<DashBoard />}
          />

          {/* VIEW BUGS */}
          <Route
            path="/viewBugs"
            element={
              <ViewBugs
                setPriorityTheme={setPriorityTheme}
                setCurrentId={handleSetCurrentId}
              />
            }
          />

          {/* ADMIN-ONLY BUG FORM */}
          <Route
            path="/form"
            element={
              isAdmin ? (
                <BugForm
                  setPriorityTheme={setPriorityTheme}
                  currentId={currentId}
                  setCurrentId={handleSetCurrentId}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          {/* FALLBACK */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </Box>
    </Box>
  );
}