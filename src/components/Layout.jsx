import { useAuth } from '../context/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function Layout({ children }) {
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (!user) {
    return <div className='app'>{children}</div>;
  }

  return (
    <div className='app'>
      <nav className='navbar'>
        <div className='nav-container'>
          <div className='nav-brand'>
            <h2>Past Questions Repository</h2>
          </div>

          <div className='nav-links'>
            <button onClick={() => navigate('/')} className='nav-link'>
              Browse Questions
            </button>
            {userProfile?.is_admin && (
              <button onClick={() => navigate('/admin')} className='nav-link'>
                Admin Dashboard
              </button>
            )}
            <button onClick={() => navigate('/profile')} className='nav-link'>
              My Profile
            </button>
            <button onClick={handleSignOut} className='nav-link btn-logout'>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className='main-content'>{children}</main>
    </div>
  );
}
