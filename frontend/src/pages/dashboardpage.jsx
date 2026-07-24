import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { tokens } from '../styles/tokens';
import { Button } from '../components/ui/Button';
import { DepositForm } from '../components/Donor/DepositForm';
import { DepositHistory } from '../components/Donor/DepositHistory';
import { CollectionForm } from '../components/Volunteer/CollectionForm';
import { CollectionStatus } from '../components/Volunteer/CollectionStatus';
import { PendingCollections } from '../components/SiteContact/PendingCollections';
import { DistributionForm } from '../components/SortingTeamHead/DistributionForm';
import { AssignedItems } from '../components/OrgRep/AssignedItems';

export const DashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const containerStyle = {
    minHeight: '100vh',
    backgroundColor: tokens.colors.gray[50],
    padding: tokens.spacing.lg,
  };

  const headerStyle = {
    backgroundColor: tokens.colors.white,
    padding: tokens.spacing.lg,
    borderRadius: tokens.borderRadius.lg,
    marginBottom: tokens.spacing.xl,
    boxShadow: tokens.shadows.md,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const headerContentStyle = {
    flex: 1,
  };

  const titleStyle = {
    fontSize: tokens.fontSize.xxl,
    fontWeight: tokens.fontWeight.bold,
    color: tokens.colors.gray[900],
    marginBottom: tokens.spacing.sm,
  };

  const subtitleStyle = {
    fontSize: tokens.fontSize.base,
    color: tokens.colors.gray[600],
  };

  const userInfoStyle = {
    backgroundColor: tokens.colors.primary,
    color: tokens.colors.white,
    padding: `${tokens.spacing.md} ${tokens.spacing.lg}`,
    borderRadius: tokens.borderRadius.md,
    marginRight: tokens.spacing.lg,
  };

  const userNameStyle = {
    fontSize: tokens.fontSize.sm,
    fontWeight: tokens.fontWeight.semibold,
    marginBottom: tokens.spacing.xs,
  };

  const userEmailStyle = {
    fontSize: tokens.fontSize.xs,
    opacity: 0.9,
  };

  const mainContentStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
  };

  const contentGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: tokens.spacing.xl,
    marginBottom: tokens.spacing.xl,
  };

  const headerActionsStyle = {
    display: 'flex',
    gap: tokens.spacing.md,
    alignItems: 'center',
  };

  const renderContent = () => {
    if (user?.role === 'volunteer') {
      return (
        <>
          <div style={contentGridStyle}>
            <div>
              <CollectionForm onSuccess={() => {}} />
            </div>
          </div>
          <CollectionStatus />
        </>
      );
    }

    if (user?.role === 'site_contact') {
      return <PendingCollections />;
    }

    if (user?.role === 'sorting_team_head') {
      return (
        <>
          <div style={contentGridStyle}>
            <div>
              <DistributionForm />
            </div>
          </div>
        </>
      );
    }

    if (user?.role === 'org_rep') {
      return <AssignedItems />;
    }

    return (
      <>
        <div style={contentGridStyle}>
          <div>
            <DepositForm onSuccess={() => {}} />
          </div>
        </div>
        <DepositHistory />
      </>
    );
  };

  return (
    <div style={containerStyle}>
      <div style={mainContentStyle}>
        <header style={headerStyle}>
          <div style={headerContentStyle}>
            <h1 style={titleStyle}>Welcome, {user?.name || 'Member'}!</h1>
            <p style={subtitleStyle}>
              Manage your collections and donations in one place.
            </p>
          </div>

          <div style={headerActionsStyle}>
            <div style={userInfoStyle}>
              <div style={userNameStyle}>{user?.name}</div>
              <div style={userEmailStyle}>{user?.email}</div>
            </div>
            <Button variant="secondary" size="md" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </header>

        {renderContent()}
      </div>
    </div>
  );
};
