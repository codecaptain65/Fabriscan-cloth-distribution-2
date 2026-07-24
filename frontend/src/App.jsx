import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { LoginPage } from './pages/loginpage';
import { SignUpPage } from './pages/signuppage';
import { DashboardPage } from './pages/dashboardpage';
import { NotFoundPage } from './pages/NotFoundPage';
import { tokens } from './styles/tokens';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tokens.colors.gray[50],
          color: tokens.colors.gray[700],
          fontSize: tokens.fontSize.lg,
        }}
      >
        Validating session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const getLandingPath = (user) => {
  if (!user) {
    return '/login';
  }

  if (user.role === 'admin') {
    return '/admin';
  }

  return '/dashboard';
};

const AdminPage = () => {
  const pageStyle = {
    minHeight: '100vh',
    backgroundColor: tokens.colors.gray[50],
    padding: tokens.spacing.xl,
  };

  const cardStyle = {
    maxWidth: '1000px',
    margin: '0 auto',
    backgroundColor: tokens.colors.white,
    borderRadius: tokens.borderRadius.xl,
    boxShadow: tokens.shadows.md,
    padding: tokens.spacing.xl,
  };

  const titleStyle = {
    marginBottom: tokens.spacing.sm,
    fontSize: tokens.fontSize.xxl,
    fontWeight: tokens.fontWeight.bold,
    color: tokens.colors.gray[900],
  };

  const descriptionStyle = {
    color: tokens.colors.gray[600],
    fontSize: tokens.fontSize.base,
    lineHeight: tokens.lineHeight.base,
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={titleStyle}>Admin Panel</h1>
        <p style={descriptionStyle}>
          The admin workspace is protected and ready for user, bin, and organisation management.
        </p>
      </div>
    </div>
  );
};

function App() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tokens.colors.gray[50],
          color: tokens.colors.gray[700],
          fontSize: tokens.fontSize.lg,
        }}
      >
        Loading app...
      </div>
    );
  }

  const landingPath = getLandingPath(user);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to={isAuthenticated ? landingPath : '/login'} replace />} />
        <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to={landingPath} replace />} />
        <Route path="/signup" element={!isAuthenticated ? <SignUpPage /> : <Navigate to={landingPath} replace />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/admin/*" element={<ProtectedRoute roles={['admin']}><AdminPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}

export default App;
