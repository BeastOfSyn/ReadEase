import React from 'react';
import { useSelector } from 'react-redux';
import { BrowserRouter, Switch, Route } from 'react-router-dom';
import { ChakraProvider } from '@chakra-ui/react';
import theme from './theme';

import {
  PUBLIC_PAGE,
  LOGGED_IN_ONLY,
  NON_LOGGED_ONLY,
  REQUIRE_ADMIN,
  REQUIRE_EDUCATOR,
} from './components/hoc/options';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AuthCallback from './pages/AuthCallback';
import LearningArea from './pages/LearningArea';
import ReadingWorkspace from './pages/ReadingWorkspace';
import PhonicsPortal from './pages/PhonicsPortal';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import AdminConsole from './pages/AdminConsole';
import ErrorNotFound from './pages/ErrorNotFound';
import Profile from './pages/Profile';

import Layout from './components/Layout';
import withAuthorization from './components/hoc/withAuthorization';

import './App.css';

import '@fontsource/poppins/400.css';
import '@fontsource/poppins/600.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/700.css';
import '@fontsource/opendyslexic';
import './fonts/Calibri.ttf';
import './fonts/ComicSans.ttf';

function App() {
  const zoom = useSelector(state => state.ui?.fontSizeMultiplier || 1);

  return (
    <ChakraProvider theme={theme}>
      <div style={{ zoom: zoom }}>
        <BrowserRouter>
          <Layout>
            <Switch>
              <Route
                path='/'
                exact
                component={withAuthorization(Home, PUBLIC_PAGE)}
              />
              <Route
                path='/register'
                exact
                component={withAuthorization(Register, NON_LOGGED_ONLY)}
              />
              <Route
                path='/login'
                exact
                component={withAuthorization(Login, NON_LOGGED_ONLY)}
              />
              <Route path='/auth/callback' exact component={AuthCallback} />
              <Route
                path='/workspace'
                exact
                component={withAuthorization(ReadingWorkspace, LOGGED_IN_ONLY)}
              />
              <Route
                path='/admin'
                exact
                component={withAuthorization(AdminConsole, REQUIRE_ADMIN)}
              />
              <Route
                path='/analytics'
                exact
                component={withAuthorization(AnalyticsDashboard, REQUIRE_EDUCATOR)}
              />
              <Route
                path='/phonics'
                exact
                component={withAuthorization(PhonicsPortal, LOGGED_IN_ONLY)}
              />
              <Route
                path='/learningarea'
                exact
                component={withAuthorization(LearningArea, LOGGED_IN_ONLY)}
              />
              <Route
                path='/profile'
                exact
                component={withAuthorization(Profile, LOGGED_IN_ONLY)}
              />
              <Route
                path='/'
                component={withAuthorization(ErrorNotFound, PUBLIC_PAGE)}
              />
            </Switch>
          </Layout>
        </BrowserRouter>
      </div>
    </ChakraProvider>
  );
}

export default App;
