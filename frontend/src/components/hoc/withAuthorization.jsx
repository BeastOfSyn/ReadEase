import React, { useEffect } from 'react';
import { authenticate, setUnauthenticated } from '../../slices/userSlice';
import { useSelector, useDispatch } from 'react-redux';
import { Fade } from '@chakra-ui/react';
import { LOGGED_IN_ONLY, NON_LOGGED_ONLY, REQUIRE_ADMIN, REQUIRE_EDUCATOR } from './options';
import LoadingView from '../LoadingView';

function withAuthorization(WrappedComponent, option) {
  function AuthenticationCheck(props) {
    const user = useSelector(state => state.user);
    const { authenticated, status } = user;
    const dispatch = useDispatch();
    const hasToken = !!localStorage.getItem('access_token');
    const loadingFinished = status !== 'idle' && status !== 'loading';

    useEffect(() => {
      if (status === 'idle') {
        if (hasToken) {
          dispatch(authenticate());
        } else {
          dispatch(setUnauthenticated());
        }
      }
    }, [status, dispatch, hasToken]);

    if (loadingFinished) {
      if (!authenticated && (option === LOGGED_IN_ONLY || option === REQUIRE_ADMIN || option === REQUIRE_EDUCATOR)) {
        props.history.push('/login');
        return null;
      } else if (authenticated && option === NON_LOGGED_ONLY) {
        const role = user.role || 'Learner';
        if (role === 'Admin') props.history.push('/admin');
        else if (role === 'Educator') props.history.push('/analytics');
        else props.history.push('/workspace');
        return null;
      } else if (authenticated && option === REQUIRE_ADMIN && user.role !== 'Admin') {
        props.history.push('/workspace');
        return null;
      } else if (authenticated && option === REQUIRE_EDUCATOR && !['Educator', 'Admin'].includes(user.role)) {
        props.history.push('/workspace');
        return null;
      }
    } else {
      return <LoadingView />;
    }

    return (
      <Fade in={loadingFinished}>
        <WrappedComponent {...props} user={user} />
      </Fade>
    );
  }

  return AuthenticationCheck;
}

export default withAuthorization;
