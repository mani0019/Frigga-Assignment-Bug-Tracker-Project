import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { BrowserRouter as Router } from 'react-router';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import Auth from './Views/Auth/Auth';
import MainView from './Views/MainView';
import AppBar from './Views/Components/appBar';
import PriorityController from './Controllers/priorityController';

function App() {
    const user = useSelector((state) => state.auth.user);

    const [priorityTheme, setPriorityTheme] = useState(null);
    const { Themecolor, BGcolor, Tcolor } = PriorityController(priorityTheme);
    const theme = useMemo(() => createTheme({
        palette: {
            primary: {
                main: Themecolor,
                text: Tcolor,
            },
            secondary: {
                main: '#f0f0c9',
            },
            success : {
                main: '#80ed99',
            },
            info : {
                main: BGcolor,
            },
        },
    }), [Themecolor, Tcolor, BGcolor]);

    return (
        <Router>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <AppBar />
                {!user ? <Auth /> : <MainView setPriorityTheme={setPriorityTheme} />}
            </ThemeProvider>
        </Router>
    );
}

export default App;
