import React from 'react';
import { useRouteMatch } from 'react-router-dom';
import Header from '../Header';
import DyslexiaToolbar from '../DyslexiaToolbar';

function Layout({ children }) {
  const inLearningArea = useRouteMatch('/learningarea');

  if (inLearningArea?.isExact) {
    return <div className="app-container"><main className="main-content">{children}</main></div>;
  } else {
    return (
      <div className="app-container" style={{ flexDirection: 'column' }}>
        <Header />
        <DyslexiaToolbar />
        <main className="main-content" style={{ flexGrow: 1, padding: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          {children}
        </main>
      </div>
    );
  }
}

export default Layout;
