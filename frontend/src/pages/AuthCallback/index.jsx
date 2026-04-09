import React, { useEffect } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Box, Spinner, Text } from '@chakra-ui/react';
import { setUserFromTokens } from '../../slices/userSlice';

function AuthCallback() {
  const history = useHistory();
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');

    if (accessToken && refreshToken) {
      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('refresh_token', refreshToken);
      dispatch(setUserFromTokens()).then(res => {
        if (res.type === 'user/setFromTokens/fulfilled') {
          const role = res.payload?.role || 'Learner';
          if (role === 'Admin') history.replace('/admin');
          else if (role === 'Educator') history.replace('/analytics');
          else history.replace('/workspace');
        } else {
          history.replace('/login');
        }
      });
    } else {
      history.replace('/login');
    }
  }, [location.search, dispatch, history]);

  return (
    <Box
      display='flex'
      flexDirection='column'
      alignItems='center'
      justifyContent='center'
      minH='50vh'
      gap={4}>
      <Spinner size='xl' />
      <Text>Completing sign in...</Text>
    </Box>
  );
}

export default AuthCallback;
