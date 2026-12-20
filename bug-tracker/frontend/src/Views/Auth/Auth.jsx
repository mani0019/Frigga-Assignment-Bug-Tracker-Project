import { useState } from 'react';
import { useDispatch } from 'react-redux';
import UserModel from '../../Models/userModel';
import { signup, signin } from '../../Controllers/slices/authSlice';

//MUI
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';

const EMAIL_REGEX = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
const NO_ERROR = { error: false, message: "" };

export default function AuthForm() {
  const [userObject, setUserObject] = useState(new UserModel());
  const [Signup, setSignup] = useState({
    state: false,
    header: "Login"
  });
  const [emailError, setEmailError] = useState(NO_ERROR);
  const [passwordError, setPasswordError] = useState(NO_ERROR);

  const loginParamsFilled = userObject.email !== '' && userObject.password !== '';
  const signupParamsFilled = userObject.role !== '' && userObject.userName !== '';
  const disableSubmit = Signup.state ? !(signupParamsFilled && loginParamsFilled) : !loginParamsFilled;

  const switchMode = () => {
    setSignup({
      ...Signup,
      state: !Signup.state,
      header: !Signup.state ? "Sign Up" : "Login"
    });
    setEmailError(NO_ERROR);
    setPasswordError(NO_ERROR);
  };

  const handleChange = (e) => {
    setUserObject({
      ...userObject,
      [e.target.name]: e.target.value,
    });
    if (e.target.name === "email") setEmailError(NO_ERROR);
    if (e.target.name === "password") setPasswordError(NO_ERROR);
  };

  const dispatch = useDispatch();
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!EMAIL_REGEX.test(userObject.email)) {
      setEmailError({ error: true, message: "Please enter a valid email" });
      return;
    }
    try {
      const action = Signup.state ? signup({ ...userObject }) : signin({ ...userObject });
      await dispatch(action).unwrap();
    } catch (err) {
      const { status, message } = err ?? {};
      if (Signup.state) {
        if (status === 409) {
          // user already exists
          setEmailError({ error: true, message });
        } else {
          setSignup((prev) => ({ ...prev, header: "Something went wrong" }));
        }
      } else if (status === 404) {
        // user doesn't exist
        setEmailError({ error: true, message });
      } else if (status === 400) {
        // invalid password
        setPasswordError({ error: true, message });
      } else {
        setSignup((prev) => ({ ...prev, header: "Something went wrong" }));
      }
    }
  };

  return (
      <Container component="main" maxWidth="xs">
        <Box
          sx={{
            marginTop: 12,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}>
          <Typography component="h1" variant="h5">
            {Signup.header}
          </Typography>
          <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <Grid container spacing={2}>
              {Signup.state && <Grid size={12}>
                <TextField
                  name="userName"
                  value={userObject.userName}
                  onChange={handleChange}
                  label="User Name"
                  required
                  fullWidth
                  autoFocus
                />
              </Grid>}
              <Grid size={12}>
                <TextField
                  id="email"
                  label="Email Address"
                  name="email"
                  value={userObject.email}
                  onChange={handleChange}
                  autoComplete="email"
                  helperText={emailError.message}
                  error={emailError.error}
                  required
                  fullWidth
                />
              </Grid>
              <Grid size={12}>
                <TextField
                  name="password"
                  value={userObject.password}
                  onChange={handleChange}
                  label="Password"
                  type="password"
                  error={passwordError.error}
                  helperText={passwordError.message}
                  required
                  fullWidth
                />
              </Grid>

              {Signup.state && <Grid size={12} sx={{ display: "flex", justifyContent: "space-between" }}>
                <FormLabel component="legend">Role</FormLabel>
                <RadioGroup row name="role" value={userObject.role} onChange={handleChange}>
                  <FormControlLabel value="admin" control={<Radio />} label="Admin" />
                  <FormControlLabel value="developer" control={<Radio />} label="Developer" sx={{ ml: 5 }} />
                </RadioGroup>
              </Grid>}
            </Grid>

            <Button
              fullWidth
              type="submit"
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={disableSubmit}>
              {Signup.state ? "Sign Up" : "Login"}
            </Button>
            <Grid container sx={{ justifyContent: "flex-end" }}>
              <Grid>
                <Button onClick={switchMode}>
                  {Signup.state ? "Already have an account? Sign in" : "Don't have an account? Sign Up"}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Container>
  );
}
